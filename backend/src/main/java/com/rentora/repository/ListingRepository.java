package com.rentora.repository;

import com.rentora.model.Listing;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface ListingRepository extends JpaRepository<Listing, Long> {

    // ── Host queries ───────────────────────────────────────────

    // MyListingsPage — returns ALL host listings (active + inactive)
    // so host can see and manage their paused listings too
    List<Listing> findByHostId(Long hostId);

    // Used when host fetches a single listing for edit
    // Returns even if inactive (host should still be able to edit it)
    Optional<Listing> findByIdAndHostId(Long id, Long hostId);

    // ── Public queries ─────────────────────────────────────────

    // Single listing public view — only active listings visible to public
    Optional<Listing> findByIdAndIsActiveTrue(Long id);

    // Used by AddressService.deleteAddress() to block deleting a Saved
    // Address that's currently linked to any of the user's listings —
    // same "can't delete something still in use" guard pattern already
    // applied there for HostProfile's address. Deliberately does NOT
    // filter by isActive: a soft-deleted (inactive) listing still holds
    // a real FK to the address row, so it must still block deletion.
    boolean existsByAddressId(Long addressId);

    // ── Browse with filters (public) — used ONLY when the renter's
    // coordinates are unavailable (ListingService routes to the
    // radius-filtered nearby query below whenever lat/lng ARE known —
    // see browseListings' locationFilterRequested check). ──────────
    @Query("""
        SELECT l FROM Listing l
        JOIN FETCH l.category
        JOIN FETCH l.host
        WHERE l.isActive    = true
          AND l.isAvailable = true
          AND (:categoryId IS NULL
               OR l.category.id = :categoryId)
          AND (:search IS NULL
               OR LOWER(l.title)       LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(l.description) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:minPrice IS NULL
               OR l.pricePerDay >= :minPrice)
          AND (:maxPrice IS NULL
               OR l.pricePerDay <= :maxPrice)
          AND (:city IS NULL
               OR LOWER(l.pickupLocation) LIKE LOWER(CONCAT('%', :city, '%')))
    """)
    Page<Listing> findWithFilters(
            @Param("categoryId") Long       categoryId,
            @Param("search")     String     search,
            @Param("minPrice")   BigDecimal minPrice,
            @Param("maxPrice")   BigDecimal maxPrice,
            @Param("city")       String     city,
            Pageable pageable
    );

    // ── Radius-filtered, nearest-aware browsing ───────────────────
    // This is now the MANDATORY path whenever the renter's coordinates
    // are known (see ListingService.browseListings) — not just an
    // opt-in "sortBy=nearest" mode. That's the actual fix for
    // "listings from 500km away showing up": previously this query
    // computed distance and sorted by it but never excluded anything,
    // so far-away listings still appeared, just ranked last.
    //
    // HAVING distanceKm <= :radiusKm is what actually excludes
    // out-of-range listings — MySQL allows referencing a SELECT alias
    // in HAVING, which is what makes filtering on a computed
    // expression like this possible without a subquery.
    //
    // ORDER BY uses CASE expressions rather than a fixed column so a
    // single query can serve three sort modes without needing a
    // second copy of this query per sort option:
    //   - sortBy = 'price_asc'  -> price ascending
    //   - sortBy = 'price_desc' -> price descending
    //   - anything else (including 'nearest'/'newest'/null) -> nearest first
    // Only ONE of the three CASE branches is non-null for a given
    // :sortBy value; the other two evaluate to NULL for every row,
    // which does not affect ordering since a constant column can't
    // discriminate between rows.
    //
    // Native query is required here: JPQL has no portable trig
    // functions, and MySQL's ACOS/SIN/COS/RADIANS give us the
    // standard Haversine great-circle distance directly in SQL —
    // computing, filtering, and sorting on it in the database rather
    // than fetching everything and filtering in Java (which would
    // break pagination for anything past page 1).
    //
    // Deliberately returns only (id, distance) rather than full
    // entities — native queries mapping straight to a JPA entity
    // graph (category/host joins etc.) get messy fast. ListingService
    // takes these ordered/filtered IDs, batch-fetches full Listing
    // entities via findByIdInWithDetails() below, then reassembles
    // them in the original order.
    //
    // LEAST(1.0, ...) guards against a rare floating-point rounding
    // case where the cosine expression evaluates to a hair above 1.0
    // for a listing essentially at the same point as the renter,
    // which would make ACOS() return NaN.
    @Query(value = """
        SELECT l.id AS listingId,
               (6371 * ACOS(
                   LEAST(1.0,
                       COS(RADIANS(:lat)) * COS(RADIANS(l.latitude)) * COS(RADIANS(l.longitude) - RADIANS(:lng))
                       + SIN(RADIANS(:lat)) * SIN(RADIANS(l.latitude))
                   )
               )) AS distanceKm
        FROM listings l
        WHERE l.is_active    = true
          AND l.is_available = true
          AND l.latitude  IS NOT NULL
          AND l.longitude IS NOT NULL
          AND (:categoryId IS NULL OR l.category_id = :categoryId)
          AND (:search IS NULL
               OR LOWER(l.title)       LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(l.description) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:minPrice IS NULL OR l.price_per_day >= :minPrice)
          AND (:maxPrice IS NULL OR l.price_per_day <= :maxPrice)
          AND (:city IS NULL
               OR LOWER(l.city)            LIKE LOWER(CONCAT('%', :city, '%'))
               OR LOWER(l.pickup_location) LIKE LOWER(CONCAT('%', :city, '%')))
        HAVING distanceKm <= :radiusKm
        ORDER BY
          CASE WHEN :sortBy = 'price_asc'  THEN l.price_per_day END ASC,
          CASE WHEN :sortBy = 'price_desc' THEN l.price_per_day END DESC,
          CASE WHEN :sortBy = 'price_asc' OR :sortBy = 'price_desc' THEN NULL ELSE distanceKm END ASC
        """,
            countQuery = """
        SELECT COUNT(*) FROM (
            SELECT
                (6371 * ACOS(
                    LEAST(1.0,
                        COS(RADIANS(:lat)) * COS(RADIANS(l.latitude)) * COS(RADIANS(l.longitude) - RADIANS(:lng))
                        + SIN(RADIANS(:lat)) * SIN(RADIANS(l.latitude))
                    )
                )) AS distanceKm
            FROM listings l
            WHERE l.is_active    = true
              AND l.is_available = true
              AND l.latitude  IS NOT NULL
              AND l.longitude IS NOT NULL
              AND (:categoryId IS NULL OR l.category_id = :categoryId)
              AND (:search IS NULL
                   OR LOWER(l.title)       LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(l.description) LIKE LOWER(CONCAT('%', :search, '%')))
              AND (:minPrice IS NULL OR l.price_per_day >= :minPrice)
              AND (:maxPrice IS NULL OR l.price_per_day <= :maxPrice)
              AND (:city IS NULL
                   OR LOWER(l.city)            LIKE LOWER(CONCAT('%', :city, '%'))
                   OR LOWER(l.pickup_location) LIKE LOWER(CONCAT('%', :city, '%')))
            HAVING distanceKm <= :radiusKm
        ) AS nearby
        """,
            nativeQuery = true)
    Page<IdDistanceProjection> findNearbyIdsWithDistance(
            @Param("categoryId") Long       categoryId,
            @Param("search")     String     search,
            @Param("minPrice")   BigDecimal minPrice,
            @Param("maxPrice")   BigDecimal maxPrice,
            @Param("city")       String     city,
            @Param("lat")        double     lat,
            @Param("lng")        double     lng,
            @Param("radiusKm")   double     radiusKm,
            @Param("sortBy")     String     sortBy,
            Pageable pageable
    );

    // Batch entity fetch for the distance-filtered/sorted ID list
    // above — fetch-joins category/host so ListingResponse.from()
    // doesn't trigger N+1 lazy loads while reassembling results.
    @Query("""
        SELECT l FROM Listing l
        JOIN FETCH l.category
        JOIN FETCH l.host
        WHERE l.id IN :ids
    """)
    List<Listing> findByIdInWithDetails(@Param("ids") List<Long> ids);

    interface IdDistanceProjection {
        Long getListingId();
        Double getDistanceKm();
    }

    // ── Count queries (Phase 3 will use these) ─────────────────

    // Count active listings by host — used by HostingDashboardPage stat card
    long countByHostIdAndIsActiveTrue(Long hostId);
}