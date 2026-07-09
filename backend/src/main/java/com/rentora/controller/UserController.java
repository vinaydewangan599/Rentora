package com.rentora.controller;

import com.rentora.dto.request.*;
import com.rentora.dto.response.*;
import com.rentora.service.UserProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/user")
@RequiredArgsConstructor
public class UserController {

    private final UserProfileService userProfileService;

    // ── PATCH /api/v1/user/profile — any authenticated user ─────
    @PatchMapping("/profile")
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UpdateProfileRequest request) {

        UserResponse user = userProfileService.updateProfile(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", user));
    }

    // ── PATCH /api/v1/user/password — any authenticated user ────
    @PatchMapping("/password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ChangePasswordRequest request) {

        userProfileService.changePassword(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully"));
    }

    // ── POST /api/v1/user/email/initiate — send OTP to new email ─
    @PostMapping("/email/initiate")
    public ResponseEntity<ApiResponse<Void>> initiateEmailChange(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody InitiateEmailChangeRequest request) {

        userProfileService.initiateEmailChange(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("A verification code has been sent to your new email"));
    }

    // ── POST /api/v1/user/email/verify — confirm OTP, returns fresh JWT ─
    // Response includes a new AuthResponse (accessToken/refreshToken) since
    // the JWT subject (email) has changed — see UserProfileService for why.
    @PostMapping("/email/verify")
    public ResponseEntity<ApiResponse<AuthResponse>> verifyEmailChange(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody VerifyEmailChangeRequest request) {

        AuthResponse auth = userProfileService.verifyEmailChange(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Email updated successfully", auth));
    }

    // ── GET /api/v1/user/host-profile — HOST only ────────────────
    @GetMapping("/host-profile")
    @PreAuthorize("hasRole('HOST') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<HostProfileResponse>> getHostProfile(
            @AuthenticationPrincipal UserDetails userDetails) {

        HostProfileResponse profile = userProfileService.getHostProfile(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Host profile fetched successfully", profile));
    }

    // ── PATCH /api/v1/user/host-profile — HOST only ──────────────
    @PatchMapping("/host-profile")
    @PreAuthorize("hasRole('HOST') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<HostProfileResponse>> updateHostProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody UpdateHostProfileRequest request) {

        HostProfileResponse profile = userProfileService.updateHostProfile(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Host profile updated successfully", profile));
    }
}