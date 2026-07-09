package com.rentora.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class CreateListingRequest {

    // ── Step 1: Basic Info ─────────────────────────────────────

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

    // matches frontend field name 'specifications'
    private String specifications;

    // Cloudinary URLs already uploaded by frontend before form submit
    private List<String> imageUrls;

    // Index in imageUrls that should be marked isPrimary = true
    // Defaults to 0 (first image) if not provided
    private Integer primaryImageIndex;

    // ── Step 2: Pricing ────────────────────────────────────────

    @NotNull(message = "Price per day is required")
    @DecimalMin(value = "1.0", message = "Price per day must be at least ₹1")
    private BigDecimal pricePerDay;

    @NotNull(message = "Security deposit is required")
    @DecimalMin(value = "0.0", message = "Security deposit cannot be negative")
    private BigDecimal securityDeposit;

    // Optional — defaults to 0 in service if null
    private BigDecimal cleaningFee;

    // Optional — defaults to 0 in service if null
    private BigDecimal extraDayPrice;

    // ── Step 2: Availability ───────────────────────────────────

    // matches frontend field name 'minRentalDuration'
    @NotNull(message = "Minimum rental duration is required")
    @Min(value = 1, message = "Minimum rental duration must be at least 1 day")
    private Integer minRentalDuration;

    // matches frontend field name 'maxRentalDuration'
    @NotNull(message = "Maximum rental duration is required")
    @Min(value = 1, message = "Maximum rental duration must be at least 1 day")
    private Integer maxRentalDuration;

    // matches frontend field name 'advanceNotice'
    @NotNull(message = "Advance notice is required")
    @Min(value = 0, message = "Advance notice cannot be negative")
    private Integer advanceNotice;

    private Boolean instantBook;

    // Optional list of dates when item is not available
    private List<LocalDate> unavailableDates;

    // ── Step 3: Location ───────────────────────────────────────
    // Free-text pickupLocation/city/state/postalCode entry has been
    // REMOVED — the host now selects one of their Saved Addresses
    // (reusing the existing Address module) instead of typing/
    // autocompleting a general area. ListingService looks this up
    // (ownership-checked against the host) and copies its fields into
    // the listing's denormalized display columns.
    @NotNull(message = "Please select a pickup address")
    private Long addressId;

    // Exact GPS pin — independent of the selected address. Populated by
    // the host's "Use my current location" button and/or by dragging
    // the map marker. Optional at the DTO level (a host could in theory
    // skip pinning), but Step3Location's frontend UX nudges strongly
    // toward always capturing this.
    private Double latitude;
    private Double longitude;

    // ── Step 3: Settings ───────────────────────────────────────

    private Boolean instantBookStep3;   // same toggle shown again on step 3
    private Boolean allowSelfPickup;
    private Boolean requireVerification;
    private Boolean enableDelivery;
}