package com.rentora.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class UpdateListingRequest {

    // ── Basic Info ─────────────────────────────────────────────

    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 255, message = "Title must be between 3 and 255 characters")
    private String title;

    @NotBlank(message = "Description is required")
    @Size(min = 10, max = 1000, message = "Description must be between 10 and 1000 characters")
    private String description;

    @NotNull(message = "Category is required")
    private Long categoryId;

    private String brand;
    private String model;

    // Values: LIKE_NEW | EXCELLENT | GOOD | FAIR | NEEDS_REPAIR
    @NotBlank(message = "Condition is required")
    private String condition;

    private String whatsIncluded;
    private String specifications;

    // New image URLs after edit (replaces old images entirely)
    private List<String> imageUrls;

    // Index in imageUrls to mark as primary
    private Integer primaryImageIndex;

    // ── Pricing ────────────────────────────────────────────────

    @NotNull(message = "Price per day is required")
    @DecimalMin(value = "1.0", message = "Price per day must be at least ₹1")
    private BigDecimal pricePerDay;

    @NotNull(message = "Security deposit is required")
    @DecimalMin(value = "0.0", message = "Security deposit cannot be negative")
    private BigDecimal securityDeposit;

    private BigDecimal cleaningFee;
    private BigDecimal extraDayPrice;

    // ── Availability ───────────────────────────────────────────

    @NotNull(message = "Minimum rental duration is required")
    @Min(value = 1, message = "Minimum rental duration must be at least 1 day")
    private Integer minRentalDuration;

    @NotNull(message = "Maximum rental duration is required")
    @Min(value = 1, message = "Maximum rental duration must be at least 1 day")
    private Integer maxRentalDuration;

    @NotNull(message = "Advance notice is required")
    @Min(value = 0, message = "Advance notice cannot be negative")
    private Integer advanceNotice;

    private Boolean instantBook;
    private List<LocalDate> unavailableDates;

    // ── Location ───────────────────────────────────────────────
    // See CreateListingRequest for rationale — free-text location entry
    // is replaced by selecting a Saved Address.
    @NotNull(message = "Please select a pickup address")
    private Long addressId;

    private Double latitude;
    private Double longitude;

    // ── Settings ───────────────────────────────────────────────

    private Boolean allowSelfPickup;
    private Boolean requireVerification;
    private Boolean enableDelivery;
}