package com.rentora.service;

import com.rentora.dto.request.*;
import com.rentora.dto.response.*;
import com.rentora.exception.BadRequestException;
import com.rentora.exception.ResourceNotFoundException;
import com.rentora.model.*;
import com.rentora.repository.*;
import com.rentora.security.GoogleTokenVerifierService;
import com.rentora.security.JwtTokenProvider;
import com.rentora.security.UserDetailsServiceImpl;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository             userRepository;
    private final RoleRepository             roleRepository;
    private final RefreshTokenRepository     refreshTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;

    private final PasswordEncoder            passwordEncoder;
    private final AuthenticationManager     authenticationManager;
    private final JwtTokenProvider          jwtTokenProvider;
    private final UserDetailsServiceImpl    userDetailsService;
    private final EmailService              emailService;
    private final GoogleTokenVerifierService googleTokenVerifierService;

    @Value("${app.jwt.refresh-token-expiration-ms}")
    private long refreshTokenExpirationMs;

    @Value("${app.password-reset-token-expiry-minutes}")
    private int passwordResetTokenExpiryMinutes;

    // ═══════════════════════════════════════════════════════════════════════
    //  REGISTER
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        // 1. Validate passwords match
        if (!req.getPassword().equals(req.getConfirmPassword())) {
            throw new BadRequestException("Passwords do not match");
        }

        // 2. Check for duplicate email
        if (userRepository.existsByEmail(req.getEmail().toLowerCase())) {
            throw new BadRequestException("An account with this email already exists");
        }

        // 3. Check for duplicate phone (optional field)
        if (req.getPhoneNumber() != null && !req.getPhoneNumber().isBlank()
                && userRepository.existsByPhoneNumber(req.getPhoneNumber())) {
            throw new BadRequestException("An account with this phone number already exists");
        }

        // 4. Resolve role (default = USER)
        Role userRole = roleRepository.findByName(Role.RoleName.USER.name())
                .orElseThrow(() -> new IllegalStateException("USER role not found"));

        // 5. Persist user
        User user = User.builder()
                .fullName(req.getFullName().trim())
                .email(req.getEmail().toLowerCase().trim())
                .phoneNumber(req.getPhoneNumber())
                .password(passwordEncoder.encode(req.getPassword()))
                .authProvider(AuthProvider.LOCAL)
                .role(userRole)
                .enabled(true)
                .build();

        userRepository.save(user);
        log.info("New user registered: {}", user.getEmail());

        // 6. Issue tokens
        return issueTokens(user);
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  LOGIN
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public AuthResponse login(LoginRequest req) {
        // Resolve user by email OR phone
        User user = resolveUserByEmailOrPhone(req.getEmailOrPhone());

        // Delegate credential check to Spring Security (throws BadCredentialsException on failure)
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(user.getEmail(), req.getPassword())
        );

        // Revoke old refresh tokens for this user (single-session per user)
        refreshTokenRepository.revokeAllUserTokens(user);

        return issueTokens(user);
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  GOOGLE SIGN-IN / SIGN-UP
    // ═══════════════════════════════════════════════════════════════════════

    /**
     * Handles both first-time Google sign-up AND subsequent Google login
     * through the same endpoint — this mirrors how Google/most consumer
     * apps behave ("Continue with Google" always does the right thing).
     *
     * Three cases:
     *  1. No user with this email exists      -> create a new GOOGLE-provider account
     *  2. User exists, googleId not linked yet -> link this Google account to it
     *     (covers: user originally registered with email/password, now uses
     *     "Continue with Google" with the same email)
     *  3. User exists and already linked       -> just log them in
     *
     * Note: no password check happens here — trust is established entirely
     * by Google's cryptographic signature on the ID token, verified in
     * GoogleTokenVerifierService.
     */
    @Transactional
    public AuthResponse googleAuth(GoogleAuthRequest req) {
        GoogleTokenVerifierService.GoogleUserInfo googleUser =
                googleTokenVerifierService.verify(req.getIdToken());

        String email = googleUser.email().toLowerCase().trim();

        User user = userRepository.findByEmail(email).orElse(null);

        if (user == null) {
            // Case 1: brand new user signing up via Google
            Role userRole = roleRepository.findByName(Role.RoleName.USER.name())
                    .orElseThrow(() -> new IllegalStateException("USER role not found"));

            user = User.builder()
                    .fullName(googleUser.name() != null && !googleUser.name().isBlank()
                            ? googleUser.name() : email)
                    .email(email)
                    // ✅ FIXED: Spring Security's User(username, password, authorities)
                    // constructor — used internally by UserDetailsServiceImpl when
                    // issuing the JWT right after this — throws
                    // "Cannot pass null or empty values to constructor" if password
                    // is null. A random bcrypt-encoded placeholder satisfies that
                    // requirement while remaining just as unusable for real login
                    // as null would have been (nobody knows the random value, and
                    // Google-only accounts never go through the password login path).
                    .password(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .googleId(googleUser.googleId())
                    .authProvider(AuthProvider.GOOGLE)
                    .profilePictureUrl(googleUser.pictureUrl())
                    .role(userRole)
                    .enabled(true)
                    .build();

            userRepository.save(user);
            log.info("New user registered via Google: {}", user.getEmail());

        } else if (user.getGoogleId() == null) {
            // Case 2: existing local account, first time using Google — link it
            user.setGoogleId(googleUser.googleId());
            userRepository.save(user);
            log.info("Linked Google account to existing user: {}", user.getEmail());
        }
        // Case 3: user already has this googleId linked — nothing to update

        refreshTokenRepository.revokeAllUserTokens(user);
        return issueTokens(user);
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  REFRESH TOKEN
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest req) {
        RefreshToken stored = refreshTokenRepository.findByToken(req.getRefreshToken())
                .orElseThrow(() -> new BadRequestException("Invalid refresh token"));

        if (stored.getRevoked()) {
            throw new BadRequestException("Refresh token has been revoked");
        }

        if (stored.isExpired()) {
            stored.setRevoked(true);
            refreshTokenRepository.save(stored);
            throw new BadRequestException("Refresh token has expired. Please login again.");
        }

        // Rotate: revoke old token, issue new pair
        stored.setRevoked(true);
        refreshTokenRepository.save(stored);

        return issueTokens(stored.getUser());
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  LOGOUT
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public void logout(String refreshTokenValue) {
        refreshTokenRepository.findByToken(refreshTokenValue)
                .ifPresent(token -> {
                    token.setRevoked(true);
                    refreshTokenRepository.save(token);
                });
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  FORGOT PASSWORD
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public void forgotPassword(ForgotPasswordRequest req) {
        // Always return success to prevent user enumeration
        userRepository.findByEmail(req.getEmail().toLowerCase()).ifPresent(user -> {
            // Delete any existing (unused) tokens
            passwordResetTokenRepository.deleteAllByUser(user);

            String token = UUID.randomUUID().toString();
            PasswordResetToken prt = PasswordResetToken.builder()
                    .token(token)
                    .user(user)
                    .expiryDate(LocalDateTime.now().plusMinutes(passwordResetTokenExpiryMinutes))
                    .used(false)
                    .build();

            passwordResetTokenRepository.save(prt);
            emailService.sendPasswordResetEmail(user.getEmail(), user.getFullName(), token);
            log.info("Password reset token issued for {}", user.getEmail());
        });
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  RESET PASSWORD
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        if (!req.getNewPassword().equals(req.getConfirmPassword())) {
            throw new BadRequestException("Passwords do not match");
        }

        PasswordResetToken prt = passwordResetTokenRepository.findByToken(req.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token"));

        if (prt.getUsed()) {
            throw new BadRequestException("This reset link has already been used");
        }

        if (prt.isExpired()) {
            throw new BadRequestException("Password reset token has expired. Please request a new one.");
        }

        User user = prt.getUser();
        user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);

        // Mark token as used & revoke all refresh tokens
        prt.setUsed(true);
        passwordResetTokenRepository.save(prt);
        refreshTokenRepository.revokeAllUserTokens(user);

        log.info("Password successfully reset for {}", user.getEmail());
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  GET CURRENT USER
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return UserResponse.from(user);
    }

    // ═══════════════════════════════════════════════════════════════════════
    //  HELPERS
    // ═══════════════════════════════════════════════════════════════════════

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
                .expiryDate(LocalDateTime.now()
                        .plusSeconds(refreshTokenExpirationMs / 1000))
                .revoked(false)
                .build();
        refreshTokenRepository.save(rt);
        return tokenValue;
    }

    private User resolveUserByEmailOrPhone(String emailOrPhone) {
        // Looks like an email address
        if (emailOrPhone.contains("@")) {
            return userRepository.findByEmail(emailOrPhone.toLowerCase().trim())
                    .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
        }
        // Otherwise treat as phone number
        return userRepository.findByPhoneNumber(emailOrPhone.trim())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));
    }
}