package com.rentora.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

/**
 * Payload sent from the frontend after Google Identity Services
 * returns a signed ID token (JWT) for the user who just signed in
 * with the "Continue with Google" button.
 */
@Data
public class GoogleAuthRequest {

    @NotBlank(message = "Google ID token is required")
    private String idToken;
}