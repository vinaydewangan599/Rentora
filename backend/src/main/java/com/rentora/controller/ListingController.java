package com.rentora.controller;

import com.rentora.dto.request.CreateListingRequest;
import com.rentora.dto.request.UpdateListingRequest;
import com.rentora.dto.response.ApiResponse;
import com.rentora.dto.response.ListingResponse;
import com.rentora.dto.response.PagedResponse;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.model.User;
import com.rentora.repository.UserRepository;
import com.rentora.security.JwtTokenProvider;
import com.rentora.service.ListingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/listings")
@RequiredArgsConstructor
public class ListingController {

    private final ListingService   listingService;
    private final JwtTokenProvider jwtTokenProvider;
    private final UserRepository   userRepository;

    // ── POST /api/v1/listings — HOST only ─────────────────────
    // Step4Review.jsx — final publish step
    @PostMapping
    @PreAuthorize("hasRole('HOST') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ListingResponse>> createListing(
            @Valid @RequestBody CreateListingRequest req,
            @RequestHeader("Authorization") String authHeader) {

        Long userId = extractUserId(authHeader);
        ListingResponse response = listingService.createListing(req, userId);
        return ResponseEntity.ok(ApiResponse.success("Listing created successfully", response));
    }

    // ── GET /api/v1/listings/my-listings — HOST only ──────────
    // MUST be declared BEFORE /{id} to avoid Spring routing "my-listings"
    // into the {id} path variable
    // MyListingsPage.jsx — fetches all host listings (active + inactive)
    @GetMapping("/my-listings")
    @PreAuthorize("hasRole('HOST') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ListingResponse>>> getMyListings(
            @RequestHeader("Authorization") String authHeader) {

        Long userId = extractUserId(authHeader);
        List<ListingResponse> listings = listingService.getMyListings(userId);
        return ResponseEntity.ok(ApiResponse.success("Listings fetched successfully", listings));
    }

    // ── GET /api/v1/listings/my-listings/{id} — HOST only ─────
    // EditListingPage.jsx — loads listing data into the edit form
    @GetMapping("/my-listings/{id}")
    @PreAuthorize("hasRole('HOST') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ListingResponse>> getMyListingById(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {

        Long userId = extractUserId(authHeader);
        ListingResponse response = listingService.getMyListingById(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Listing fetched successfully", response));
    }

    // ── PUT /api/v1/listings/{id} — HOST only, own listing ────
    // EditListingPage.jsx — Save Changes button
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('HOST') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ListingResponse>> updateListing(
            @PathVariable Long id,
            @Valid @RequestBody UpdateListingRequest req,
            @RequestHeader("Authorization") String authHeader) {

        Long userId = extractUserId(authHeader);
        ListingResponse response = listingService.updateListing(id, req, userId);
        return ResponseEntity.ok(ApiResponse.success("Listing updated successfully", response));
    }

    // ── PATCH /api/v1/listings/{id}/toggle-availability ───────
    // HOST only, own listing
    // MyListingsPage.jsx — "Pause Listing" / "Activate Listing" menu option
    @PatchMapping("/{id}/toggle-availability")
    @PreAuthorize("hasRole('HOST') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ListingResponse>> toggleAvailability(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {

        Long userId = extractUserId(authHeader);
        ListingResponse response = listingService.toggleAvailability(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Listing availability updated", response));
    }

    // ── DELETE /api/v1/listings/{id} — HOST only, own listing ─
    // MyListingsPage.jsx — "Delete" menu option (soft delete)
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('HOST') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteListing(
            @PathVariable Long id,
            @RequestHeader("Authorization") String authHeader) {

        Long userId = extractUserId(authHeader);
        listingService.deleteListing(id, userId);
        return ResponseEntity.ok(ApiResponse.success("Listing deleted successfully", null));
    }

    // ── GET /api/v1/listings — public browse ──────────────────
    // BrowsePage.jsx — paginated, filterable, sortable
    // MUST be declared AFTER /my-listings and /{id}/... routes
    //
    // lat/lng are OPTIONAL renter coordinates (from locationSlice on
    // the frontend, resolved via GPS or manual city selection).
    // Whenever BOTH are present, ListingService now MANDATORILY
    // restricts results to within radiusKm (or the configured default
    // if omitted) — this is what actually prevents listings hundreds
    // of km away from appearing when a renter has a known location.
    // radiusKm is an optional override in case a future UI adds a
    // "search radius" control; frontend does not need to send it today.
    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<ListingResponse>>> browseListings(
            @RequestParam(required = false) Long       categoryId,
            @RequestParam(required = false) String     search,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String     city,
            @RequestParam(required = false) Double     lat,
            @RequestParam(required = false) Double     lng,
            @RequestParam(required = false) Double     radiusKm,
            @RequestParam(defaultValue = "0")      int    page,
            @RequestParam(defaultValue = "12")     int    size,
            @RequestParam(defaultValue = "newest") String sortBy) {

        PagedResponse<ListingResponse> result = listingService.browseListings(
                categoryId, search, minPrice, maxPrice, city, lat, lng, radiusKm, page, size, sortBy
        );
        return ResponseEntity.ok(ApiResponse.success("Listings fetched successfully", result));
    }

    // ── GET /api/v1/listings/{id} — public ────────────────────
    // MUST be declared LAST among GET mappings so "my-listings" and
    // other literal path segments are matched first by Spring
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ListingResponse>> getListingById(@PathVariable Long id) {
        ListingResponse response = listingService.getListingById(id);
        return ResponseEntity.ok(ApiResponse.success("Listing fetched successfully", response));
    }

    // ── Helper: extract userId from JWT in Authorization header ─
    private Long extractUserId(String authHeader) {
        String token = authHeader.replace("Bearer ", "");
        String email = jwtTokenProvider.getUserEmailFromToken(token);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return user.getId();
    }
}