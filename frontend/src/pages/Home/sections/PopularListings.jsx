import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ListingCard from "../../../components/ui/ListingCard";
import listingService from "../../../services/listingService";

const DISPLAY_COUNT = 5;
const MOCK_UNIT = "day";

function toCardProps(listing) {
  return {
    id:       listing.id,
    title:    listing.title,
    location: listing.city
      ? `${listing.city}${listing.state ? ", " + listing.state : ""}`
      : (listing.pickupLocation || "Location unavailable"),
    price:    listing.pricePerDay,
    unit:     MOCK_UNIT,
    rating:   listing.reviewCount > 0 ? listing.averageRating : null,
    reviews:  listing.reviewCount || 0,
    image:    listing.primaryImageUrl || "/images/listings/placeholder.jpg",
    badge:    null,
    distanceKm: listing.distanceKm ?? null,
  };
}

export default function PopularListings() {
  const [listings, setListings] = useState([]);
  const [loading,  setLoading]  = useState(true);

  // Renter's known location (GPS-detected or manually chosen) — same
  // Redux slice ListingGrid reads for Browse page radius filtering.
  const { latitude, longitude, cityName } = useSelector((state) => state.location);
  const hasLocation = latitude != null && longitude != null;

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    // No "popular" sort exists on the backend (only newest / price_asc
    // / price_desc / nearest-when-lat-lng-present), so fetch a larger
    // batch and rank client-side.
    //
    // When the renter's location is known, lat/lng is sent so the
    // backend's mandatory radius filter (ListingService.browseNearby)
    // restricts this batch to nearby listings only — "popular" then
    // means "top-rated among what's actually near you", matching
    // Swiggy/Zomato-style home feeds, rather than top-rated anywhere
    // in the country. Falls back to the previous unfiltered behavior
    // when location isn't known yet (e.g. first load before the
    // permission modal resolves).
    const params = hasLocation
      ? { sortBy: "newest", page: 0, size: 20, lat: latitude, lng: longitude }
      : { sortBy: "newest", page: 0, size: 20 };

    listingService.getAllListings(params)
      .then((data) => {
        if (!isMounted) return;
        const ranked = [...(data.content || [])].sort((a, b) => {
          const ratingDiff = (b.averageRating || 0) - (a.averageRating || 0);
          if (ratingDiff !== 0) return ratingDiff;
          return (b.reviewCount || 0) - (a.reviewCount || 0);
        });
        setListings(ranked.slice(0, DISPLAY_COUNT));
      })
      .catch((err) => {
        console.error("Failed to load popular listings:", err);
        if (isMounted) setListings([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [hasLocation, latitude, longitude]);

  if (!loading && listings.length === 0) return null;

  return (
    <section className="py-12 bg-[#F9FAFB]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-[26px] font-extrabold text-[#101828] leading-tight">
              {hasLocation && cityName ? `Popular Near ${cityName}` : "Popular Listings"}
            </h2>
            <p className="text-sm text-[#667085] mt-1">
              {hasLocation
                ? "Top-rated items available for rent nearby"
                : "Top-rated items available for rent right now"}
            </p>
          </div>
          <Link
            to="/browse"
            className="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-[#08B63E] hover:text-[#069A34] transition-colors group"
          >
            View all listings
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
            {Array.from({ length: DISPLAY_COUNT }).map((_, i) => (
              <div key={i} className="bg-[#F2F4F7] rounded-2xl animate-pulse h-[260px]" />
            ))}
          </div>
        )}

        {!loading && listings.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
            {listings.map((listing) => (
              <ListingCard key={listing.id} {...toCardProps(listing)} />
            ))}
          </div>
        )}

        <div className="mt-6 sm:hidden text-center">
          <Link
            to="/browse"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#08B63E]"
          >
            View all listings <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </section>
  );
}