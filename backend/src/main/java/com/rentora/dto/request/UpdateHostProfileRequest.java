package com.rentora.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateHostProfileRequest {

    // Editable — a host may switch between individual and business.
    // Business-field cross-validation (name/description required when
    // switching TO business) is enforced in the service layer, same
    // pattern as BecomeHostRequest at registration time.
    @NotBlank(message = "Host type is required")
    @Pattern(regexp = "^(individual|business)$",
            message = "Host type must be 'individual' or 'business'")
    private String hostType;

    @NotBlank(message = "Host bio is required")
    @Size(min = 10, max = 500, message = "Host bio must be between 10 and 500 characters")
    private String hostBio;

    // ── Business-only fields (required only when hostType = business) ──
    @Size(max = 150, message = "Business name must not exceed 150 characters")
    private String businessName;

    @Size(max = 200, message = "Business description must not exceed 200 characters")
    private String businessDescription;

    // Optional — Cloudinary URL; only meaningful when hostType = business
    @Size(max = 500, message = "Shop front photo URL too long")
    private String shopFrontPhotoUrl;
}