package com.rentora.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileRequest {

    @NotBlank(message = "Full name is required")
    @Size(max = 100, message = "Full name must not exceed 100 characters")
    private String fullName;

    // Optional — some users may not have a phone number yet
    @Pattern(regexp = "^$|^[0-9+\\-\\s]{7,20}$", message = "Enter a valid phone number")
    private String phoneNumber;

    // Optional — Cloudinary URL from useCloudinaryUpload; null/blank means "no change"
    @Size(max = 500, message = "Profile picture URL too long")
    private String profilePictureUrl;
}