package com.rentora.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * Everything the frontend needs to open Razorpay's Checkout.js widget.
 * keyId is the PUBLIC Razorpay key — safe to expose to the client (this
 * is how Razorpay's own integration works; only the Key Secret, used
 * server-side for signature verification, must never leave the backend).
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RazorpayOrderResponse {
    private String razorpayOrderId;
    private String keyId;
    private BigDecimal amount;
    private String currency;
    private Long bookingId;
}