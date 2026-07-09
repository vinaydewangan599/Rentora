package com.rentora.controller;

import com.rentora.dto.request.CreateRazorpayOrderRequest;
import com.rentora.dto.request.VerifyRazorpayPaymentRequest;
import com.rentora.dto.response.ApiResponse;
import com.rentora.dto.response.BookingResponse;
import com.rentora.dto.response.RazorpayOrderResponse;
import com.rentora.service.RazorpayService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final RazorpayService razorpayService;

    /**
     * Step 1 — frontend calls this with the FULL booking form data
     * (not a bookingId — no booking exists yet for ONLINE payments).
     */
    @PostMapping("/razorpay/order")
    public ResponseEntity<ApiResponse<RazorpayOrderResponse>> createOrder(
            @Valid @RequestBody CreateRazorpayOrderRequest request,
            Authentication authentication
    ) {
        RazorpayOrderResponse response = razorpayService.createOrder(request, authentication);
        return ResponseEntity.ok(ApiResponse.success("Razorpay order created", response));
    }

    /**
     * Step 2 — frontend calls this from the widget's success handler.
     * The booking is created HERE, inside this call, only after the
     * signature is verified — the response contains the real, newly
     * created booking for the frontend to navigate to the success page
     * with.
     */
    @PostMapping("/razorpay/verify")
    public ResponseEntity<ApiResponse<BookingResponse>> verifyPayment(
            @Valid @RequestBody VerifyRazorpayPaymentRequest request,
            Authentication authentication
    ) {
        BookingResponse booking = razorpayService.verifyPayment(request, authentication);
        return ResponseEntity.ok(ApiResponse.success("Payment verified and booking confirmed", booking));
    }
}