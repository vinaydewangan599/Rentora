package com.rentora.service;

import com.rentora.dto.request.CreateBookingRequest;
import com.rentora.dto.response.BookingResponse;
import com.rentora.exception.BadRequestException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.model.Booking;
import com.rentora.model.Listing;
import com.rentora.model.User;
import com.rentora.repository.BookingRepository;
import com.rentora.repository.ListingRepository;
import com.rentora.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    /**
     * Categories requiring mandatory license verification + forced PENDING
     * status regardless of listing.requireVerification. Mirrors the
     * frontend's isVehicleCategory() in data/categories.js — if that list
     * ever changes, this one must change with it. Kept here rather than on
     * Category itself since it's a booking-flow rule, not an intrinsic
     * property of the category.
     */
    private static final Set<String> VEHICLE_CATEGORY_SLUGS = Set.of("vehicles", "bikes-cycles");

    /**
     * Statuses at which a renter's booking is considered "confirmed enough"
     * to reveal the host's personal contact details and exact pickup
     * coordinates. Deliberately excludes PENDING (still awaiting host
     * review/verification) and CANCELLED (booking never happened) — see
     * toResponse() below, which is the single enforcement point for this
     * rule. Uses the DERIVED display status, not the raw persisted
     * Booking.status, so ONGOING/COMPLETED (which are never actually
     * stored) are still covered correctly.
     */
    private static final Set<String> CONTACT_VISIBLE_STATUSES = Set.of("CONFIRMED", "ONGOING", "COMPLETED");

    /**
     * Service fee = 10% of subtotal, matching the frontend's
     * SERVICE_FEE_PERCENTAGE in useBookingPriceCalculator.js. Recomputed
     * here independently — the client's number is never trusted.
     */
    private static final BigDecimal SERVICE_FEE_PERCENTAGE = new BigDecimal("0.10");

    /**
     * Mock flat delivery charge — there's no real distance/geocoding
     * integration yet (frontend mocks the same ₹250 figure). Isolated as
     * a single constant so swapping in a real distance-based calculation
     * later only touches this one line.
     */
    private static final BigDecimal MOCK_DELIVERY_CHARGE = new BigDecimal("250.00");

    /**
     * Temporary server-side coupon list, duplicating the frontend's
     * mockCoupons.js exactly. This duplication is intentional and
     * temporary: it exists purely so a tampered discountAmount can never
     * be trusted from the client. The moment a real Coupon entity/admin
     * system exists, this entire inner class and its usage below should
     * be deleted in favor of a real lookup.
     */
    private record MockCoupon(String code, String type, BigDecimal value, BigDecimal maxDiscount, BigDecimal minOrderAmount) {}

    private static final List<MockCoupon> MOCK_COUPONS = List.of(
            new MockCoupon("REN10", "PERCENTAGE", new BigDecimal("10"), new BigDecimal("1000"), new BigDecimal("3000")),
            new MockCoupon("REN50", "FLAT", new BigDecimal("50"), null, new BigDecimal("1500")),
            new MockCoupon("REN100", "FLAT", new BigDecimal("100"), null, new BigDecimal("2500")),
            new MockCoupon("WELCOME5", "PERCENTAGE", new BigDecimal("5"), new BigDecimal("500"), new BigDecimal("2000"))
    );

    /**
     * Computes the same price totals buildAndPersistBooking() would,
     * WITHOUT creating or persisting anything. Used by
     * RazorpayService.createOrder() to determine the correct Razorpay
     * order amount for an ONLINE booking that doesn't exist yet — the
     * exact same validation (dates, overlap, license, delivery) runs
     * here too, so a request that would fail at booking-creation time
     * fails here first, before any payment is even attempted.
     */
    @Transactional(readOnly = true)
    public BigDecimal computeTotalForRequest(CreateBookingRequest request) {
        Listing listing = listingRepository.findById(request.getListingId())
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));

        if (!listing.getIsAvailable()) {
            throw new BadRequestException("This listing is not currently available for booking.");
        }

        validateDates(request, listing);

        boolean overlaps = bookingRepository.existsOverlappingBooking(
                listing.getId(), request.getCheckInDate(), request.getCheckOutDate());
        if (overlaps) {
            throw new BadRequestException("This listing is already booked for one or more of the selected dates.");
        }

        boolean requiresHostVerification = VEHICLE_CATEGORY_SLUGS.contains(listing.getCategory().getSlug());
        if (requiresHostVerification) {
            validateLicenseFields(request);
        }

        Booking.DeliveryMethod deliveryMethod = parseDeliveryMethod(request.getDeliveryMethod());
        if (deliveryMethod == Booking.DeliveryMethod.HOME_DELIVERY && !listing.getEnableDelivery()) {
            throw new BadRequestException("This listing does not support home delivery.");
        }
        if (deliveryMethod == Booking.DeliveryMethod.HOME_DELIVERY
                && (request.getDeliveryAddress() == null || request.getDeliveryAddress().isBlank())) {
            throw new BadRequestException("A delivery address is required for home delivery.");
        }

        long days = ChronoUnit.DAYS.between(request.getCheckInDate(), request.getCheckOutDate());
        BigDecimal pricePerDay = listing.getPricePerDay();
        BigDecimal subtotal = pricePerDay.multiply(BigDecimal.valueOf(days)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal serviceFee = subtotal.multiply(SERVICE_FEE_PERCENTAGE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal securityDeposit = listing.getSecurityDeposit() != null ? listing.getSecurityDeposit() : BigDecimal.ZERO;
        BigDecimal deliveryCharge = deliveryMethod == Booking.DeliveryMethod.HOME_DELIVERY ? MOCK_DELIVERY_CHARGE : BigDecimal.ZERO;

        BigDecimal discountAmount = BigDecimal.ZERO;
        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            discountAmount = calculateCouponDiscount(request.getCouponCode(), subtotal);
        }

        BigDecimal totalAmount = subtotal.add(serviceFee).add(securityDeposit).add(deliveryCharge).subtract(discountAmount);
        return totalAmount.compareTo(BigDecimal.ZERO) < 0 ? BigDecimal.ZERO : totalAmount;
    }

    /**
     * COD path — booking is created immediately, exactly as the original
     * single createBooking() used to work. There's no gateway step to
     * wait on for COD, so "create now" is correct and honest here:
     * payment genuinely happens later, in person, on delivery.
     */
    @Transactional
    public BookingResponse createCodBooking(CreateBookingRequest request, Authentication authentication) {
        if (!"COD".equals(request.getPaymentMethod())) {
            throw new BadRequestException("This endpoint only accepts Cash on Delivery bookings. Online payments must go through the payment flow.");
        }
        Booking booking = buildAndPersistBooking(request, authentication, Booking.PaymentMethod.COD, Booking.PaymentStatus.PAID_ON_DELIVERY);
        return toResponse(booking);
    }

    /**
     * ONLINE path — called ONLY by RazorpayService.verifyPayment(), AFTER
     * the Razorpay signature has already been verified server-side. This
     * is the entire point of the restructuring: no Booking row exists for
     * an online payment attempt until the payment is proven genuine. If
     * the renter closes the widget or the payment fails, NO booking is
     * ever created — nothing to clean up, nothing visible to the host,
     * nothing half-finished sitting in either party's booking list.
     *
     * Public (not package-private) so RazorpayService — a different
     * class — can call it; "only reachable after verification" is
     * enforced by RazorpayService's own control flow, not by visibility.
     */
    @Transactional
    public BookingResponse createOnlineBookingAfterPayment(CreateBookingRequest request, Authentication authentication) {
        Booking booking = buildAndPersistBooking(request, authentication, Booking.PaymentMethod.ONLINE, Booking.PaymentStatus.PAID);
        return toResponse(booking);
    }

    /**
     * Shared validation + price computation + persistence, used by both
     * entry points above. Everything here is identical to what the
     * original createBooking() did — only the paymentMethod/paymentStatus
     * are now parameters instead of being implicit.
     */
    private Booking buildAndPersistBooking(
            CreateBookingRequest request,
            Authentication authentication,
            Booking.PaymentMethod paymentMethod,
            Booking.PaymentStatus paymentStatus
    ) {
        User renter = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Listing listing = listingRepository.findById(request.getListingId())
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));

        if (!listing.getIsAvailable()) {
            throw new BadRequestException("This listing is not currently available for booking.");
        }

        validateDates(request, listing);

        boolean overlaps = bookingRepository.existsOverlappingBooking(
                listing.getId(), request.getCheckInDate(), request.getCheckOutDate());
        if (overlaps) {
            throw new BadRequestException("This listing is already booked for one or more of the selected dates.");
        }

        boolean requiresHostVerification = VEHICLE_CATEGORY_SLUGS.contains(listing.getCategory().getSlug());

        if (requiresHostVerification) {
            validateLicenseFields(request);
        }

        Booking.DeliveryMethod deliveryMethod = parseDeliveryMethod(request.getDeliveryMethod());
        if (deliveryMethod == Booking.DeliveryMethod.HOME_DELIVERY && !listing.getEnableDelivery()) {
            throw new BadRequestException("This listing does not support home delivery.");
        }
        if (deliveryMethod == Booking.DeliveryMethod.HOME_DELIVERY
                && (request.getDeliveryAddress() == null || request.getDeliveryAddress().isBlank())) {
            throw new BadRequestException("A delivery address is required for home delivery.");
        }

        long days = ChronoUnit.DAYS.between(request.getCheckInDate(), request.getCheckOutDate());

        // ── Server-side price recomputation — nothing price-related is
        // ever taken from the request. ─────────────────────────────────
        BigDecimal pricePerDay = listing.getPricePerDay();
        BigDecimal subtotal = pricePerDay.multiply(BigDecimal.valueOf(days)).setScale(2, RoundingMode.HALF_UP);
        BigDecimal serviceFee = subtotal.multiply(SERVICE_FEE_PERCENTAGE).setScale(2, RoundingMode.HALF_UP);
        BigDecimal securityDeposit = listing.getSecurityDeposit() != null ? listing.getSecurityDeposit() : BigDecimal.ZERO;
        BigDecimal deliveryCharge = deliveryMethod == Booking.DeliveryMethod.HOME_DELIVERY ? MOCK_DELIVERY_CHARGE : BigDecimal.ZERO;

        BigDecimal discountAmount = BigDecimal.ZERO;
        String appliedCouponCode = null;
        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            discountAmount = calculateCouponDiscount(request.getCouponCode(), subtotal);
            // Only persist the code if it actually applied a discount —
            // an invalid/ineligible code is silently ignored rather than
            // failing the whole booking over a promo code typo.
            if (discountAmount.compareTo(BigDecimal.ZERO) > 0) {
                appliedCouponCode = request.getCouponCode().toUpperCase();
            }
        }

        BigDecimal totalAmount = subtotal.add(serviceFee).add(securityDeposit).add(deliveryCharge).subtract(discountAmount);
        if (totalAmount.compareTo(BigDecimal.ZERO) < 0) {
            totalAmount = BigDecimal.ZERO;
        }

        // ── Status: vehicle/bike always PENDING (mandatory host
        // verification); otherwise follows the listing's own
        // requireVerification setting. instantBook is intentionally
        // never consulted, per the original Phase 3 decision. ─────────
        Booking.BookingStatus status = (requiresHostVerification || listing.getRequireVerification())
                ? Booking.BookingStatus.PENDING
                : Booking.BookingStatus.CONFIRMED;

        Booking booking = Booking.builder()
                .listing(listing)
                .renter(renter)
                .checkInDate(request.getCheckInDate())
                .checkOutDate(request.getCheckOutDate())
                .pickupTime(request.getPickupTime())
                .dropoffTime(request.getDropoffTime())
                .renterFullName(request.getFullName())
                .renterEmail(request.getEmail())
                .renterPhone(request.getPhone())
                .licenseNumber(requiresHostVerification ? request.getLicenseNumber() : null)
                .licenseValidity(requiresHostVerification ? request.getLicenseValidity() : null)
                .renterDob(requiresHostVerification ? request.getDob() : null)
                .licenseImageUrl(requiresHostVerification ? request.getLicenseImageUrl() : null)
                .deliveryMethod(deliveryMethod)
                .deliveryAddress(deliveryMethod == Booking.DeliveryMethod.HOME_DELIVERY ? request.getDeliveryAddress() : null)
                .deliveryCharge(deliveryCharge)
                .additionalInfo(request.getAdditionalInfo())
                .pricePerDayAtBooking(pricePerDay)
                .subtotal(subtotal)
                .serviceFee(serviceFee)
                .securityDeposit(securityDeposit)
                .couponCode(appliedCouponCode)
                .discountAmount(discountAmount)
                .totalAmount(totalAmount)
                .status(status)
                .paymentMethod(paymentMethod)
                .paymentStatus(paymentStatus)
                .requiresHostVerification(requiresHostVerification)
                .build();

        Booking saved = bookingRepository.save(booking);

        // Keep Listing.unavailableDates in sync — ListingResponse reads
        // this collection directly, so it must reflect real bookings.
        // Only PENDING/CONFIRMED bookings hold dates (same statuses the
        // overlap check above uses), so this list addition is safe to
        // do unconditionally here.
        addDateRangeToUnavailableDates(listing, request.getCheckInDate(), request.getCheckOutDate());
        listingRepository.save(listing);

        // ── Email notifications ─────────────────────────────────────
        // Fired for BOTH COD and ONLINE bookings, since both funnel
        // through this shared method. IMPORTANT: toEmailData() resolves
        // every lazy field (listing title/image, host name/email) HERE,
        // on the current request thread, while the Hibernate session is
        // still safely usable. The resulting BookingEmailData is a plain
        // record with no entity references — safe to hand off to the
        // @Async email methods, which run on a different thread and
        // must never touch this thread's Hibernate session.
        EmailService.BookingEmailData emailData = toEmailData(saved);
        emailService.sendBookingPlacedEmailToRenter(emailData);
        emailService.sendNewBookingAlertToHost(emailData);

        return saved;
    }

    /**
     * Resolves every field a booking email needs into a plain record,
     * while still on the calling thread (so all lazy JPA associations —
     * listing images, listing host — are safely loaded here rather than
     * from the separate thread @Async email methods run on).
     */
    private EmailService.BookingEmailData toEmailData(Booking b) {
        Listing listing = b.getListing();
        String imageUrl = listing.getImages() != null && !listing.getImages().isEmpty()
                ? listing.getImages().get(0).getImageUrl()
                : null;

        return new EmailService.BookingEmailData(
                b.getId(),
                listing.getTitle(),
                imageUrl,
                b.getStatus().name(),
                b.getCheckInDate(),
                b.getCheckOutDate(),
                b.getPickupTime(),
                b.getDropoffTime(),
                listing.getPickupLocation(),
                b.getDeliveryMethod().name(),
                b.getDeliveryAddress(),
                b.getTotalAmount(),
                b.getPaymentMethod().name(),
                b.getRenterFullName(),
                b.getRenterPhone(),
                b.getRenterEmail(),
                listing.getHost().getFullName(),
                listing.getHost().getEmail()
        );
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(Authentication authentication) {
        User renter = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return bookingRepository.findByRenterIdOrderByCreatedAtDesc(renter.getId())
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getHostBookings(Authentication authentication) {
        User host = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return bookingRepository.findByListingHostIdOrderByCreatedAtDesc(host.getId())
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id, Authentication authentication) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        assertCallerIsRenterOrHost(booking, authentication);
        return toResponse(booking);
    }

    /**
     * Host confirms a PENDING booking — this is the step where the host
     * reviews the renter's submitted license (for vehicle/bike bookings)
     * before letting the booking proceed.
     */
    @Transactional
    public BookingResponse confirmBooking(Long id, Authentication authentication) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        assertCallerIsHost(booking, authentication);

        if (booking.getStatus() != Booking.BookingStatus.PENDING) {
            throw new BadRequestException("Only pending bookings can be confirmed.");
        }

        booking.setStatus(Booking.BookingStatus.CONFIRMED);
        return toResponse(bookingRepository.save(booking));
    }

    /** Host or renter can cancel — only while the booking is still PENDING or CONFIRMED. */
    @Transactional
    public BookingResponse cancelBooking(Long id, Authentication authentication) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));
        assertCallerIsRenterOrHost(booking, authentication);

        if (booking.getStatus() == Booking.BookingStatus.CANCELLED) {
            throw new BadRequestException("This booking is already cancelled.");
        }
        if (deriveDisplayStatus(booking).equals("COMPLETED")) {
            throw new BadRequestException("A completed booking cannot be cancelled.");
        }

        // Capture who's cancelling BEFORE the status flips — needed for
        // the cancellation emails below, and cheap to determine since
        // assertCallerIsRenterOrHost already guarantees the caller is
        // exactly one of these two.
        String cancelledByRole = booking.getRenter().getEmail().equalsIgnoreCase(authentication.getName())
                ? "renter"
                : "host";

        booking.setStatus(Booking.BookingStatus.CANCELLED);
        Booking saved = bookingRepository.save(booking);

        // Free up the dates this booking was holding — same reasoning as
        // the write-through in createBooking(), in reverse.
        removeDateRangeFromUnavailableDates(booking.getListing(), booking.getCheckInDate(), booking.getCheckOutDate());
        listingRepository.save(booking.getListing());

        // ── Email notifications — sent to BOTH renter and host,
        // regardless of who initiated the cancellation. Same
        // thread-safety reasoning as buildAndPersistBooking() above:
        // resolve everything to a plain record HERE, before handing off
        // to the @Async method. ─────────────────────────────────────
        emailService.sendBookingCancelledEmail(toEmailData(saved), cancelledByRole);

        return toResponse(saved);
    }

    /**
     * Adds every date in [checkIn, checkOut) to the listing's stored
     * unavailableDates collection, skipping duplicates. checkOut itself
     * is NOT marked unavailable — same-day turnover (one booking's
     * checkout, another's check-in) is allowed, matching the strict
     * overlap inequalities in BookingRepository.existsOverlappingBooking.
     */
    private void addDateRangeToUnavailableDates(Listing listing, LocalDate checkIn, LocalDate checkOut) {
        List<LocalDate> dates = listing.getUnavailableDates();
        if (dates == null) {
            dates = new java.util.ArrayList<>();
            listing.setUnavailableDates(dates);
        }
        for (LocalDate d = checkIn; d.isBefore(checkOut); d = d.plusDays(1)) {
            if (!dates.contains(d)) {
                dates.add(d);
            }
        }
    }

    /** Reverses addDateRangeToUnavailableDates — used when a booking is cancelled. */
    private void removeDateRangeFromUnavailableDates(Listing listing, LocalDate checkIn, LocalDate checkOut) {
        List<LocalDate> dates = listing.getUnavailableDates();
        if (dates == null) return;
        for (LocalDate d = checkIn; d.isBefore(checkOut); d = d.plusDays(1)) {
            dates.remove(d);
        }
    }

    // ── Helpers ─────────────────────────────────────────────────────────

    private void validateDates(CreateBookingRequest request, Listing listing) {
        LocalDate checkIn = request.getCheckInDate();
        LocalDate checkOut = request.getCheckOutDate();

        if (!checkIn.isBefore(checkOut)) {
            throw new BadRequestException("Check-out date must be after check-in date.");
        }

        int advanceNoticeDays = listing.getAdvanceNotice() != null ? listing.getAdvanceNotice() : 0;
        if (checkIn.isBefore(LocalDate.now().plusDays(advanceNoticeDays))) {
            throw new BadRequestException("This listing requires at least " + advanceNoticeDays + " day(s) advance notice.");
        }

        long rentalDays = ChronoUnit.DAYS.between(checkIn, checkOut);
        if (listing.getMinRentalDuration() != null && rentalDays < listing.getMinRentalDuration()) {
            throw new BadRequestException("Minimum rental duration is " + listing.getMinRentalDuration() + " day(s).");
        }
        if (listing.getMaxRentalDuration() != null && rentalDays > listing.getMaxRentalDuration()) {
            throw new BadRequestException("Maximum rental duration is " + listing.getMaxRentalDuration() + " day(s).");
        }
    }

    private void validateLicenseFields(CreateBookingRequest request) {
        if (request.getLicenseNumber() == null || request.getLicenseNumber().isBlank()
                || request.getLicenseValidity() == null
                || request.getDob() == null
                || request.getLicenseImageUrl() == null || request.getLicenseImageUrl().isBlank()) {
            throw new BadRequestException("Driving license details and photo are required for this category.");
        }
    }

    private Booking.DeliveryMethod parseDeliveryMethod(String raw) {
        try {
            return Booking.DeliveryMethod.valueOf(raw);
        } catch (IllegalArgumentException | NullPointerException e) {
            throw new BadRequestException("Invalid delivery method.");
        }
    }

    private BigDecimal calculateCouponDiscount(String code, BigDecimal subtotal) {
        return MOCK_COUPONS.stream()
                .filter(c -> c.code().equalsIgnoreCase(code))
                .findFirst()
                .map(coupon -> {
                    if (subtotal.compareTo(coupon.minOrderAmount()) < 0) {
                        return BigDecimal.ZERO;
                    }
                    if ("FLAT".equals(coupon.type())) {
                        return coupon.value().min(subtotal);
                    }
                    BigDecimal raw = subtotal.multiply(coupon.value()).divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
                    return coupon.maxDiscount() != null ? raw.min(coupon.maxDiscount()) : raw;
                })
                .orElse(BigDecimal.ZERO);
    }

    /**
     * Single source of truth for the status actually shown to clients.
     * A CONFIRMED booking becomes "ONGOING" once today is within
     * [checkInDate, checkOutDate), and "COMPLETED" once today is on or
     * after checkOutDate — computed on every read, never written back to
     * the database, per the original no-cron-job decision.
     */
    private String deriveDisplayStatus(Booking booking) {
        if (booking.getStatus() == Booking.BookingStatus.PENDING) return "PENDING";
        if (booking.getStatus() == Booking.BookingStatus.CANCELLED) return "CANCELLED";

        // status == CONFIRMED — derive ONGOING / COMPLETED from dates
        LocalDate today = LocalDate.now();
        if (today.isBefore(booking.getCheckInDate())) return "CONFIRMED";
        if (today.isBefore(booking.getCheckOutDate())) return "ONGOING";
        return "COMPLETED";
    }

    private void assertCallerIsRenterOrHost(Booking booking, Authentication authentication) {
        String email = authentication.getName();
        boolean isRenter = booking.getRenter().getEmail().equalsIgnoreCase(email);
        boolean isHost = booking.getListing().getHost().getEmail().equalsIgnoreCase(email);
        if (!isRenter && !isHost) {
            throw new BadRequestException("You do not have access to this booking.");
        }
    }

    private void assertCallerIsHost(Booking booking, Authentication authentication) {
        if (!booking.getListing().getHost().getEmail().equalsIgnoreCase(authentication.getName())) {
            throw new BadRequestException("Only the host of this listing can perform this action.");
        }
    }

    private BookingResponse toResponse(Booking b) {
        Listing listing = b.getListing();
        long days = ChronoUnit.DAYS.between(b.getCheckInDate(), b.getCheckOutDate());
        String displayStatus = deriveDisplayStatus(b);

        // ── Privacy gate: host email/phone + exact pickup location are
        // only ever populated once the booking is CONFIRMED/ONGOING/
        // COMPLETED. This is the single enforcement point — a renter
        // hitting this endpoint directly for a PENDING or CANCELLED
        // booking gets null for all six fields below, regardless of
        // what the client requests or displays. ─────────────────────────
        boolean contactVisible = CONTACT_VISIBLE_STATUSES.contains(displayStatus);

        BookingResponse.BookingResponseBuilder builder = BookingResponse.builder()
                .id(b.getId())
                .listingId(listing.getId())
                .listingTitle(listing.getTitle())
                .listingImageUrl(listing.getImages() != null && !listing.getImages().isEmpty()
                        ? listing.getImages().get(0).getImageUrl() : null)
                .categorySlug(listing.getCategory().getSlug())
                .hostId(listing.getHost().getId())
                .hostName(listing.getHost().getFullName())
                .checkInDate(b.getCheckInDate())
                .checkOutDate(b.getCheckOutDate())
                .pickupTime(b.getPickupTime())
                .dropoffTime(b.getDropoffTime())
                .days((int) days)
                .renterFullName(b.getRenterFullName())
                .renterEmail(b.getRenterEmail())
                .renterPhone(b.getRenterPhone())
                .licenseNumber(b.getLicenseNumber())
                .licenseValidity(b.getLicenseValidity())
                .renterDob(b.getRenterDob())
                .licenseImageUrl(b.getLicenseImageUrl())
                .deliveryMethod(b.getDeliveryMethod().name())
                .deliveryAddress(b.getDeliveryAddress())
                .deliveryCharge(b.getDeliveryCharge())
                .additionalInfo(b.getAdditionalInfo())
                .pricePerDayAtBooking(b.getPricePerDayAtBooking())
                .subtotal(b.getSubtotal())
                .serviceFee(b.getServiceFee())
                .securityDeposit(b.getSecurityDeposit())
                .couponCode(b.getCouponCode())
                .discountAmount(b.getDiscountAmount())
                .totalAmount(b.getTotalAmount())
                .status(displayStatus)
                .paymentMethod(b.getPaymentMethod().name())
                .paymentStatus(b.getPaymentStatus().name())
                .requiresHostVerification(b.isRequiresHostVerification())
                .createdAt(b.getCreatedAt());

        if (contactVisible) {
            builder.hostEmail(listing.getHost().getEmail())
                    .hostPhone(listing.getHost().getPhoneNumber())
                    .pickupLocation(listing.getPickupLocation())
                    .pickupLatitude(listing.getLatitude())
                    .pickupLongitude(listing.getLongitude())
                    .pickupPostalCode(listing.getPostalCode());
        }

        return builder.build();
    }
}