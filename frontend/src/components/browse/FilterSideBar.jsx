import { useState } from "react";
import { RefreshCw, ChevronDown, ChevronUp } from "lucide-react";

const TYPES   = ["All Types", "Hourly", "Daily", "Weekly", "Monthly"];
const RATINGS = [5, 4, 3, 2, 1];

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#F2F4F7] pb-4 mb-4">
      <button onClick={() => setOpen((p) => !p)}
        className="flex items-center justify-between w-full mb-3 group">
        <span className="text-[13px] font-bold text-[#101828]">{title}</span>
        {open
          ? <ChevronUp   className="w-4 h-4 text-[#667085]" />
          : <ChevronDown className="w-4 h-4 text-[#667085]" />}
      </button>
      {open && children}
    </div>
  );
}

/**
 * filters: {categories: [], priceMin: 0, priceMax: 50000, types: ["all"], rating: 0}
 * onChange: (key, value) => void
 * categories: real category list from backend, [{id, name, slug, icon}], passed
 *   down from BrowsePage (fetched once there, not re-fetched here)
 *
 * NOTE — Type & Rating filters are intentionally UI-only (no-op).
 * Listing/ListingResponse has no rental-type or rating field on the backend,
 * so these sections keep working as local state for a polished UI, but
 * ListingGrid never sends filters.types or filters.rating to the API.
 * Wire these up for real once the backend supports them (Phase 3+).
 */
export default function FilterSidebar({ filters, onChange, categories = [] }) {
  const [localMin, setLocalMin] = useState(filters.priceMin);
  const [localMax, setLocalMax] = useState(filters.priceMax);

  const toggleCategory = (slug) => {
    const cur = filters.categories;
    const next = cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug];
    onChange("categories", next);
  };

  const toggleType = (t) => {
    const key = t.toLowerCase().replace(" ", "");
    const cur = filters.types;
    if (key === "all") { onChange("types", ["all"]); return; }
    const without = cur.filter((x) => x !== "all");
    const next = without.includes(key) ? without.filter((x) => x !== key) : [...without, key];
    onChange("types", next.length ? next : ["all"]);
  };

  const handleReset = () => {
    onChange("categories", []);
    onChange("priceMin",   0);
    onChange("priceMax",   50000);
    onChange("types",      ["all"]);
    onChange("rating",     0);
    setLocalMin(0);
    setLocalMax(50000);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#EAECF0] p-5 sticky top-[80px]">

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-[15px] font-extrabold text-[#101828]">Filters</h3>
        <button onClick={handleReset}
          className="flex items-center gap-1.5 text-xs font-semibold text-[#08B63E] hover:text-[#069A34] transition-colors">
          Reset <RefreshCw className="w-3 h-3" />
        </button>
      </div>

      {/* Category — real data, multi-select checkboxes.
          NOTE: backend GET /listings only accepts a single categoryId.
          ListingGrid handles multi-select by fetching broadly and
          filtering client-side when 2+ categories are checked. */}
      <Section title="Category">
        <div className="flex flex-col gap-2">
          {categories.map((cat) => (
            <label key={cat.slug} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={filters.categories.includes(cat.slug)}
                onChange={() => toggleCategory(cat.slug)}
                className="w-4 h-4 rounded border-[#D0D5DD] text-[#08B63E] accent-[#08B63E] cursor-pointer"
              />
              <span className="text-[13px] text-[#344054] group-hover:text-[#08B63E] transition-colors">
                {cat.name}
              </span>
            </label>
          ))}
          {categories.length === 0 && (
            <p className="text-[12px] text-[#98A2B3]">Loading categories…</p>
          )}
        </div>
      </Section>

      {/* Price Range */}
      <Section title="Price Range">
        <div className="flex flex-col gap-3">
          <input
            type="range" min={0} max={50000} step={500}
            value={localMax}
            onChange={(e) => {
              setLocalMax(+e.target.value);
              onChange("priceMax", +e.target.value);
            }}
            className="w-full accent-[#08B63E] h-1.5 cursor-pointer"
          />
          <div className="flex gap-2">
            <div className="flex-1 border border-[#EAECF0] rounded-lg px-3 py-2">
              <p className="text-[10px] text-[#98A2B3] mb-0.5">Min</p>
              <input
                type="number" value={localMin} min={0} max={localMax}
                onChange={(e) => { setLocalMin(+e.target.value); onChange("priceMin", +e.target.value); }}
                className="w-full text-[13px] font-semibold text-[#101828] bg-transparent outline-none"
              />
            </div>
            <div className="flex-1 border border-[#EAECF0] rounded-lg px-3 py-2">
              <p className="text-[10px] text-[#98A2B3] mb-0.5">Max</p>
              <input
                type="number" value={localMax} min={localMin} max={50000}
                onChange={(e) => { setLocalMax(+e.target.value); onChange("priceMax", +e.target.value); }}
                className="w-full text-[13px] font-semibold text-[#101828] bg-transparent outline-none"
              />
            </div>
          </div>
        </div>
      </Section>

      {/* Type — UI-only, no backend field exists yet. Does not affect API calls. */}
      <Section title="Type">
        <div className="flex flex-col gap-2">
          {TYPES.map((t) => {
            const key = t.toLowerCase().replace(" ", "");
            const checked = key === "all"
              ? filters.types.includes("all")
              : filters.types.includes(key);
            return (
              <label key={t} className="flex items-center gap-2.5 cursor-pointer group">
                <input
                  type="checkbox" checked={checked}
                  onChange={() => toggleType(t)}
                  className="w-4 h-4 rounded border-[#D0D5DD] accent-[#08B63E] cursor-pointer"
                />
                <span className="text-[13px] text-[#344054] group-hover:text-[#08B63E] transition-colors">{t}</span>
              </label>
            );
          })}
        </div>
      </Section>

      {/* Rating — UI-only, no backend field exists yet. Does not affect API calls. */}
      <Section title="Rating">
        <div className="flex flex-col gap-2">
          {RATINGS.map((r) => (
            <label key={r} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="radio" name="rating"
                checked={filters.rating === r}
                onChange={() => onChange("rating", r)}
                className="w-4 h-4 accent-[#08B63E] cursor-pointer"
              />
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <svg key={i} className={`w-3.5 h-3.5 ${i < r ? "text-[#F79009]" : "text-[#EAECF0]"}`}
                    fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                  </svg>
                ))}
                <span className="text-[12px] text-[#667085] ml-0.5">& Up</span>
              </div>
            </label>
          ))}
        </div>
      </Section>

      {/* More Filters */}
      <Section title="More Filters" defaultOpen={false}>
        {["Availability", "Features", "Owner Type"].map((f) => (
          <button key={f}
            className="flex items-center justify-between w-full py-2 text-[13px] text-[#344054] hover:text-[#08B63E] transition-colors">
            {f}
            <ChevronDown className="w-3.5 h-3.5 text-[#98A2B3]" />
          </button>
        ))}
      </Section>
    </div>
  );
}