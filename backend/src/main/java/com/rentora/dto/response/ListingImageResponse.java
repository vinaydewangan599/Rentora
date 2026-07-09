package com.rentora.dto.response;

import com.rentora.model.ListingImage;
import lombok.Data;

@Data
public class ListingImageResponse {

    private Long    id;
    private String  imageUrl;
    private Boolean isPrimary;
    private Integer displayOrder;

    public static ListingImageResponse from(ListingImage img) {
        ListingImageResponse r = new ListingImageResponse();
        r.setId(img.getId());
        r.setImageUrl(img.getImageUrl());
        r.setIsPrimary(img.getIsPrimary());
        r.setDisplayOrder(img.getDisplayOrder());
        return r;
    }
}