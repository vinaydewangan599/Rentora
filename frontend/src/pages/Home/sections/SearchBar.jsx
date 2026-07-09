import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, ChevronDown, MapPin, Calendar } from "lucide-react";
import listingService from "../../../services/listingService";

const Field = ({ icon, label, width, children }) => (
  <div className={`flex items-center gap-2 px-4 h-[64px] border-b md:border-b-0 border-[#F2F4F7] min-w-0 ${width}`}>
    <div className="flex flex-col justify-center shrink-0">
      <div className="h-[19px]" />
      <div className="flex items-center h-[16px]">
        {icon}
      </div>
    </div>
    <div className="flex flex-col justify-center flex-1 min-w-0">
      <p className="text-[11px] font-semibold text-[#101828] leading-none mb-[5px]">{label}</p>
      {children}
    </div>
  </div>
);

export default function SearchBar() {
  const navigate = useNavigate();
  const [keyword,    setKeyword]    = useState("");
  const [category,   setCategory]   = useState("");
  const [location,   setLocation]   = useState("");
  const [moveIn,     setMoveIn]     = useState("");
  const [moveOut,    setMoveOut]    = useState("");
  const [categories, setCategories] = useState([]);

  // Real categories for the dropdown — replaces the old hardcoded
  // CATEGORIES import from data/categories.js
  useEffect(() => {
    let isMounted = true;
    listingService.getCategories()
      .then((data) => {
        if (isMounted) setCategories(data || []);
      })
      .catch((err) => {
        console.error("Failed to load categories for home search bar:", err);
      });
    return () => { isMounted = false; };
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (keyword)  params.set("q",        keyword);
    if (category) params.set("category", category);
    if (location) params.set("location", location);
    if (moveIn)   params.set("from",     moveIn);
    if (moveOut)  params.set("to",       moveOut);
    navigate(`/browse?${params.toString()}`);
  };

  const inputBase = "w-full text-sm text-[#667085] placeholder-[#98A2B3] bg-transparent outline-none leading-[1.2]";
  const divider   = "hidden md:block w-px self-stretch my-4 bg-[#EAECF0] shrink-0";

  return (
    <div className="bg-white rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.12)] border border-[#EAECF0] flex flex-col md:flex-row md:items-stretch overflow-hidden">

      {/* ── Keyword ───────────────────────────────────── */}
      <Field
        icon={<Search className="w-4 h-4 text-[#98A2B3]" />}
        label="What are you looking for?"
        width="md:flex-1"
      >
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search items, categories..."
          className={inputBase}
        />
      </Field>

      <div className={divider} />

      {/* ── Category ──────────────────────────────────── */}
      <Field
        icon={
          <svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-[#98A2B3]">
            <rect x="1" y="1" width="6" height="6" rx="1"/>
            <rect x="9" y="1" width="6" height="6" rx="1"/>
            <rect x="1" y="9" width="6" height="6" rx="1"/>
            <rect x="9" y="9" width="6" height="6" rx="1"/>
          </svg>
        }
        label="Category"
        width="md:flex-1"
      >
        <div className="flex items-center gap-1 min-w-0">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="flex-1 min-w-0 text-sm text-[#667085] bg-transparent outline-none appearance-none cursor-pointer leading-[1.2]"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[#98A2B3] shrink-0 pointer-events-none" />
        </div>
      </Field>

      <div className={divider} />

      {/* ── Location ──────────────────────────────────── */}
      <Field
        icon={<MapPin className="w-4 h-4 text-[#98A2B3]" />}
        label="Location"
        width="md:flex-1"
      >
        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Enter location"
          className={inputBase}
        />
      </Field>

      <div className={divider} />

      {/* ── Move-in ───────────────────────────────────── */}
      <Field
        icon={<Calendar className="w-4 h-4 text-[#98A2B3]" />}
        label="Move-in Date"
        width="md:flex-1"
      >
        <input
          type="date"
          value={moveIn}
          onChange={(e) => setMoveIn(e.target.value)}
          className={`${inputBase} [color-scheme:light]`}
        />
      </Field>

      <div className={divider} />

      {/* ── Move-out ──────────────────────────────────── */}
      <Field
        icon={<Calendar className="w-4 h-4 text-[#98A2B3]" />}
        label="Move-out Date"
        width="md:flex-1"
      >
        <input
          type="date"
          value={moveOut}
          onChange={(e) => setMoveOut(e.target.value)}
          className={`${inputBase} [color-scheme:light]`}
        />
      </Field>

      {/* ── Search button ─────────────────────────────── */}
      <div className="p-3 shrink-0 flex items-center">
        <button
          onClick={handleSearch}
          className="w-full md:w-auto flex items-center justify-center gap-2 h-[48px] px-6 bg-[#08B63E] hover:bg-[#069A34] active:bg-[#057A29] text-white text-sm font-bold rounded-xl transition-colors shadow-[0_4px_14px_rgba(8,182,62,0.35)]"
        >
          <Search className="w-4 h-4" />
          Search
        </button>
      </div>
    </div>
  );
}