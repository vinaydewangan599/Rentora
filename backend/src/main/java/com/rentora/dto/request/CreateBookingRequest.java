package com.rentora.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

/**
 * What the checkout page actually collects. Notably absent: any price
 * field. Subtotal/serviceFee/securityDeposit/deliveryCharge/totalAmount
 * are NEVER accepted from the client — BookingService recomputes every
 * monetary figure server-side from the listing + current rules, so a
 * tampered request body can't change what gets charged.
 *
 * couponCode is accepted, but the discount it produces is computed
 * server-side against BookingService's own coupon list, not trusted
 * from any client-sent amount.
 *
 * License fields are NOT annotated @NotBlank here because they're only
 * required conditionally (vehicle/bike categories) — that check is
 * category-dependent and happens in BookingService, where the listing
 * is already loaded, rather than via a static annotation here.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateBookingRequest {

    @NotNull(message = "Listing is required")
    private Long listingId;

    @NotNull(message = "Check-in date is required")
    @FutureOrPresent(message = "Check-in date cannot be in the past")
    private LocalDate checkInDate;

    @NotNull(message = "Check-out date is required")
    private LocalDate checkOutDate;

    @NotBlank(message = "Pickup time is required")
    private String pickupTime;

    @NotBlank(message = "Dropoff time is required")
    private String dropoffTime;

    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be valid")
    private String email;

    @NotBlank(message = "Phone number is required")
    private String phone;

    // ── Conditional: vehicle/bike categories only ───────────────────
    private String licenseNumber;
    private LocalDate licenseValidity;
    private LocalDate dob;
    private String licenseImageUrl;

    // ── Delivery ──────────────────────────────────────────────────────
    @NotBlank(message = "Delivery method is required")
    @Pattern(regexp = "SELF_PICKUP|HOME_DELIVERY", message = "Delivery method must be SELF_PICKUP or HOME_DELIVERY")
    private String deliveryMethod;

    private String deliveryAddress;

    @Size(max = 200, message = "Additional info must be 200 characters or fewer")
    private String additionalInfo;

    private String couponCode;

    /**
     * "COD" or "ONLINE". COD bookings are created immediately via
     * BookingController.createBooking() exactly as before — no gateway
     * involved, so there's nothing to wait on. ONLINE bookings are NOT
     * created via that endpoint at all anymore; see
     * PaymentController.createOrder() / confirmPayment(), where the
     * booking is only persisted AFTER Razorpay signature verification
     * succeeds — see RazorpayService for why this moved.
     */
    @NotBlank(message = "Payment method is required")
    @Pattern(regexp = "COD|ONLINE", message = "Payment method must be COD or ONLINE")
    private String paymentMethod;
}