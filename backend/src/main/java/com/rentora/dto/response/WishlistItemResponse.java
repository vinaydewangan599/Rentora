package com.rentora.dto.response;

import com.rentora.model.Listing;
import com.rentora.model.ListingImage;
import com.rentora.model.WishlistItem;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class WishlistItemResponse {

    private Long id;              // wishlist_items.id — React key + remove target
    private Long listingId;

    private String title;
    private String categoryName;
    private BigDecimal pricePerDay;
    private String city;
    private String state;
    private String pickupLocation;
    private String primaryImageUrl;

    // Frontend renders three card states off these two booleans:
    //   isListingActive=false                          -> host deleted it
    //   isListingActive=true, isListingAvailable=false  -> host paused it
    //   isListingActive=true, isListingAvailable=true   -> normal, clickable
    private Boolean isListingActive;
    private Boolean isListingAvailable;

    private Double  averageRating;
    private Integer reviewCount;

    private LocalDateTime addedAt;

    public static WishlistItemResponse from(WishlistItem item, Double averageRating, int reviewCount) {
        Listing l = item.getListing();

        WishlistItemResponse r = new WishlistItemResponse();
        r.setId(item.getId());
        r.setListingId(l.getId());
        r.setTitle(l.getTitle());
        r.setCategoryName(l.getCategory() != null ? l.getCategory().getName() : null);
        r.setPricePerDay(l.getPricePerDay());
        r.setCity(l.getCity());
        r.setState(l.getState());
        r.setPickupLocation(l.getPickupLocation());
        r.setIsListingActive(l.getIsActive());
        r.setIsListingAvailable(l.getIsAvailable());
        r.setAverageRating(averageRating);
        r.setReviewCount(reviewCount);
        r.setAddedAt(item.getCreatedAt());

        if (l.getImages() != null && !l.getImages().isEmpty()) {
            l.getImages().stream()
                    .filter(ListingImage::getIsPrimary)
                    .findFirst()
                    .ifPresentOrElse(
                            img -> r.setPrimaryImageUrl(img.getImageUrl()),
                            () -> r.setPrimaryImageUrl(l.getImages().get(0).getImageUrl())
                    );
        }

        return r;
    }
}