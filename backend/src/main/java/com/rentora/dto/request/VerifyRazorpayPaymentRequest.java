package com.rentora.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Exactly the three fields Razorpay's Checkout.js success callback
 * returns. The signature is what actually proves the payment is
 * genuine — RazorpayService recomputes it server-side from orderId +
 * paymentId + the Key Secret and compares, rather than trusting that
 * the callback fired at all (a tampered client could call this endpoint
 * with fabricated IDs without ever paying; the signature check is what
 * makes that fail).
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class VerifyRazorpayPaymentRequest {

    @NotBlank(message = "Razorpay order ID is required")
    private String razorpayOrderId;

    @NotBlank(message = "Razorpay payment ID is required")
    private String razorpayPaymentId;

    @NotBlank(message = "Razorpay signature is required")
    private String razorpaySignature;
}