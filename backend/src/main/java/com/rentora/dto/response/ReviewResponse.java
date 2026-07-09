package com.rentora.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewResponse {

    private Long id;
    private Long bookingId;
    private Long listingId;

    private Long renterId;
    private String renterName;
    private String renterProfilePictureUrl;

    private Integer rating;
    private String comment;

    private LocalDateTime createdAt;
}