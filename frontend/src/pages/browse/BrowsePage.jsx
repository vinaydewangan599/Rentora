import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import SearchBar        from "../../components/search/SearchBar";
import FilterSidebar    from "../../components/browse/FilterSidebar";
import ListingGrid      from "../../components/browse/ListingGrid";
import listingService   from "../../services/listingService";

export default function BrowsePage() {
  const [searchParams] = useSearchParams();
  const initialCategorySlug = searchParams.get("category");
  const initialSearch = searchParams.get("search") || "";
  const initialCity   = searchParams.get("city") || "";
  const initialLat    = searchParams.get("lat") != null ? Number(searchParams.get("lat")) : null;
  const initialLng    = searchParams.get("lng") != null ? Number(searchParams.get("lng")) : null;

  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({
    categories: initialCategorySlug ? [initialCategorySlug] : [],
    priceMin:   0,
    priceMax:   50000,
    types:      ["all"],
    rating:     0,
    // ── Search bar filters ──────────────────────────────────
    search: initialSearch,
    city:   initialCity,
    // Exact coordinates of the SEARCHED location (from an autocomplete
    // selection, or carried over from the renter's saved location if
    // the search bar was left untouched) — distinct from the renter's
    // raw saved location in locationSlice. ListingGrid falls back to
    // the saved location only when no city was searched at all, so a
    // plain city-name search never gets silently radius-filtered
    // around somewhere the person didn't ask about.
    searchLat: initialLat,
    searchLng: initialLng,
  });
  const [sortBy,   setSortBy]   = useState("newest");
  const [viewMode, setViewMode] = useState("grid");
  const [page,     setPage]     = useState(1);

  useEffect(() => {
    listingService.getCategories()
      .then((data) => setCategories(data || []))
      .catch((err) => console.error("Failed to load categories:", err));
  }, []);

  // ── Keep filters.search / city / searchLat / searchLng in sync with the URL ──
  // The unified SearchBar navigates to `/browse?search=&city=&lat=&lng=` on
  // every search. Since BrowsePage doesn't remount for query-param-only
  // navigations, this effect re-syncs filters (and resets to page 1)
  // whenever the person searches again while already on this page.
  useEffect(() => {
    const search = searchParams.get("search") || "";
    const city   = searchParams.get("city") || "";
    const lat    = searchParams.get("lat") != null ? Number(searchParams.get("lat")) : null;
    const lng    = searchParams.get("lng") != null ? Number(searchParams.get("lng")) : null;
    setFilters((prev) => {
      if (prev.search === search && prev.city === city
          && prev.searchLat === lat && prev.searchLng === lng) return prev;
      return { ...prev, search, city, searchLat: lat, searchLng: lng };
    });
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const updateFilter = (key, val) => {
    setFilters((p) => ({ ...p, [key]: val }));
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB]">

      {/* ── Top search bar ─────────────────────────────────────────── */}
      <div className="border-b border-[#EAECF0] bg-white px-4 sm:px-6 lg:px-8 py-4">
        <div className="max-w-[1280px] mx-auto">
          <SearchBar
            initialKeyword={initialSearch}
            initialCity={initialCity}
            initialLat={initialLat}
            initialLng={initialLng}
          />
        </div>
      </div>

      {/* ── Body: sidebar + grid ───────────────────────────────────── */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-6">

          <aside className="hidden lg:block w-[260px] shrink-0">
            <FilterSidebar filters={filters} onChange={updateFilter} categories={categories} />
          </aside>

          <div className="flex-1 min-w-0">
            <ListingGrid
              filters={filters}
              sortBy={sortBy}
              setSortBy={setSortBy}
              viewMode={viewMode}
              setViewMode={setViewMode}
              page={page}
              setPage={setPage}
              categories={categories}
            />
          </div>

        </div>
      </div>
    </div>
  );
}