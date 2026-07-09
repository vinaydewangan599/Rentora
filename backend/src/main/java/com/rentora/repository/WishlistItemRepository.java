package com.rentora.repository;

import com.rentora.model.WishlistItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface WishlistItemRepository extends JpaRepository<WishlistItem, Long> {

    boolean existsByUserIdAndListingId(Long userId, Long listingId);

    Optional<WishlistItem> findByUserIdAndListingId(Long userId, Long listingId);

    // Idempotent — 0 rows deleted rather than throwing if it doesn't exist.
    void deleteByUserIdAndListingId(Long userId, Long listingId);

    // Full detail for WishlistPage. Only single-valued (@ManyToOne)
    // associations are fetch-joined here — category and host. Images
    // are deliberately NOT fetch-joined (a one-to-many collection);
    // they load lazily and get batched efficiently via @BatchSize on
    // Listing.images, avoiding the fragile "DISTINCT + collection
    // fetch-join + ORDER BY on another entity" combination entirely.
    @Query("""
        SELECT w FROM WishlistItem w
        JOIN FETCH w.listing l
        LEFT JOIN FETCH l.category
        LEFT JOIN FETCH l.host
        WHERE w.user.id = :userId
        ORDER BY w.createdAt DESC
    """)
    List<WishlistItem> findByUserIdWithListing(@Param("userId") Long userId);

    // Lightweight ID-only list — powers every heart icon app-wide.
    @Query("SELECT w.listing.id FROM WishlistItem w WHERE w.user.id = :userId ORDER BY w.createdAt DESC")
    List<Long> findListingIdsByUserId(@Param("userId") Long userId);
}