package com.rentora.controller;

import com.rentora.dto.response.ApiResponse;
import com.rentora.dto.response.WishlistItemResponse;
import com.rentora.service.WishlistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    // ── POST /api/v1/wishlist/{listingId} ──────────────────────
    @PostMapping("/{listingId}")
    public ResponseEntity<ApiResponse<Void>> addToWishlist(
            @PathVariable Long listingId,
            Authentication authentication
    ) {
        wishlistService.addToWishlist(listingId, authentication);
        return ResponseEntity.ok(ApiResponse.success("Added to wishlist", null));
    }

    // ── DELETE /api/v1/wishlist/{listingId} ────────────────────
    @DeleteMapping("/{listingId}")
    public ResponseEntity<ApiResponse<Void>> removeFromWishlist(
            @PathVariable Long listingId,
            Authentication authentication
    ) {
        wishlistService.removeFromWishlist(listingId, authentication);
        return ResponseEntity.ok(ApiResponse.success("Removed from wishlist", null));
    }

    // ── GET /api/v1/wishlist — full detail list (WishlistPage) ──
    @GetMapping
    public ResponseEntity<ApiResponse<List<WishlistItemResponse>>> getMyWishlist(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                ApiResponse.success("Wishlist retrieved", wishlistService.getMyWishlist(authentication))
        );
    }

    // ── GET /api/v1/wishlist/ids — lightweight (drives heart icons) ──
    @GetMapping("/ids")
    public ResponseEntity<ApiResponse<List<Long>>> getMyWishlistedIds(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                ApiResponse.success("Wishlisted listing IDs retrieved", wishlistService.getMyWishlistedListingIds(authentication))
        );
    }
}