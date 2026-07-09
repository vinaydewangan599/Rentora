package com.rentora.controller;

import com.rentora.dto.response.ApiResponse;
import com.rentora.dto.response.GeocodeResultResponse;
import com.rentora.service.GeocodingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// Public — must work for a renter who hasn't logged in yet (first-visit
// location prompt happens before any auth). See SecurityConfig:
// GET /api/v1/geocode/** is permitAll().
@RestController
@RequestMapping("/api/v1/geocode")
@RequiredArgsConstructor
public class GeocodingController {

    private final GeocodingService geocodingService;

    // ── GET /api/v1/geocode/search?q=&lat=&lng= ───────────────
    // Shared by every autocomplete surface in the app — Navbar
    // location selector, Home/Browse search bars, and host address
    // autocomplete (Step3Location) — all call this same endpoint via
    // the one shared frontend hook/component.
    //
    // lat/lng are OPTIONAL: when the caller's current location is
    // known (renter's saved location, or a host's browser location),
    // pass it here so GeocodingService can bias results toward nearby
    // matches, same as Swiggy/Zomato/Uber-style search ranking.
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<List<GeocodeResultResponse>>> search(
            @RequestParam String q,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng) {
        return ResponseEntity.ok(
                ApiResponse.success("Geocode search results", geocodingService.search(q, lat, lng)));
    }

    // ── GET /api/v1/geocode/reverse?lat=&lng= ─────────────────
    // Renter's browser GPS coordinates -> readable city name.
    @GetMapping("/reverse")
    public ResponseEntity<ApiResponse<GeocodeResultResponse>> reverse(
            @RequestParam double lat,
            @RequestParam double lng) {
        return ResponseEntity.ok(
                ApiResponse.success("Reverse geocode result", geocodingService.reverse(lat, lng)));
    }
}