import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { LayoutGrid, List } from "lucide-react";
import ListingCard from "../ui/ListingCard";
import Pagination  from "../ui/Pagination";
import listingService from "../../services/listingService";

const SORT_OPTIONS = [
  { value: "newest",     label: "Newest First"   },
  { value: "price_asc",  label: "Price: Low–High"},
  { value: "price_desc", label: "Price: High–Low"},
];

const PAGE_SIZE = 12;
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

export default function ListingGrid({ filters, sortBy, setSortBy, viewMode, setViewMode, page, setPage, categories = [] }) {
  const [listings,     setListings]     = useState([]);
  const [totalPages,   setTotalPages]   = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);

  // Renter's own saved/detected location (locationSlice) — used as the
  // DEFAULT "near me" location only, not as an override for an actual
  // search. See effectiveLat/effectiveLng below.
  const { latitude: defaultLat, longitude: defaultLng } = useSelector((state) => state.location);

  const hasCitySearch = !!filters.city?.trim();

  // Priority:
  //  1. filters.searchLat/Lng — an exact autocomplete selection (or the
  //     renter's own location, carried over untouched from SearchBar's
  //     prefill) tied to whatever is currently in the search box.
  //  2. The renter's saved location — ONLY when no city was searched at
  //     all, so this never silently overrides an actual city search
  //     (that was the Issue 3 bug: searching "Mumbai" while saved in
  //     Bangalore sent lat/lng=Bangalore and the radius filter excluded
  //     every Mumbai result).
  //  3. Neither present -> no radius filtering, plain browse.
  const effectiveLat = filters.searchLat ?? (hasCitySearch ? undefined : defaultLat);
  const effectiveLng = filters.searchLng ?? (hasCitySearch ? undefined : defaultLng);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    const selectedIds = filters.categories
      .map((slug) => categories.find((c) => c.slug === slug)?.id)
      .filter((id) => id != null);

    const isMultiCategory = selectedIds.length >= 2;

    const params = {
      sortBy,
      minPrice: filters.priceMin > 0 ? filters.priceMin : undefined,
      maxPrice: filters.priceMax < 50000 ? filters.priceMax : undefined,
      search: filters.search?.trim() ? filters.search.trim() : undefined,
      city:   filters.city?.trim()   ? filters.city.trim()   : undefined,
      lat: effectiveLat ?? undefined,
      lng: effectiveLng ?? undefined,
    };

    if (selectedIds.length === 1) {
      params.categoryId = selectedIds[0];
      params.page = page - 1;
      params.size = PAGE_SIZE;
    } else if (isMultiCategory) {
      params.page = 0;
      params.size = 100;
    } else {
      params.page = page - 1;
      params.size = PAGE_SIZE;
    }

    listingService.getAllListings(params)
      .then((data) => {
        if (!isMounted) return;

        if (isMultiCategory) {
          const filtered = (data.content || []).filter((l) =>
            selectedIds.includes(l.categoryId)
          );
          const start = (page - 1) * PAGE_SIZE;
          const pageSlice = filtered.slice(start, start + PAGE_SIZE);

          setListings(pageSlice);
          setTotalResults(filtered.length);
          setTotalPages(Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
        } else {
          setListings(data.content || []);
          setTotalResults(data.totalElements || 0);
          setTotalPages(Math.max(1, data.totalPages || 1));
        }
      })
      .catch((err) => {
        console.error("Failed to fetch listings:", err);
        if (isMounted) {
          setError("Couldn't load listings. Please try again.");
          setListings([]);
          setTotalResults(0);
          setTotalPages(1);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => { isMounted = false; };
  }, [
    filters.categories,
    filters.priceMin,
    filters.priceMax,
    filters.search,
    filters.city,
    filters.searchLat,
    filters.searchLng,
    sortBy,
    page,
    categories,
    defaultLat,
    defaultLng,
  ]);

  const start = totalResults === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const end   = Math.min(page * PAGE_SIZE, totalResults);

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-[20px] font-extrabold text-[#101828]">Browse Rentals</h2>
          <p className="text-[13px] text-[#667085] mt-0.5">
            {loading
              ? "Loading…"
              : `Showing ${start}–${end} of ${totalResults.toLocaleString()} results`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-[#667085] hidden sm:block">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
              className="text-[13px] font-semibold text-[#344054] border border-[#EAECF0] rounded-lg px-3 py-1.5 bg-white outline-none cursor-pointer hover:border-[#08B63E] transition-colors"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center border border-[#EAECF0] rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 transition-colors ${viewMode === "grid" ? "bg-[#08B63E] text-white" : "bg-white text-[#667085] hover:bg-[#F9FAFB]"}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 transition-colors ${viewMode === "list" ? "bg-[#08B63E] text-white" : "bg-white text-[#667085] hover:bg-[#F9FAFB]"}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-[#FEF3F2] border border-[#FDA29B] rounded-xl p-4 mb-5 text-[13px] text-[#B42318]">
          {error}
        </div>
      )}

      {loading && (
        <div className={viewMode === "grid"
          ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          : "flex flex-col gap-4"
        }>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-[#F2F4F7] rounded-2xl animate-pulse h-[260px]" />
          ))}
        </div>
      )}

      {!loading && !error && listings.length === 0 && (
        <div className="text-center py-16">
          <p className="text-[15px] font-semibold text-[#101828] mb-1">No listings found</p>
          <p className="text-[13px] text-[#667085]">
            {effectiveLat != null
              ? "No rentals nearby right now — try widening your search or changing your location."
              : "Try adjusting your filters or search criteria."}
          </p>
        </div>
      )}

      {!loading && !error && listings.length > 0 && (
        <div className={viewMode === "grid"
          ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          : "flex flex-col gap-4"
        }>
          {listings.map((listing) => (
            <ListingCard key={listing.id} {...toCardProps(listing)} viewMode={viewMode} />
          ))}
        </div>
      )}

      {!loading && !error && totalPages > 1 && (
        <div className="mt-8">
          <Pagination current={page} total={totalPages} onChange={setPage} />
        </div>
      )}
    </div>
  );
}