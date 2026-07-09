package com.rentora.model;

/**
 * Distinguishes accounts created with a local email/password
 * from accounts created (or linked) via Google Sign-In.
 */
public enum AuthProvider {
    LOCAL,
    GOOGLE
}