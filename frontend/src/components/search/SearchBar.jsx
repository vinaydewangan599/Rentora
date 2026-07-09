// src/components/search/SearchBar.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Search, MapPin } from 'lucide-react'
import LocationAutocompleteInput from '../location/LocationAutocompleteInput'

/**
 * The one search component used on both HomePage and BrowsePage.
 *
 * Location + coordinates are now tracked together as `selectedGeo`,
 * not just as text. Previously only the display text survived
 * selection, so ListingGrid fell back to the RENTER'S SAVED location
 * for radius filtering regardless of what was actually searched —
 * e.g. searching "Mumbai" while your saved location is Bangalore sent
 * city=Mumbai but lat/lng=Bangalore, and the backend's mandatory
 * radius filter silently excluded every Mumbai result. Now:
 *
 *   - Picking a suggestion -> selectedGeo = that place's exact coords
 *   - Typing free text with no selection -> selectedGeo = null, so a
 *     plain city-name search is sent WITHOUT a lat/lng radius filter
 *     (backend does a simple city/pickupLocation text match instead)
 *   - Untouched / prefilled from the renter's saved location -> that
 *     location's own coords ride along, so hitting Search with no
 *     changes still gives correct "near me" behavior
 *
 * selectedGeo travels to BrowsePage via ?lat=&lng= URL params, read
 * back into filters.searchLat/searchLng — see BrowsePage.jsx and
 * ListingGrid.jsx.
 */
export default function SearchBar({ initialKeyword = '', initialCity = '', initialLat = null, initialLng = null }) {
  const navigate = useNavigate()
  const savedCityName = useSelector((state) => state.location.cityName)
  const savedLat       = useSelector((state) => state.location.latitude)
  const savedLng       = useSelector((state) => state.location.longitude)

  const [keyword, setKeyword] = useState(initialKeyword)
  const [city, setCity]       = useState(initialCity || savedCityName || '')

  const [selectedGeo, setSelectedGeo] = useState(() => {
    if (initialLat != null && initialLng != null) return { lat: initialLat, lng: initialLng }
    if (!initialCity && savedLat != null && savedLng != null) return { lat: savedLat, lng: savedLng }
    return null
  })

  // If the renter's saved location resolves AFTER mount and the field
  // is still untouched/empty, fill in both the text AND its coords —
  // not just the text, or a same-tab search right after location
  // detection would lose "near me" behavior.
  useEffect(() => {
    if (!initialCity && !city && savedCityName) {
      setCity(savedCityName)
      if (savedLat != null && savedLng != null) {
        setSelectedGeo({ lat: savedLat, lng: savedLng })
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedCityName])

  // Typing invalidates any previously-selected precise location — the
  // text no longer necessarily matches those coordinates.
  const handleCityChange = (text) => {
    setCity(text)
    setSelectedGeo(null)
  }

  const handleCitySelect = (result) => {
    setCity(result.city || result.displayName)
    setSelectedGeo(
      result.latitude != null && result.longitude != null
        ? { lat: result.latitude, lng: result.longitude }
        : null
    )
  }

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (keyword.trim()) params.set('search', keyword.trim())
    if (city.trim())    params.set('city', city.trim())
    if (selectedGeo) {
      params.set('lat', selectedGeo.lat)
      params.set('lng', selectedGeo.lng)
    }
    navigate(`/browse?${params.toString()}`)
  }

  const handleKeywordKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch()
  }

  return (
    // NOTE: overflow-hidden removed. Every child here is opaque white
    // and sized within these rounded corners, so nothing visually
    // bled past them — but it was also clipping the location
    // dropdown, which is exactly what was reported broken on both
    // Home and Browse (suggestions fetched, but invisible).
    <div className="bg-white rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.12)] border border-[#EAECF0] flex flex-col sm:flex-row sm:items-stretch">

      {/* Keyword */}
      <div className="flex items-center gap-2.5 px-4 h-[64px] border-b sm:border-b-0 sm:border-r border-[#F2F4F7] flex-1 min-w-0 rounded-t-2xl sm:rounded-l-2xl sm:rounded-tr-none">
        <Search className="w-4 h-4 text-[#98A2B3] shrink-0" />
        <div className="flex flex-col justify-center flex-1 min-w-0">
          <p className="text-[11px] font-semibold text-[#101828] leading-none mb-[5px]">
            What are you looking for?
          </p>
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={handleKeywordKeyDown}
            placeholder="Search items, e.g. camera, bike, sofa"
            className="w-full text-sm text-[#667085] placeholder-[#98A2B3] bg-transparent outline-none leading-[1.2]"
          />
        </div>
      </div>

      {/* Location — locality/area/colony/road/landmark/village/city/district/state/PIN, same as Navbar */}
      <div className="flex items-center gap-2.5 px-4 h-[64px] flex-1 min-w-0">
        <MapPin className="w-4 h-4 text-[#98A2B3] shrink-0" />
        <div className="flex flex-col justify-center flex-1 min-w-0">
          <p className="text-[11px] font-semibold text-[#101828] leading-none mb-[5px]">Location</p>
          <LocationAutocompleteInput
            value={city}
            onChange={handleCityChange}
            onSelect={handleCitySelect}
            onEnter={handleSearch}
            placeholder="Enter city, area, locality, or landmark"
            showIcon={false}
            showSpinner={false}
            inputClassName="w-full text-sm text-[#667085] placeholder-[#98A2B3] bg-transparent outline-none leading-[1.2]"
            wrapperClassName="w-full"
          />
        </div>
      </div>

      {/* Search button */}
      <div className="p-3 shrink-0 flex items-center rounded-b-2xl sm:rounded-r-2xl sm:rounded-bl-none">
        <button
          onClick={handleSearch}
          className="w-full sm:w-auto flex items-center justify-center gap-2 h-[48px] px-6 bg-[#08B63E] hover:bg-[#069A34] active:bg-[#057A29] text-white text-sm font-bold rounded-xl transition-colors shadow-[0_4px_14px_rgba(8,182,62,0.35)]"
        >
          <Search className="w-4 h-4" />
          Search
        </button>
      </div>
    </div>
  )
}