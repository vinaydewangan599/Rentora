package com.rentora.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * A booking is a historical record of a transaction, not a live view onto
 * Listing/User. Renter contact details and all price figures are therefore
 * SNAPSHOTTED at creation time (renterFullName/Email/Phone,
 * pricePerDayAtBooking, etc.) rather than read live through the
 * relations — so later edits to a user's profile or a host's listing
 * price never retroactively change what an existing booking shows.
 *
 * Status only ever persists as PENDING / CONFIRMED / CANCELLED.
 * ONGOING and COMPLETED are derived at read time in BookingService by
 * comparing checkInDate/checkOutDate against today — see
 * BookingResponse's "status" field for the value actually shown to
 * clients, which is NOT simply this column's raw value.
 */
@Entity
@Table(name = "bookings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "listing_id", nullable = false)
    private Listing listing;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "renter_id", nullable = false)
    private User renter;

    @Column(name = "check_in_date", nullable = false)
    private LocalDate checkInDate;

    @Column(name = "check_out_date", nullable = false)
    private LocalDate checkOutDate;

    @Column(name = "pickup_time", nullable = false, length = 20)
    private String pickupTime;

    @Column(name = "dropoff_time", nullable = false, length = 20)
    private String dropoffTime;

    // ── Renter snapshot — always populated, copied from User at creation ──
    @Column(name = "renter_full_name", nullable = false)
    private String renterFullName;

    @Column(name = "renter_email", nullable = false)
    private String renterEmail;

    @Column(name = "renter_phone", nullable = false)
    private String renterPhone;

    // ── License snapshot — nullable; only populated for vehicle/bike
    // categories. Columns directly on Booking rather than a separate
    // table: it's a strict 1-to-1, used exactly once per booking, with
    // no independent query pattern that would justify a join. ──────────
    @Column(name = "license_number")
    private String licenseNumber;

    @Column(name = "license_validity")
    private LocalDate licenseValidity;

    @Column(name = "renter_dob")
    private LocalDate renterDob;

    @Column(name = "license_image_url", length = 1000)
    private String licenseImageUrl;

    // ── Delivery ────────────────────────────────────────────────────────
    // columnDefinition is explicit here (not just length/nullable) because
    // without it, Hibernate 6's MySQL dialect can infer this should be a
    // native SQL ENUM(...) type from the Java enum's constants and then
    // fail schema validation against the VARCHAR column the migration
    // actually creates. Storing the enum name as plain text (STRING) is
    // the portable, maintainable choice — native DB enums are painful to
    // alter later — so we pin the column type explicitly to remove any
    // ambiguity for the validator.
    @Enumerated(EnumType.STRING)
    @Column(name = "delivery_method", nullable = false, length = 20, columnDefinition = "VARCHAR(20)")
    private DeliveryMethod deliveryMethod;

    @Column(name = "delivery_address", length = 500)
    private String deliveryAddress;

    @Column(name = "delivery_charge", nullable = false, precision = 10, scale = 2)
    private BigDecimal deliveryCharge;

    @Column(name = "additional_info", length = 200)
    private String additionalInfo;

    // ── Price snapshot — recomputed server-side at creation, never
    // trusted from the client, never recalculated from the live listing
    // after the fact (so later host price edits don't retroactively
    // change an existing booking's cost). ────────────────────────────────
    @Column(name = "price_per_day_at_booking", nullable = false, precision = 10, scale = 2)
    private BigDecimal pricePerDayAtBooking;

    @Column(name = "subtotal", nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "service_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal serviceFee;

    @Column(name = "security_deposit", nullable = false, precision = 10, scale = 2)
    private BigDecimal securityDeposit;

    // Coupon result is stored for a reproducible order record, even
    // though there's no real Coupon entity yet — see BookingService for
    // the temporary server-side validation against a hardcoded list.
    @Column(name = "coupon_code", length = 50)
    private String couponCode;

    @Column(name = "discount_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal discountAmount;

    @Column(name = "total_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20, columnDefinition = "VARCHAR(20)")
    private BookingStatus status;

    /**
     * COD bookings are created immediately with paymentStatus PAID_ON_DELIVERY
     * (nothing to verify — payment genuinely happens later, in person).
     * ONLINE bookings only ever get persisted by RazorpayService AFTER
     * signature verification succeeds, so by the time a row exists for
     * paymentMethod=ONLINE, paymentStatus is always PAID — there is no
     * "online + unpaid" booking row possible anymore. These two fields
     * exist mainly for display ("Pay on Delivery" vs "Paid Online" badges)
     * and for the host to distinguish at a glance.
     */
    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", nullable = false, length = 20, columnDefinition = "VARCHAR(20)")
    private PaymentMethod paymentMethod;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false, length = 20, columnDefinition = "VARCHAR(20)")
    private PaymentStatus paymentStatus;

    // True for vehicle/bike categories — forces PENDING + host
    // verification regardless of listing.requireVerification. Stored
    // (not re-derived from category every read) so a later change to
    // which categories count as "vehicle" never rewrites history for
    // bookings already made under the old rule.
    @Column(name = "requires_host_verification", nullable = false)
    private boolean requiresHostVerification;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public enum DeliveryMethod {
        SELF_PICKUP,
        HOME_DELIVERY
    }

    public enum BookingStatus {
        PENDING,
        CONFIRMED,
        CANCELLED
        // ONGOING / COMPLETED are derived at read time, never persisted —
        // see BookingService.deriveDisplayStatus(Booking).
    }

    public enum PaymentMethod {
        COD,
        ONLINE
    }

    public enum PaymentStatus {
        PAID,             // ONLINE booking, signature verified
        PAID_ON_DELIVERY  // COD booking — payment happens later, in person, outside this system
    }
}