package com.rentora.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class InitiateEmailChangeRequest {

    // Re-auth step: proves the requester actually controls the currently
    // logged-in session before we let them redirect password-reset/notification
    // emails to a brand-new address.
    @NotBlank(message = "Current password is required")
    private String currentPassword;

    @NotBlank(message = "New email is required")
    @Email(message = "Enter a valid email address")
    private String newEmail;
}