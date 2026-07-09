package com.rentora.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.annotations.BatchSize;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "listings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Listing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ── Relationships ──────────────────────────────────────────
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "host_id", nullable = false)
    private User host;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    // The host's Saved Address selected as this listing's pickup point —
    // reuses the existing Address module (profile/host-registration
    // addresses) instead of a second, duplicate address system. Nullable
    // for backward compatibility with listings created before this field
    // existed. ListingService copies this address's fields into
    // pickupLocation/city/state/postalCode below at save time, so every
    // existing read path keeps working against those plain string
    // fields without needing to know an Address relationship exists.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "address_id")
    private Address address;

    @OneToMany(mappedBy = "listing", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("displayOrder ASC")
    @BatchSize(size = 20)
    @Builder.Default
    private List<ListingImage> images = new ArrayList<>();

    // NOTE: @ElementCollection — Hibernate manages listing_unavailable_dates table.
    // The table has NO surrogate id column (just listing_id + date).
    @ElementCollection
    @CollectionTable(
            name = "listing_unavailable_dates",
            joinColumns = @JoinColumn(name = "listing_id")
    )
    @Column(name = "`date`")
    @Builder.Default
    private List<LocalDate> unavailableDates = new ArrayList<>();

    // ── Basic Info ─────────────────────────────────────────────
    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    private String brand;

    // 'model' is a reserved word in some DBs — mapped to column 'model'
    @Column(name = "model")
    private String model;

    // Stored as VARCHAR — values: LIKE_NEW, EXCELLENT, GOOD, FAIR, NEEDS_REPAIR
    // Column name is 'condition' (matches frontend field name)
    // Backtick-quoted because 'condition' is a reserved word in MySQL 8
    @Column(name = "`condition`", nullable = false, length = 50)
    private String condition;

    @Column(name = "whats_included", columnDefinition = "TEXT")
    private String whatsIncluded;

    // 'specifications' matches frontend field name
    @Column(name = "specifications", columnDefinition = "TEXT")
    private String specifications;

    // ── Pricing ────────────────────────────────────────────────
    @Column(nullable = false)
    private BigDecimal pricePerDay;

    @Column(nullable = false)
    private BigDecimal securityDeposit;

    @Builder.Default
    private BigDecimal cleaningFee = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal extraDayPrice = BigDecimal.ZERO;

    // ── Availability ───────────────────────────────────────────
    // Field names match frontend: minRentalDuration, maxRentalDuration, advanceNotice
    @Column(name = "min_rental_duration", nullable = false)
    @Builder.Default
    private Integer minRentalDuration = 1;

    @Column(name = "max_rental_duration", nullable = false)
    @Builder.Default
    private Integer maxRentalDuration = 30;

    @Column(name = "advance_notice", nullable = false)
    @Builder.Default
    private Integer advanceNotice = 1;

    @Column(nullable = false)
    @Builder.Default
    private Boolean instantBook = false;

    // ── Location ───────────────────────────────────────────────
    // These four remain plain denormalized STRING/double fields — the
    // "display snapshot" of whichever Address is currently linked via
    // the `address` relationship above. They are written ONLY by
    // ListingService (copied from Address at create/update time), never
    // edited directly by the frontend anymore. Kept as real columns
    // (rather than always joining to Address on every read) so every
    // existing consumer — ListingResponse, BookingResponse, the browse/
    // nearby-search native queries in ListingRepository — continues to
    // work unchanged against simple strings/doubles.
    @Column(nullable = false, length = 500)
    private String pickupLocation;

    // Exact GPS pin — INDEPENDENT of the Address relationship. Captured
    // via the host's browser Geolocation ("Use my current location") or
    // by dragging the map marker, and can point to a slightly different
    // spot than the selected address's registered location (e.g. the
    // actual gate to a building vs. the address on file).
    private Double latitude;
    private Double longitude;

    private String city;
    private String state;
    private String postalCode;

    // ── Settings ───────────────────────────────────────────────
    @Builder.Default
    private Boolean allowSelfPickup = true;

    @Builder.Default
    private Boolean requireVerification = false;

    @Builder.Default
    private Boolean enableDelivery = false;

    // ── Status ─────────────────────────────────────────────────
    @Builder.Default
    private Boolean isActive = true;

    @Builder.Default
    private Boolean isAvailable = true;

    // ── Timestamps ─────────────────────────────────────────────
    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}