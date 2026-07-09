package com.rentora.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * "status" here is the DERIVED display status (PENDING / CONFIRMED /
 * ONGOING / COMPLETED / CANCELLED) computed by
 * BookingService.deriveDisplayStatus(booking) — NOT a direct copy of
 * Booking.status, which only ever persists PENDING/CONFIRMED/CANCELLED.
 * Callers (MyBookingsPage, ManageBookingsPage) should treat this field
 * as the single source of truth for what to show the user.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingResponse {

    private Long id;

    private Long listingId;
    private String listingTitle;
    private String listingImageUrl;
    private String categorySlug;

    private Long hostId;
    private String hostName;

    // ── Host contact + exact pickup location — PRIVACY-GATED ──────────
    // Populated ONLY when this booking's derived status is CONFIRMED,
    // ONGOING, or COMPLETED (never PENDING/CANCELLED). Enforced entirely
    // server-side in BookingService.toResponse() — a renter can never
    // see a host's email/phone/exact pickup point before their booking
    // is actually confirmed, regardless of what the client requests.
    // All null until that gate is passed.
    private String hostEmail;
    private String hostPhone;
    private String pickupLocation;
    private Double pickupLatitude;
    private Double pickupLongitude;
    private String pickupPostalCode;

    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private String pickupTime;
    private String dropoffTime;
    private int days;

    private String renterFullName;
    private String renterEmail;
    private String renterPhone;

    private String licenseNumber;
    private LocalDate licenseValidity;
    private LocalDate renterDob;
    private String licenseImageUrl;

    private String deliveryMethod;
    private String deliveryAddress;
    private BigDecimal deliveryCharge;

    private String additionalInfo;

    private BigDecimal pricePerDayAtBooking;
    private BigDecimal subtotal;
    private BigDecimal serviceFee;
    private BigDecimal securityDeposit;
    private String couponCode;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;

    private String status; // derived — see class-level note above
    private String paymentMethod;
    private String paymentStatus;
    private boolean requiresHostVerification;

    private LocalDateTime createdAt;
}