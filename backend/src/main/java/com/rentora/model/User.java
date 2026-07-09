package com.rentora.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false, length = 100)
    private String fullName;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(name = "phone_number", length = 20)
    private String phoneNumber;

    // ✅ CHANGED: no longer nullable = false — Google-only accounts
    // (authProvider = GOOGLE) never set a local password.
    @Column
    private String password;

    // Profile picture URL — stored in Cloudinary, OR the Google
    // avatar URL for accounts created via Google Sign-In.
    // Available for ALL users: USER, HOST, ADMIN
    @Column(name = "profile_picture_url", length = 500)
    private String profilePictureUrl;

    // ✅ NEW: Google's stable per-account subject identifier ("sub" claim).
    // Null for local-only accounts. Unique when present.
    @Column(name = "google_id", unique = true, length = 255)
    private String googleId;

    // ✅ NEW: how this account was created / how it can sign in.
    // A local account can later have a Google account linked to it
    // (googleId gets set) without changing authProvider away from LOCAL —
    // this field just tracks the account's original signup method.
    // ✅ FIXED: @JdbcTypeCode(SqlTypes.VARCHAR) forces Hibernate to validate
    // this column as VARCHAR. Without it, Hibernate 6 + MySQLDialect
    // expects a native MySQL ENUM('local','google') column type for any
    // Java enum field, which doesn't match the portable VARCHAR(20) column
    // the Flyway migration created — causing a SchemaManagementException
    // on startup ("wrong column type encountered ... expecting enum").
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "auth_provider", nullable = false, length = 20)
    @Builder.Default
    private AuthProvider authProvider = AuthProvider.LOCAL;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    @Column(nullable = false)
    @Builder.Default
    private Boolean enabled = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}