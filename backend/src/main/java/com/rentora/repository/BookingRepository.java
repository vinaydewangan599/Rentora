package com.rentora.repository;

import com.rentora.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    /**
     * Overlap-detection: true if the listing already has a PENDING or
     * CONFIRMED booking whose date range intersects [checkInDate,
     * checkOutDate]. Two ranges [a,b] and [c,d] overlap iff a < d AND c < b
     * — using strict inequalities here means a booking ending on day X
     * and a new one starting on day X do NOT count as overlapping
     * (same-day checkout/checkin turnover is allowed), which matches how
     * date-based rental availability is conventionally modeled.
     *
     * CANCELLED bookings are excluded since they no longer hold the
     * dates. There's no need to check a separate "ONGOING" status here
     * because ONGOING is just a CONFIRMED booking whose check-in has
     * already passed — it's still stored as CONFIRMED.
     */
    @Query("""
        SELECT COUNT(b) > 0 FROM Booking b
        WHERE b.listing.id = :listingId
        AND b.status IN ('PENDING', 'CONFIRMED')
        AND b.checkInDate < :checkOutDate
        AND b.checkOutDate > :checkInDate
        """)
    boolean existsOverlappingBooking(
            @Param("listingId") Long listingId,
            @Param("checkInDate") LocalDate checkInDate,
            @Param("checkOutDate") LocalDate checkOutDate
    );

    /** Renter-facing — MyBookingsPage. */
    List<Booking> findByRenterIdOrderByCreatedAtDesc(Long renterId);

    /** Host-facing — ManageBookingsPage. Listing's host is reached via the relation. */
    List<Booking> findByListingHostIdOrderByCreatedAtDesc(Long hostId);

    /**
     * Used by ListingResponse to populate real bookingCount — counts only
     * bookings that actually hold the slot (PENDING/CONFIRMED), matching
     * the same statuses considered "active" by the overlap check above.
     */
    long countByListingIdAndStatusIn(Long listingId, List<Booking.BookingStatus> statuses);

    /**
     * Used by ListingResponse to populate real unavailableDates — every
     * active booking's date range for this listing, so the frontend can
     * grey out those days in a future date-picker.
     */
    @Query("""
        SELECT b FROM Booking b
        WHERE b.listing.id = :listingId
        AND b.status IN ('PENDING', 'CONFIRMED')
        AND b.checkOutDate >= CURRENT_DATE
        """)
    List<Booking> findActiveUpcomingBookingsForListing(@Param("listingId") Long listingId);
}