package com.rentora.repository;

import com.rentora.model.ListingImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ListingImageRepository extends JpaRepository<ListingImage, Long> {

    // Used by EditListingPage — fetch all images for a listing sorted by displayOrder
    List<ListingImage> findByListingIdOrderByDisplayOrderAsc(Long listingId);

    // Used by updateListing service — delete all old images before inserting new ones
    @Modifying
    @Query("DELETE FROM ListingImage img WHERE img.listing.id = :listingId")
    void deleteByListingId(@Param("listingId") Long listingId);
}