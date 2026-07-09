package com.rentora.dto.response;

import com.rentora.model.HostProfile;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HostProfileResponse {

    private Long   id;
    private String hostType;
    private String hostBio;
    private String businessName;
    private String businessDescription;
    private String profilePictureUrl;   // comes from user, not hostProfile
    private String shopFrontPhotoUrl;
    private Boolean isVerified;
    private LocalDateTime registeredAt;

    public static HostProfileResponse from(HostProfile hp) {
        return HostProfileResponse.builder()
                .id(hp.getId())
                .hostType(hp.getHostType().name())
                .hostBio(hp.getHostBio())
                .businessName(hp.getBusinessName())
                .businessDescription(hp.getBusinessDescription())
                .profilePictureUrl(
                        hp.getUser() != null
                                ? hp.getUser().getProfilePictureUrl()
                                : null
                )                        // ← pulled from User, not HostProfile
                .shopFrontPhotoUrl(hp.getShopFrontPhotoUrl())
                .isVerified(hp.getIsVerified())
                .registeredAt(hp.getRegisteredAt())
                .build();
    }
}