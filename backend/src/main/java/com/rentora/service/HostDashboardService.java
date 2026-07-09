package com.rentora.service;

import com.rentora.dto.response.BookingResponse;
import com.rentora.dto.response.HostDashboardResponse;
import com.rentora.dto.response.ListingResponse;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.model.Booking;
import com.rentora.model.Listing;
import com.rentora.model.User;
import com.rentora.repository.BookingRepository;
import com.rentora.repository.ListingRepository;
import com.rentora.repository.ReviewRepository;
import com.rentora.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.List;

/**
 * Purely a read-aggregation service over Booking/Listing/Review —
 * deliberately separate from HostService, which owns the host
 * ONBOARDING flow (becomeHost, role upgrade, token issuance) and has
 * nothing to do with dashboard stats. Mixing these concerns into one
 * service would blur two unrelated responsibilities.
 */
@Service
@RequiredArgsConstructor
public class HostDashboardService {

    private final BookingRepository bookingRepository;
    private final ListingRepository listingRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public HostDashboardResponse getDashboard(Authentication authentication) {
        User host = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Booking> hostBookings = bookingRepository.findByListingHostIdOrderByCreatedAtDesc(host.getId());
        List<Listing> hostListings = listingRepository.findByHostId(host.getId());

        YearMonth thisMonth = YearMonth.now();
        BigDecimal earningsThisMonth = hostBookings.stream()
                .filter(b -> isCompleted(b) && YearMonth.from(b.getCreatedAt()).equals(thisMonth))
                .map(Booking::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int activeBookingsCount = (int) hostBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.CONFIRMED)
                .count();

        int pendingRequestsCount = (int) hostBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.PENDING)
                .count();

        long totalListingsCount = hostListings.stream().filter(Listing::getIsActive).count();

        List<ListingResponse> recentListings = hostListings.stream()
                .filter(Listing::getIsActive)
                .sorted(Comparator.comparing(Listing::getCreatedAt).reversed())
                .limit(5)
                .map(listing -> {
                    Double avgRating = reviewRepository.findAverageRatingByListingId(listing.getId());
                    int reviewCount = (int) reviewRepository.countByListingId(listing.getId());
                    int bookingCount = (int) bookingRepository.countByListingIdAndStatusIn(
                            listing.getId(), List.of(Booking.BookingStatus.PENDING, Booking.BookingStatus.CONFIRMED));
                    return ListingResponse.from(listing, bookingCount, avgRating, reviewCount);
                })
                .toList();

        List<BookingResponse> upcomingBookings = hostBookings.stream()
                .filter(b -> b.getStatus() == Booking.BookingStatus.CONFIRMED
                        && !b.getCheckInDate().isBefore(LocalDate.now()))
                .sorted(Comparator.comparing(Booking::getCheckInDate))
                .limit(5)
                .map(this::toBookingResponse)
                .toList();

        return HostDashboardResponse.builder()
                .totalEarningsThisMonth(earningsThisMonth)
                .activeBookingsCount(activeBookingsCount)
                .totalListingsCount((int) totalListingsCount)
                .pendingRequestsCount(pendingRequestsCount)
                .recentListings(recentListings)
                .upcomingBookings(upcomingBookings)
                .build();
    }

    /** Same derivation BookingService uses — see that class for the full reasoning on why this isn't persisted. */
    private boolean isCompleted(Booking booking) {
        if (booking.getStatus() != Booking.BookingStatus.CONFIRMED) return false;
        return !LocalDate.now().isBefore(booking.getCheckOutDate());
    }

    /**
     * Minimal BookingResponse mapping for dashboard display purposes —
     * intentionally NOT the full mapping BookingService.toResponse() does
     * (no license/delivery detail needed for a dashboard summary card).
     */
    private BookingResponse toBookingResponse(Booking b) {
        return BookingResponse.builder()
                .id(b.getId())
                .listingId(b.getListing().getId())
                .listingTitle(b.getListing().getTitle())
                .listingImageUrl(b.getListing().getImages() != null && !b.getListing().getImages().isEmpty()
                        ? b.getListing().getImages().get(0).getImageUrl() : null)
                .checkInDate(b.getCheckInDate())
                .checkOutDate(b.getCheckOutDate())
                .renterFullName(b.getRenterFullName())
                .totalAmount(b.getTotalAmount())
                .status(b.getStatus().name())
                .build();
    }
}