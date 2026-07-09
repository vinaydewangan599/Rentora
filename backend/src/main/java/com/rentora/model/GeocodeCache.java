package com.rentora.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Caches a geocoding lookup result so repeated searches for the same
 * text (e.g. "Bangalore") or the same rounded GPS coordinate never
 * re-hit Nominatim. Nominatim's usage policy explicitly requires
 * caching results rather than re-querying the same location — this
 * table is that cache, not just a performance nicety.
 */
@Entity
@Table(
        name = "geocode_cache",
        uniqueConstraints = @UniqueConstraint(columnNames = {"query_key", "query_type"})
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GeocodeCache {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Normalized lookup key — for FORWARD: the lowercased/trimmed query
    // text ("bangalore"). For REVERSE: rounded "lat,lng" to ~1km
    // precision (e.g. "12.972,77.594") so nearby GPS pings within the
    // same city block share one cache row instead of each being a
    // unique miss.
    @Column(name = "query_key", nullable = false, length = 255)
    private String queryKey;

    @Column(name = "query_type", nullable = false, length = 20)
    private String queryType; // "FORWARD" | "REVERSE"

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(name = "display_name", length = 500)
    private String displayName;

    @Column(length = 150)
    private String city;

    @Column(length = 150)
    private String state;

    // Postal / PIN code — see Listing.postalCode and
    // GeocodeResultResponse.postalCode for why this is captured
    // end-to-end now instead of being discarded after Nominatim
    // returns it. Nullable: Nominatim doesn't always return one, and
    // rows cached before this column existed simply won't have it.
    @Column(name = "postal_code", length = 20)
    private String postalCode;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt;

    public boolean isExpired() {
        return LocalDateTime.now().isAfter(expiresAt);
    }
}