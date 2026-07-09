// src/hooks/useLocationAutocomplete.js
import { useState, useEffect, useRef, useCallback } from 'react'
import { useSelector } from 'react-redux'
import geocodingService from '../services/geocodingService'

// Headless — takes the current query TEXT as input (owned by whichever
// page/component is rendering the input) and derives suggestions,
// loading state, and keyboard-navigation state from it. This is the
// single source of truth for autocomplete BEHAVIOR (debounce timing,
// minimum query length, proximity biasing, arrow-key/Enter/Escape
// handling) — every surface in the app (Navbar, Home/Browse search
// bars, host address autocomplete) uses this same hook via
// LocationAutocompleteInput, instead of each maintaining its own
// slightly-different copy of this logic.
export function useLocationAutocomplete(query) {
  const [suggestions, setSuggestions]           = useState([])
  const [searching, setSearching]               = useState(false)
  const [isOpen, setIsOpen]                     = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const debounceRef = useRef(null)

  // Bias results toward the renter's known location when available —
  // this is what makes "nearby first" actually work, matching
  // Swiggy/Zomato/Uber-style ranking. Falls back to no bias (plain
  // relevance ranking) when location isn't known yet, e.g. very first
  // app load before the permission modal resolves.
  const biasLat = useSelector((s) => s.location.latitude)
  const biasLng = useSelector((s) => s.location.longitude)

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)

    const trimmed = (query || '').trim()
    if (trimmed.length < 3) {
      setSuggestions([])
      setIsOpen(false)
      return
    }

    setSearching(true)
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await geocodingService.search(trimmed, biasLat, biasLng)
        setSuggestions(results || [])
        setIsOpen(true)
        setHighlightedIndex(-1)
      } catch (err) {
        console.error('Location autocomplete failed:', err)
        setSuggestions([])
      } finally {
        setSearching(false)
      }
    }, 400) // Nominatim's usage policy discourages per-keystroke requests

    return () => clearTimeout(debounceRef.current)
  }, [query, biasLat, biasLng])

  const close = useCallback(() => {
    setIsOpen(false)
    setHighlightedIndex(-1)
  }, [])

  // Returns true if the keypress was handled here (so the caller knows
  // NOT to also treat it as a generic "submit"/Enter action).
  const handleKeyDown = useCallback((e, onSelect) => {
    if (!isOpen || suggestions.length === 0) return false

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex((i) => (i + 1) % suggestions.length)
      return true
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex((i) => (i - 1 + suggestions.length) % suggestions.length)
      return true
    }
    if (e.key === 'Enter' && highlightedIndex >= 0) {
      e.preventDefault()
      onSelect(suggestions[highlightedIndex])
      close()
      return true
    }
    if (e.key === 'Escape') {
      close()
      return true
    }
    return false
  }, [isOpen, suggestions, highlightedIndex, close])

  return {
    suggestions,
    searching,
    isOpen,
    setIsOpen,
    highlightedIndex,
    setHighlightedIndex,
    handleKeyDown,
    close,
  }
}