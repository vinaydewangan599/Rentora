import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, ChevronDown, Calendar, Users, Search } from "lucide-react";
import listingService from "../../services/listingService";

const Field = ({ icon, label, width, children }) => (
  <div className={`flex items-center gap-2 px-4 h-[60px] border-r border-[#EAECF0] last:border-r-0 min-w-0 ${width}`}>
    <div className="flex flex-col justify-center shrink-0">
      <div className="h-[17px]" />
      <div className="flex items-center h-[16px]">{icon}</div>
    </div>
    <div className="flex flex-col justify-center flex-1 min-w-0">
      <p className="text-[11px] font-semibold text-[#101828] leading-none mb-[5px]">{label}</p>
      {children}
    </div>
  </div>
);

export default function BrowseSearchBar() {
  const navigate = useNavigate();
  const [location,   setLocation]   = useState("");
  const [category,   setCategory]   = useState("");
  const [checkIn,    setCheckIn]    = useState("");
  const [checkOut,   setCheckOut]   = useState("");
  const [guests,     setGuests]     = useState("");
  const [categories, setCategories] = useState([]);

  // Fetch real categories for the dropdown — replaces the old
  // hardcoded CATEGORIES import from data/categories.js
  useEffect(() => {
    let isMounted = true;
    listingService.getCategories()
      .then((data) => {
        if (isMounted) setCategories(data || []);
      })
      .catch((err) => {
        console.error("Failed to load categories for search bar:", err);
      });
    return () => { isMounted = false; };
  }, []);

  const inputCls = "w-full text-sm text-[#667085] placeholder-[#98A2B3] bg-transparent outline-none leading-[1.2]";

  const handleSearch = () => {
    const p = new URLSearchParams();
    if (location) p.set("location", location);
    if (category) p.set("category", category);
    if (checkIn)  p.set("from",     checkIn);
    if (checkOut) p.set("to",       checkOut);
    if (guests)   p.set("guests",   guests);
    navigate(`/browse?${p.toString()}`);
  };

  return (
    <div className="bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.08)] border border-[#EAECF0] flex flex-col md:flex-row md:items-stretch overflow-hidden">

      <Field icon={<MapPin className="w-4 h-4 text-[#98A2B3]" />} label="Location" width="md:flex-1">
        <input type="text" value={location} onChange={(e) => setLocation(e.target.value)}
          placeholder="Enter location" className={inputCls} />
      </Field>

      <Field
        icon={<svg viewBox="0 0 16 16" fill="currentColor" className="w-4 h-4 text-[#98A2B3]"><rect x="1" y="1" width="6" height="6" rx="1"/><rect x="9" y="1" width="6" height="6" rx="1"/><rect x="1" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/></svg>}
        label="Category" width="md:flex-1"
      >
        <div className="flex items-center gap-1">
          <select value={category} onChange={(e) => setCategory(e.target.value)}
            className="flex-1 text-sm text-[#667085] bg-transparent outline-none appearance-none cursor-pointer leading-[1.2]">
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[#98A2B3] shrink-0 pointer-events-none" />
        </div>
      </Field>

      <Field icon={<Calendar className="w-4 h-4 text-[#98A2B3]" />} label="Check-in" width="md:flex-1">
        <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)}
          className={`${inputCls} [color-scheme:light]`} />
      </Field>

      <Field icon={<Calendar className="w-4 h-4 text-[#98A2B3]" />} label="Check-out" width="md:flex-1">
        <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)}
          className={`${inputCls} [color-scheme:light]`} />
      </Field>

      <Field icon={<Users className="w-4 h-4 text-[#98A2B3]" />} label="Guests" width="md:w-[160px] md:shrink-0">
        <div className="flex items-center gap-1">
          <input type="text" value={guests} onChange={(e) => setGuests(e.target.value)}
            placeholder="Add guests" className={inputCls} />
          <ChevronDown className="w-3.5 h-3.5 text-[#98A2B3] shrink-0 pointer-events-none" />
        </div>
      </Field>

      <div className="p-3 shrink-0 flex items-center">
        <button onClick={handleSearch}
          className="flex items-center justify-center gap-2 h-[46px] px-6 bg-[#08B63E] hover:bg-[#069A34] text-white text-sm font-bold rounded-xl transition-colors shadow-[0_4px_14px_rgba(8,182,62,0.30)]">
          <Search className="w-4 h-4" />
          Search
        </button>
      </div>
    </div>
  );
}