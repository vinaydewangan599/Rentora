// src/components/location/LocationAutocompleteInput.jsx
import { useRef, useEffect } from 'react'
import { MapPin, Loader2, Search } from 'lucide-react'
import { useLocationAutocomplete } from '../../hooks/useLocationAutocomplete'

/**
 * The ONE location autocomplete input used across the entire app —
 * Navbar location selector (LocationSearchModal), Home/Browse search
 * bars (SearchBar), and host address autocomplete (Step3Location,
 * EditListingPage). All behavior (debounce, proximity bias, keyboard
 * navigation, suggestion ranking) lives in useLocationAutocomplete;
 * this component is purely the input + dropdown UI wrapper around it.
 *
 * Fully controlled — the parent owns the text value, exactly like a
 * plain <input>. This keeps it a drop-in replacement wherever a plain
 * text input used to sit, whether that's `city` state in SearchBar or
 * `formData.pickupLocation` in Step3Location.
 *
 * Visual chrome (borders, height, padding) is left to the caller via
 * inputClassName/wrapperClassName, since the four surfaces this is
 * used in have very different surrounding layouts (a modal, a search
 * pill, a form card) — only the SUGGESTION DROPDOWN and BEHAVIOR are
 * identical everywhere, which is what "one reusable system" actually
 * means here rather than forcing identical visuals onto different UIs.
 */
export default function LocationAutocompleteInput({
  value,
  onChange,                 // (text) => void — every keystroke
  onSelect,                 // (result) => void — suggestion chosen
  onEnter,                  // () => void — optional; fires on Enter when NO suggestion is highlighted (e.g. "trigger search")
  placeholder = 'Search for a city, area, or landmark',
  showIcon = true,
  showSpinner = true,
  inputClassName = '',
  wrapperClassName = '',
  autoFocus = false,
  disabled = false,
}) {
  const wrapperRef = useRef(null)
  const {
    suggestions, searching, isOpen, setIsOpen,
    highlightedIndex, setHighlightedIndex, handleKeyDown, close,
  } = useLocationAutocomplete(value)

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) close()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [close])

  const selectSuggestion = (result) => {
    onSelect(result)
    close()
  }

  const handleInputKeyDown = (e) => {
    const consumed = handleKeyDown(e, selectSuggestion)
    if (!consumed && e.key === 'Enter' && onEnter) {
      onEnter()
    }
  }

  return (
    <div className={`relative ${wrapperClassName}`} ref={wrapperRef}>
      {showIcon && (
        <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#98A2B3] pointer-events-none z-10" />
      )}

      <input
        type="text"
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleInputKeyDown}
        onFocus={() => { if (suggestions.length > 0) setIsOpen(true) }}
        placeholder={placeholder}
        className={inputClassName}
      />

      {showSpinner && searching && (
        <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#98A2B3] animate-spin" />
      )}

      {/* Suggestions dropdown — identical everywhere this component is used */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-30 top-full left-0 right-0 mt-1.5 bg-white border border-[#EAECF0] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.1)] max-h-[280px] overflow-y-auto">
          {suggestions.map((result, i) => (
            <button
              key={i}
              type="button"
              onClick={() => selectSuggestion(result)}
              onMouseEnter={() => setHighlightedIndex(i)}
              className={`w-full flex items-start gap-2.5 px-3.5 py-2.5 text-left transition-colors ${
                i === highlightedIndex ? 'bg-[#F2FAF5]' : 'hover:bg-[#F9FAFB]'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-[#98A2B3] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#101828] truncate">
                  {result.city || result.displayName}
                </p>
                <p className="text-xs text-[#667085] truncate">{result.displayName}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Empty state — no matches for a real query */}
      {isOpen && !searching && value.trim().length >= 3 && suggestions.length === 0 && (
        <div className="absolute z-30 top-full left-0 right-0 mt-1.5 bg-white border border-[#EAECF0] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.1)] px-3.5 py-3">
          <p className="text-xs text-[#667085]">No matches found. Try a different search.</p>
        </div>
      )}
    </div>
  )
}