package com.rentora.service;

import com.rentora.dto.response.WishlistItemResponse;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.model.Listing;
import com.rentora.model.User;
import com.rentora.model.WishlistItem;
import com.rentora.repository.ListingRepository;
import com.rentora.repository.ReviewRepository;
import com.rentora.repository.UserRepository;
import com.rentora.repository.WishlistItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistItemRepository wishlistItemRepository;
    private final ListingRepository      listingRepository;
    private final UserRepository         userRepository;
    private final ReviewRepository       reviewRepository;

    // ── Lightweight — used by Redux on login/app-load AND after every
    // add/remove mutation, so the client always has the server's
    // authoritative current state rather than a hand-patched guess. ──
    @Transactional(readOnly = true)
    public List<Long> getMyWishlistedListingIds(Authentication authentication) {
        User user = getUser(authentication);
        return wishlistItemRepository.findListingIdsByUserId(user.getId());
    }

    // ── Full detail — WishlistPage ──────────────────────────────
    @Transactional(readOnly = true)
    public List<WishlistItemResponse> getMyWishlist(Authentication authentication) {
        User user = getUser(authentication);
        List<WishlistItem> items = wishlistItemRepository.findByUserIdWithListing(user.getId());

        return items.stream()
                .map(item -> {
                    Long listingId = item.getListing().getId();
                    Double averageRating = reviewRepository.findAverageRatingByListingId(listingId);
                    int reviewCount = (int) reviewRepository.countByListingId(listingId);
                    return WishlistItemResponse.from(item, averageRating, reviewCount);
                })
                .toList();
    }

    // ── Add — idempotent, no-op if already wishlisted ───────────
    @Transactional
    public void addToWishlist(Long listingId, Authentication authentication) {
        User user = getUser(authentication);

        if (wishlistItemRepository.existsByUserIdAndListingId(user.getId(), listingId)) {
            log.info("Wishlist add no-op — user {} already has listing {}", user.getId(), listingId);
            return;
        }

        Listing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new ResourceNotFoundException("Listing not found"));

        WishlistItem item = WishlistItem.builder()
                .user(user)
                .listing(listing)
                .build();

        wishlistItemRepository.save(item);
        log.info("Wishlist add — user {} added listing {}", user.getId(), listingId);
    }

    // ── Remove — idempotent, no-op if not wishlisted ────────────
    @Transactional
    public void removeFromWishlist(Long listingId, Authentication authentication) {
        User user = getUser(authentication);
        wishlistItemRepository.deleteByUserIdAndListingId(user.getId(), listingId);
        log.info("Wishlist remove — user {} removed listing {}", user.getId(), listingId);
    }

    private User getUser(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}