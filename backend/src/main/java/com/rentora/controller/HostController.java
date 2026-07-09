package com.rentora.controller;

import com.rentora.dto.request.BecomeHostRequest;
import com.rentora.dto.response.ApiResponse;
import com.rentora.dto.response.AuthResponse;
import com.rentora.dto.response.EarningsResponse;
import com.rentora.dto.response.HostDashboardResponse;
import com.rentora.service.EarningsService;
import com.rentora.service.HostDashboardService;
import com.rentora.service.HostService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/host")
@RequiredArgsConstructor
public class HostController {

    private final HostService hostService;
    private final HostDashboardService hostDashboardService;
    private final EarningsService earningsService;

    // ── POST /api/v1/host/register ───────────────────────────
    // Authenticated users only (handled by SecurityConfig).
    // Upgrades role USER → HOST and returns a fresh JWT.
    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody BecomeHostRequest request) {

        AuthResponse auth = hostService.becomeHost(userDetails.getUsername(), request);
        return ResponseEntity.ok(
                ApiResponse.success("Congratulations! You are now a Rentora Host.", auth));
    }

    // ── GET /api/v1/host/dashboard — HOST only ────────────────
    // HostingDashboardPage.jsx — real stat cards, recent listings,
    // upcoming bookings. Replaces all hardcoded DUMMY_LISTINGS/
    // DUMMY_BOOKINGS/STAT_CARDS values on the frontend.
    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('HOST') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<HostDashboardResponse>> getDashboard(Authentication authentication) {
        return ResponseEntity.ok(ApiResponse.success("Dashboard data retrieved", hostDashboardService.getDashboard(authentication)));
    }

    // ── GET /api/v1/host/earnings — HOST only ─────────────────
    // EarningsPage.jsx — real earnings totals, chart, transaction list.
    // period: "today" | "week" | "month" | "sixmo" — only affects chart
    // grouping granularity, not which bookings are included in totals.
    @GetMapping("/earnings")
    @PreAuthorize("hasRole('HOST') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<EarningsResponse>> getEarnings(
            @RequestParam(defaultValue = "month") String period,
            Authentication authentication
    ) {
        return ResponseEntity.ok(ApiResponse.success("Earnings data retrieved", earningsService.getEarnings(period, authentication)));
    }
}