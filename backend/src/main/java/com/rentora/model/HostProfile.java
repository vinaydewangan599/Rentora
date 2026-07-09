package com.rentora.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "host_profiles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class HostProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ── One-to-one with User ──────────────────────────────────
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    // ── Host type: INDIVIDUAL or BUSINESS ────────────────────
    @Enumerated(EnumType.STRING)
    @Column(name = "host_type", nullable = false, columnDefinition = "VARCHAR(20)")
    private HostType hostType;

    // ── Common fields ─────────────────────────────────────────
    @Column(name = "host_bio", nullable = false, columnDefinition = "TEXT")
    private String hostBio;

    // ── Business-only fields (null for INDIVIDUAL) ────────────
    // profile_picture_url is now in users table — NOT here
    @Column(name = "business_name", length = 150)
    private String businessName;

    @Column(name = "business_description", columnDefinition = "TEXT")
    private String businessDescription;

    // Shop front photo — only for BUSINESS hosts
    @Column(name = "shop_front_photo_url", length = 500)
    private String shopFrontPhotoUrl;

    // ── Address link ──────────────────────────────────────────
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "address_id")
    private Address address;

    // ── Verification ──────────────────────────────────────────
    @Column(name = "is_verified", nullable = false)
    @Builder.Default
    private Boolean isVerified = false;

    @CreationTimestamp
    @Column(name = "registered_at", updatable = false)
    private LocalDateTime registeredAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // ── Enum ──────────────────────────────────────────────────
    public enum HostType {
        INDIVIDUAL, BUSINESS
    }
}