package com.rentora.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Carries the FULL booking request, not a bookingId — because for an
 * ONLINE payment, no Booking row exists yet at order-creation time.
 * RazorpayService computes the same price totals BookingService would
 * (via the shared private pricing logic exposed through
 * BookingService.computeQuoteForRequest()) to determine the Razorpay
 * order amount, then temporarily holds onto this same request data so
 * that verifyPayment() can create the actual Booking afterward without
 * asking the client to resubmit everything a second time.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateRazorpayOrderRequest {

    @NotNull(message = "Booking details are required")
    @Valid
    private CreateBookingRequest bookingRequest;
}