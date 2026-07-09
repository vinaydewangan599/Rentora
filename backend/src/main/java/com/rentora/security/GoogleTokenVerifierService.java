package com.rentora.security;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;
import com.google.api.client.http.javanet.NetHttpTransport;
import com.google.api.client.json.gson.GsonFactory;
import com.rentora.exception.BadRequestException;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.Collections;

/**
 * Verifies Google Sign-In ID tokens server-side.
 *
 * This does NOT just decode the JWT — GoogleIdTokenVerifier fetches
 * Google's public signing keys and cryptographically verifies the
 * token's signature, expiry, issuer, and audience (our Client ID).
 * This is Google's recommended approach for server-side verification,
 * as opposed to calling the tokeninfo debug endpoint over the network
 * on every request.
 */
@Slf4j
@Service
public class GoogleTokenVerifierService {

    @Value("${app.google.client-id}")
    private String googleClientId;

    private GoogleIdTokenVerifier verifier;

    @PostConstruct
    private void init() {
        verifier = new GoogleIdTokenVerifier.Builder(new NetHttpTransport(), GsonFactory.getDefaultInstance())
                .setAudience(Collections.singletonList(googleClientId))
                .build();
    }

    /**
     * Verifies the given ID token and extracts the user's Google profile info.
     * Throws BadRequestException if the token is missing, expired, tampered
     * with, or was issued for a different Google Client ID.
     */
    public GoogleUserInfo verify(String idTokenString) {
        try {
            GoogleIdToken idToken = verifier.verify(idTokenString);

            if (idToken == null) {
                throw new BadRequestException("Invalid or expired Google sign-in token");
            }

            GoogleIdToken.Payload payload = idToken.getPayload();

            Boolean emailVerified = payload.getEmailVerified();
            if (emailVerified == null || !emailVerified) {
                throw new BadRequestException("Google account email is not verified");
            }

            String googleId  = payload.getSubject();
            String email     = payload.getEmail();
            String name      = (String) payload.get("name");
            String pictureUrl = (String) payload.get("picture");

            return new GoogleUserInfo(googleId, email, name, pictureUrl);

        } catch (GeneralSecurityException | IOException e) {
            log.error("Failed to verify Google ID token", e);
            throw new BadRequestException("Failed to verify Google sign-in token");
        }
    }

    /**
     * Minimal profile info extracted from a verified Google ID token.
     */
    public record GoogleUserInfo(String googleId, String email, String name, String pictureUrl) {}
}