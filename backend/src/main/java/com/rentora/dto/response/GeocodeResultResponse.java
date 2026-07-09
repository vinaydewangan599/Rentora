package com.rentora.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GeocodeResultResponse {

    private Double latitude;
    private Double longitude;
    private String displayName;
    private String city;
    private String state;

    // NEW — postal/PIN code, extracted from Nominatim's address.postcode.
    // Nullable: Nominatim doesn't always return one (e.g. very rural areas),
    // and older cached rows won't have it either.
    private String postalCode;
}