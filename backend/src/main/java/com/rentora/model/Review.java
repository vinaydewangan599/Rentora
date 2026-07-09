package com.rentora.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * One review per COMPLETED booking — enforced by the @OneToOne on
 * `booking` (a unique constraint on booking_id at the DB level, not
 * just an application check) plus ReviewService validating the
 * booking's derived status is COMPLETED before allowing creation.
 *
 * listing and renter are denormalized FKs alongside booking (not
 * read transitively through booking.getListing()/getRenter()) purely
 * for query convenience — ReviewRepository.findByListingId() and
 * "has this renter already reviewed this booking" checks are both
 * common access patterns that would otherwise require a join through
 * Booking every time.
 *
 * If the same renter books and completes the same listing again later,
 * THAT booking gets its own separate Review row — reviews are tied to
 * a specific booking, not to a renter+listing pair, per the agreed
 * product decision.
 */
@Entity
@Table(name = "reviews")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", nullable = false, unique = true)
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "listing_id", nullable = false)
    private Listing listing;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "renter_id", nullable = false)
    private User renter;

    @Column(nullable = false)
    private Integer rating; // 1–5, validated in CreateReviewRequest

    @Column(columnDefinition = "TEXT")
    private String comment;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}