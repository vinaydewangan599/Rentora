package com.rentora.repository;

import com.rentora.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    /** Used by ReviewService before creating a review — the actual "one review per booking" enforcement point at the application layer (the DB unique constraint on booking_id is the hard backstop). */
    boolean existsByBookingId(Long bookingId);

    Optional<Review> findByBookingId(Long bookingId);

    /** ListingDetailPage's review list — newest first. */
    List<Review> findByListingIdOrderByCreatedAtDesc(Long listingId);

    /**
     * Average rating + count for a single listing, used by
     * ListingResponse.from(Listing, ..., averageRating, reviewCount) to
     * replace the frontend's MOCK_RATING/MOCK_REVIEW_COUNT.
     * AVG returns null (not 0) when there are zero reviews — callers
     * must handle that, since a listing with no reviews isn't "rated 0".
     */
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.listing.id = :listingId")
    Double findAverageRatingByListingId(@Param("listingId") Long listingId);

    long countByListingId(Long listingId);

    /**
     * Bulk version of the single-listing aggregate above, for
     * BrowsePage's whole-page-of-results case — ListingService.
     * browseListings() runs this ONCE per page request rather than
     * once per row, avoiding the N+1 that calling
     * findAverageRatingByListingId() per listing would cause.
     * Each Object[] is [listingId (Long), avgRating (Double), count (Long)].
     * Listings with zero reviews are simply absent from the result —
     * callers must default missing entries to null/0, not assume every
     * requested ID comes back.
     */
    @Query("SELECT r.listing.id, AVG(r.rating), COUNT(r) FROM Review r WHERE r.listing.id IN :listingIds GROUP BY r.listing.id")
    List<Object[]> findRatingAggregatesByListingIds(@Param("listingIds") List<Long> listingIds);

    /**
     * Used by HostDashboardService for the host's overall average
     * rating across all their listings (a single host-level stat, not
     * per-listing).
     */
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.listing.host.id = :hostId")
    Double findAverageRatingByHostId(@Param("hostId") Long hostId);
}