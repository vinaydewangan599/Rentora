package com.rentora.service;

import com.rentora.dto.request.BecomeHostRequest;
import com.rentora.dto.response.AuthResponse;
import com.rentora.dto.response.UserResponse;
import com.rentora.exception.BadRequestException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.model.*;
import com.rentora.repository.*;
import com.rentora.security.JwtTokenProvider;
import com.rentora.security.UserDetailsServiceImpl;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class HostService {

    private final UserRepository         userRepository;
    private final RoleRepository         roleRepository;
    private final AddressRepository      addressRepository;
    private final HostProfileRepository  hostProfileRepository;
    private final RefreshTokenRepository refreshTokenRepository;

    private final JwtTokenProvider       jwtTokenProvider;
    private final UserDetailsServiceImpl userDetailsService;

    // ═══════════════════════════════════════════════════════════
    //  BECOME HOST
    // ═══════════════════════════════════════════════════════════

    @Transactional
    public AuthResponse becomeHost(String email, BecomeHostRequest req) {

        // 1. Load user
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // 2. Already a HOST?
        if ("HOST".equals(user.getRole().getName())) {
            throw new BadRequestException("You are already a registered host");
        }

        // 3. Validate business fields if hostType = business
        if ("business".equalsIgnoreCase(req.getHostType())) {
            if (req.getBusinessName() == null || req.getBusinessName().isBlank()) {
                throw new BadRequestException("Business name is required for business hosts");
            }
            if (req.getBusinessDescription() == null || req.getBusinessDescription().isBlank()) {
                throw new BadRequestException("Business description is required for business hosts");
            }
        }

        // 4. Save profile picture URL to users table
        // ─────────────────────────────────────────────────────
        // Profile picture belongs to the USER, not the host profile.
        // This way USER, HOST, and ADMIN all share the same field.
        // Profile Settings page will also update this same field.
        if (req.getProfilePictureUrl() != null && !req.getProfilePictureUrl().isBlank()) {
            user.setProfilePictureUrl(req.getProfilePictureUrl());
            log.info("Profile picture URL saved for user {}", email);
        }

        // 5. Save Address
        Address address = Address.builder()
                .user(user)
                .addressLine1(req.getAddressLine1())
                .addressLine2(req.getAddressLine2())
                .city(req.getCity())
                .state(req.getState())
                .pincode(req.getPincode())
                .country(req.getCountry())
                .isPermanent(req.getIsPermanent())
                .isDefault(true)
                .build();

        address = addressRepository.save(address);
        log.info("Address saved for user {}: {}", email, address.getId());

        // 6. Save HostProfile
        HostProfile.HostType hostType = "business".equalsIgnoreCase(req.getHostType())
                ? HostProfile.HostType.BUSINESS
                : HostProfile.HostType.INDIVIDUAL;

        HostProfile hostProfile = HostProfile.builder()
                .user(user)
                .hostType(hostType)
                .hostBio(req.getHostBio())
                .businessName(req.getBusinessName())
                .businessDescription(req.getBusinessDescription())
                // Shop front photo stays in host_profiles (business specific)
                .shopFrontPhotoUrl(req.getShopFrontPhotoUrl())
                .address(address)
                .isVerified(false)
                .build();

        hostProfileRepository.save(hostProfile);
        log.info("HostProfile saved for user {}", email);

        // 7. Upgrade role USER → HOST
        Role hostRole = roleRepository.findByName(Role.RoleName.HOST.name())
                .orElseThrow(() -> new IllegalStateException("HOST role not found in database"));

        user.setRole(hostRole);
        userRepository.save(user);
        log.info("User {} upgraded to HOST", email);

        // 8. Revoke all existing refresh tokens
        refreshTokenRepository.revokeAllUserTokens(user);

        // 9. Issue fresh tokens with updated role (role=HOST in JWT)
        return issueTokens(user);
    }

    // ═══════════════════════════════════════════════════════════
    //  HELPERS
    // ═══════════════════════════════════════════════════════════

    private AuthResponse issueTokens(User user) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String accessToken  = jwtTokenProvider.generateAccessToken(userDetails);
        String refreshToken = createRefreshToken(user);
        long expiresIn = jwtTokenProvider.getAccessTokenExpirationMs() / 1000;
        return AuthResponse.of(accessToken, refreshToken, expiresIn, UserResponse.from(user));
    }

    private String createRefreshToken(User user) {
        String tokenValue = UUID.randomUUID().toString();
        RefreshToken rt = RefreshToken.builder()
                .token(tokenValue)
                .user(user)
                .expiryDate(LocalDateTime.now().plusDays(7))
                .revoked(false)
                .build();
        refreshTokenRepository.save(rt);
        return tokenValue;
    }
}