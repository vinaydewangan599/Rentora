package com.rentora.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class BecomeHostRequest {

    // ── Basic Info ────────────────────────────────────────────

    @NotBlank(message = "Full name is required")
    @Size(max = 100, message = "Full name must not exceed 100 characters")
    private String fullName;

    @NotBlank(message = "Host bio is required")
    @Size(min = 10, max = 500, message = "Host bio must be between 10 and 500 characters")
    private String hostBio;

    @NotBlank(message = "Host type is required")
    @Pattern(regexp = "^(individual|business)$",
            message = "Host type must be 'individual' or 'business'")
    private String hostType;

    // ── Photo URLs (Cloudinary URLs sent from frontend) ───────

    // Profile picture URL — saved to users.profile_picture_url
    // Optional: user may skip uploading a profile picture
    @Size(max = 500, message = "Profile picture URL too long")
    private String profilePictureUrl;

    // Shop front photo URL — saved to host_profiles.shop_front_photo_url
    // Only required when hostType = business
    @Size(max = 500, message = "Shop front photo URL too long")
    private String shopFrontPhotoUrl;

    // ── Business fields (required only when hostType = business) ──

    @Size(max = 150, message = "Business name must not exceed 150 characters")
    private String businessName;

    @Size(max = 200, message = "Business description must not exceed 200 characters")
    private String businessDescription;

    // ── Address ───────────────────────────────────────────────

    @NotBlank(message = "Address line 1 is required")
    @Size(max = 255, message = "Address line 1 must not exceed 255 characters")
    private String addressLine1;

    @Size(max = 255, message = "Address line 2 must not exceed 255 characters")
    private String addressLine2;

    @NotBlank(message = "City is required")
    @Size(max = 100, message = "City must not exceed 100 characters")
    private String city;

    @NotBlank(message = "State is required")
    @Size(max = 100, message = "State must not exceed 100 characters")
    private String state;

    @NotBlank(message = "Pincode is required")
    @Size(max = 20, message = "Pincode must not exceed 20 characters")
    private String pincode;

    @NotBlank(message = "Country is required")
    @Size(max = 100, message = "Country must not exceed 100 characters")
    private String country;

    @NotNull(message = "isPermanent flag is required")
    private Boolean isPermanent;
}