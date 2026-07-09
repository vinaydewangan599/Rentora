package com.rentora.controller;

import com.rentora.dto.request.CreateBookingRequest;
import com.rentora.dto.response.ApiResponse;
import com.rentora.dto.response.BookingResponse;
import com.rentora.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    /**
     * Creates a booking DIRECTLY — only valid for paymentMethod = "COD".
     * ONLINE bookings must go through PaymentController.createOrder()
     * then verifyPayment(); the booking itself is created only after
     * signature verification succeeds, never before. BookingService
     * enforces this (rejects ONLINE here), so a tampered client can't
     * bypass payment by calling this endpoint with paymentMethod=ONLINE.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(
            @Valid @RequestBody CreateBookingRequest request,
            Authentication authentication
    ) {
        BookingResponse response = bookingService.createCodBooking(request, authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Booking created successfully", response));
    }

    /** Renter's own bookings — MyBookingsPage. */
    @GetMapping("/my-bookings")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getMyBookings(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success("My bookings retrieved", bookingService.getMyBookings(authentication)));
    }

    /** Host's bookings across all their listings — ManageBookingsPage. */
    @GetMapping("/host-bookings")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<List<BookingResponse>>> getHostBookings(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success("Host bookings retrieved", bookingService.getHostBookings(authentication)));
    }

    /** Single booking detail — accessible to either the renter or the listing's host. */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookingResponse>> getBookingById(
            @PathVariable Long id,
            Authentication authentication
    ) {
        return ResponseEntity.ok(ApiResponse.success("Booking retrieved", bookingService.getBookingById(id, authentication)));
    }

    /** Host confirms a PENDING booking (after reviewing license details for vehicle/bike bookings). */
    @PatchMapping("/{id}/confirm")
    @PreAuthorize("hasRole('HOST')")
    public ResponseEntity<ApiResponse<BookingResponse>> confirmBooking(
            @PathVariable Long id,
            Authentication authentication
    ) {
        return ResponseEntity.ok(ApiResponse.success("Booking confirmed", bookingService.confirmBooking(id, authentication)));
    }

    /** Either party can cancel, while the booking is still PENDING or CONFIRMED. */
    @PatchMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<BookingResponse>> cancelBooking(
            @PathVariable Long id,
            Authentication authentication
    ) {
        return ResponseEntity.ok(ApiResponse.success("Booking cancelled", bookingService.cancelBooking(id, authentication)));
    }
}