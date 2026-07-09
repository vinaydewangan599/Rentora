package com.rentora.dto.response;

import com.rentora.model.User;
import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long          id;
    private String        fullName;
    private String        email;
    private String        phoneNumber;
    private String        profilePictureUrl;   // ← NEW: Cloudinary URL or null
    private String        role;
    private Boolean       enabled;
    private LocalDateTime createdAt;

    public static UserResponse from(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .profilePictureUrl(user.getProfilePictureUrl())  // ← NEW
                .role(user.getRole().getName())
                .enabled(user.getEnabled())
                .createdAt(user.getCreatedAt())
                .build();
    }
}