package com.rentora.dto.response;

import com.rentora.model.Address;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AddressResponse {

    private Long    id;
    private String  addressLine1;
    private String  addressLine2;
    private String  city;
    private String  state;
    private String  pincode;
    private String  country;
    private Boolean isPermanent;
    private Boolean isDefault;
    private LocalDateTime createdAt;

    public static AddressResponse from(Address address) {
        return AddressResponse.builder()
                .id(address.getId())
                .addressLine1(address.getAddressLine1())
                .addressLine2(address.getAddressLine2())
                .city(address.getCity())
                .state(address.getState())
                .pincode(address.getPincode())
                .country(address.getCountry())
                .isPermanent(address.getIsPermanent())
                .isDefault(address.getIsDefault())
                .createdAt(address.getCreatedAt())
                .build();
    }
}