package com.rentora.service;

import com.rentora.dto.request.*;
import com.rentora.dto.response.AuthResponse;
import com.rentora.dto.response.HostProfileResponse;
import com.rentora.dto.response.UserResponse;
import com.rentora.exception.BadRequestException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.model.EmailVerificationToken;
import com.rentora.model.HostProfile;
import com.rentora.model.RefreshToken;
import com.rentora.model.User;
import com.rentora.repository.EmailVerificationTokenRepository;
import com.rentora.repository.HostProfileRepository;
import com.rentora.repository.RefreshTokenRepository;
import com.rentora.repository.UserRepository;
import com.rentora.security.JwtTokenProvider;
import com.rentora.security.UserDetailsServiceImpl;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserRepository                  userRepository;
    private final HostProfileRepository            hostProfileRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final RefreshTokenRepository           refreshTokenRepository;

    private final PasswordEncoder         passwordEncoder;
    private final EmailService            emailService;
    private final JwtTokenProvider        jwtTokenProvider;
    private final UserDetailsServiceImpl  userDetailsService;

    @Value("${app.email-change-otp-expiry-minutes}")
    private int otpExpiryMinutes;

    @Value("${app.jwt.refresh-token-expiration-ms}")
    private long refreshTokenExpirationMs;

    private static final SecureRandom RANDOM = new SecureRandom();

    // ═══════════════════════════════════════════════════════════════════════
    //  UPDATE PROFILE (name, phone, profile picture)
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public UserResponse updateProfile(String email, UpdateProfileRequest req) {
        User user = loadUser(email);

        // Phone uniqueness check — only relevant if it's actually changing
        String newPhone = req.getPhoneNumber();
        boolean phoneChanged = newPhone != null && !newPhone.isBlank()
                && !newPhone.equals(user.getPhoneNumber());

        if (phoneChanged && userRepository.existsByPhoneNumber(newPhone)) {
            throw new BadRequestException("This phone number is already linked to another account");
        }

        user.setFullName(req.getFullName().trim());
        user.setPhoneNumber(newPhone == null || newPhone.isBlank() ? null : newPhone.trim());

        if (req.getProfilePictureUrl() != null && !req.getProfilePictureUrl().isBlank()) {
            user.setProfilePictureUrl(req.getProfilePictureUrl());
        }

        userRepository.save(user);
        log.info("Profile updated for user {}", email);
        return UserResponse.from(user);
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  CHANGE PASSWORD
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public void changePassword(String email, ChangePasswordRequest req) {
        User user = loadUser(email);

        if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        if (!req.getNewPassword().equals(req.getConfirmNewPassword())) {
            throw new BadRequestException("New passwords do not match");
        }

        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);
        log.info("Password changed for user {}", email);

        // Note: unlike AuthService.resetPassword() (which runs from an
        // unauthenticated "forgot password" flow and revokes every session
        // as a precaution), this flow runs from an already-authenticated
        // session — the caller just proved they know the current password —
        // so we deliberately do NOT revoke refresh tokens here. Forcing a
        // re-login on every device would be a needless disruption.
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  EMAIL CHANGE — STEP 1: initiate (send OTP to the NEW email)
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public void initiateEmailChange(String email, InitiateEmailChangeRequest req) {
        User user = loadUser(email);

        if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        String newEmail = req.getNewEmail().toLowerCase().trim();

        if (newEmail.equals(user.getEmail())) {
            throw new BadRequestException("This is already your current email address");
        }

        if (userRepository.existsByEmail(newEmail)) {
            throw new BadRequestException("An account with this email already exists");
        }

        // Invalidate any earlier pending change request before issuing a new one
        emailVerificationTokenRepository.deleteAllByUser(user);

        String otp = generateOtp();

        EmailVerificationToken evt = EmailVerificationToken.builder()
                .user(user)
                .newEmail(newEmail)
                .otpCode(otp)
                .expiryDate(LocalDateTime.now().plusMinutes(otpExpiryMinutes))
                .used(false)
                .build();

        emailVerificationTokenRepository.save(evt);
        emailService.sendEmailChangeOtp(newEmail, user.getFullName(), otp, otpExpiryMinutes);
        log.info("Email-change OTP issued for user {} -> {}", email, newEmail);
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  EMAIL CHANGE — STEP 2: verify OTP and apply the change
    // ═══════════════════════════════════════════════════════════════════════
    // Returns a fresh AuthResponse (new JWT). This is required, not optional:
    // the JWT subject is the user's email, and JwtAuthFilter re-resolves the
    // user by that subject on every request. If we didn't reissue tokens here,
    // the very next request after this one would 401 — DB now has a new email,
    // but the client's existing access token still carries the old one.

    @Transactional
    public AuthResponse verifyEmailChange(String email, VerifyEmailChangeRequest req) {
        User user = loadUser(email);

        EmailVerificationToken evt = emailVerificationTokenRepository
                .findFirstByUserAndUsedFalseOrderByCreatedAtDesc(user)
                .orElseThrow(() -> new BadRequestException(
                        "No pending email change request found. Please start again."));

        if (evt.isExpired()) {
            throw new BadRequestException("This code has expired. Please request a new one.");
        }

        if (!evt.getOtpCode().equals(req.getOtpCode().trim())) {
            throw new BadRequestException("Incorrect verification code");
        }

        // Re-check uniqueness in case the new email was taken by someone
        // else in the window between initiate and verify.
        if (userRepository.existsByEmail(evt.getNewEmail())) {
            throw new BadRequestException("An account with this email already exists");
        }

        String oldEmail = user.getEmail();
        user.setEmail(evt.getNewEmail());
        userRepository.save(user);

        evt.setUsed(true);
        emailVerificationTokenRepository.save(evt);

        // Rotate refresh tokens + issue a fresh JWT under the new email
        refreshTokenRepository.revokeAllUserTokens(user);
        AuthResponse auth = issueTokens(user);

        // Security notice to the OLD address — purely informational, fired
        // after the change is already committed; never blocks or reverses it.
        emailService.sendEmailChangedNotice(oldEmail, user.getFullName(), user.getEmail());

        log.info("Email changed (was {}): now {}", oldEmail, user.getEmail());
        return auth;
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  HOST PROFILE — get + update
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional(readOnly = true)
    public HostProfileResponse getHostProfile(String email) {
        User user = loadUser(email);
        HostProfile hp = hostProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Host profile not found"));
        return HostProfileResponse.from(hp);
    }

    @Transactional
    public HostProfileResponse updateHostProfile(String email, UpdateHostProfileRequest req) {
        User user = loadUser(email);
        HostProfile hp = hostProfileRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Host profile not found"));

        boolean switchingToBusiness = "business".equalsIgnoreCase(req.getHostType());

        if (switchingToBusiness) {
            if (req.getBusinessName() == null || req.getBusinessName().isBlank()) {
                throw new BadRequestException("Business name is required for business hosts");
            }
            if (req.getBusinessDescription() == null || req.getBusinessDescription().isBlank()) {
                throw new BadRequestException("Business description is required for business hosts");
            }
            hp.setBusinessName(req.getBusinessName().trim());
            hp.setBusinessDescription(req.getBusinessDescription().trim());
            if (req.getShopFrontPhotoUrl() != null && !req.getShopFrontPhotoUrl().isBlank()) {
                hp.setShopFrontPhotoUrl(req.getShopFrontPhotoUrl());
            }
        } else {
            // Switching to (or staying) individual — clear business-only
            // fields rather than leaving stale data attached to the profile.
            hp.setBusinessName(null);
            hp.setBusinessDescription(null);
            hp.setShopFrontPhotoUrl(null);
        }

        hp.setHostType(switchingToBusiness ? HostProfile.HostType.BUSINESS : HostProfile.HostType.INDIVIDUAL);
        hp.setHostBio(req.getHostBio().trim());

        hostProfileRepository.save(hp);
        log.info("Host profile updated for user {}", email);
        return HostProfileResponse.from(hp);
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  HELPERS
    // ═══════════════════════════════════════════════════════════════════════

    private User loadUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private String generateOtp() {
        int otp = 100000 + RANDOM.nextInt(900000); // always 6 digits: 100000–999999
        return String.valueOf(otp);
    }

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
                .expiryDate(LocalDateTime.now().plusSeconds(refreshTokenExpirationMs / 1000))
                .revoked(false)
                .build();
        refreshTokenRepository.save(rt);
        return tokenValue;
    }
}