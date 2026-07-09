package com.rentora.controller;

import com.rentora.dto.request.AddressRequest;
import com.rentora.dto.response.AddressResponse;
import com.rentora.dto.response.ApiResponse;
import com.rentora.service.AddressService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/addresses")
@RequiredArgsConstructor
public class AddressController {

    private final AddressService addressService;

    // ── GET /api/v1/addresses ─────────────────────────────────
    @GetMapping
    public ResponseEntity<ApiResponse<List<AddressResponse>>> getAddresses(
            @AuthenticationPrincipal UserDetails userDetails) {

        List<AddressResponse> addresses = addressService.getAddresses(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Addresses fetched successfully", addresses));
    }

    // ── POST /api/v1/addresses ────────────────────────────────
    @PostMapping
    public ResponseEntity<ApiResponse<AddressResponse>> createAddress(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody AddressRequest request) {

        AddressResponse address = addressService.createAddress(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Address added successfully", address));
    }

    // ── PUT /api/v1/addresses/{id} ────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<AddressResponse>> updateAddress(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id,
            @Valid @RequestBody AddressRequest request) {

        AddressResponse address = addressService.updateAddress(userDetails.getUsername(), id, request);
        return ResponseEntity.ok(ApiResponse.success("Address updated successfully", address));
    }

    // ── DELETE /api/v1/addresses/{id} ─────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAddress(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {

        addressService.deleteAddress(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Address deleted successfully"));
    }

    // ── PATCH /api/v1/addresses/{id}/default ──────────────────
    @PatchMapping("/{id}/default")
    public ResponseEntity<ApiResponse<AddressResponse>> setDefaultAddress(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {

        AddressResponse address = addressService.setDefaultAddress(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Default address updated successfully", address));
    }
}