// src/components/location/LocationPickerMap.jsx
import { useRef, useMemo, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'

// Reuses the exact same CDN marker-icon fix already used in
// ListingDetailPage.jsx — Leaflet's default marker icon points at
// asset paths Webpack/Vite won't resolve, so we pull them from the
// unpkg CDN instead.
const markerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
})

// Fallback center when no coordinates are known yet — Bengaluru, since
// that's where this project's other location defaults/screenshots
// point. Only used before the host has detected/dropped a pin.
const DEFAULT_CENTER = [12.9716, 77.5946]

/**
 * Draggable-pin GPS coordinate picker used by both the "Add Listing"
 * wizard (Step3Location.jsx) and EditListingPage.jsx. Purely captures
 * exact latitude/longitude — the pickup ADDRESS itself now comes from
 * AddressPicker (a Saved Address), so this component no longer does
 * any reverse geocoding of its own; it just reports lat/lng back to
 * the caller via onPositionChange.
 *
 * Fixes the split/broken tile rendering seen when this map mounts
 * inside a multi-step wizard: Leaflet calculates its tile grid based
 * on the container's size AT INIT TIME, and if that container hasn't
 * finished its layout pass yet (common inside conditionally-rendered
 * wizard steps / CSS grid children), the map ends up with a stale,
 * wrong size — which is exactly the "map split into two disconnected
 * rectangles" bug. `whenReady` + a forced `invalidateSize()` (both
 * immediately and after a short delay to catch late layout shifts)
 * makes Leaflet re-measure its real container size and re-render
 * cleanly.
 */
export default function LocationPickerMap({
  latitude,
  longitude,
  onPositionChange,
  height = 260,
}) {
  const hasCoords = latitude != null && longitude != null
  const mapRef = useRef(null)
  const containerRef = useRef(null)

  // Fixed at mount — re-centering the MapContainer's `center` prop on
  // every coordinate change would fight the user while dragging.
  // Programmatic re-centering (e.g. after "Use current location" sets
  // coordinates for the first time) is handled by <Recenter> below
  // instead, via map.flyTo().
  const initialCenter = useMemo(
    () => (hasCoords ? [latitude, longitude] : DEFAULT_CENTER),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const handleMapReady = (map) => {
    mapRef.current = map
    // Fix for the broken/split-tile rendering bug — force Leaflet to
    // re-measure its container immediately, and again shortly after
    // (covers cases where a parent's CSS transition/step-change
    // finishes sizing the container slightly after mount).
    map.invalidateSize();
    setTimeout(() => map.invalidateSize(), 200);
  }

  // Also re-measure on window resize, and when this component's own
  // container size changes (e.g. switching wizard steps toggles
  // display:none -> block on an ancestor, which ResizeObserver catches
  // but a plain resize listener would miss).
  useEffect(() => {
    const handleResize = () => mapRef.current?.invalidateSize()
    window.addEventListener('resize', handleResize)

    let resizeObserver;
    if (containerRef.current && 'ResizeObserver' in window) {
      resizeObserver = new ResizeObserver(() => mapRef.current?.invalidateSize())
      resizeObserver.observe(containerRef.current)
    }

    return () => {
      window.removeEventListener('resize', handleResize)
      resizeObserver?.disconnect()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="w-full rounded-xl overflow-hidden border border-[#EAECF0] relative"
      style={{ height }}
    >
      <MapContainer
        center={initialCenter}
        zoom={hasCoords ? 15 : 12}
        className="w-full h-full"
        whenReady={(e) => handleMapReady(e.target)}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <DraggableMarker
          position={hasCoords ? [latitude, longitude] : initialCenter}
          onPositionChange={onPositionChange}
        />
        <Recenter latitude={latitude} longitude={longitude} />
      </MapContainer>

      {!hasCoords && (
        <div className="absolute bottom-2 left-2 right-2 bg-white/95 rounded-lg px-3 py-2 text-[11px] text-[#667085] text-center pointer-events-none shadow-sm">
          Showing an approximate area — use "Use my current location" or drag the pin to your
          exact pickup spot
        </div>
      )}
    </div>
  )
}

// Programmatically re-centers the map when latitude/longitude change
// from outside the map itself — specifically, when "Use my current
// location" resolves and hands back real coordinates for the first
// time. Dragging the marker also changes latitude/longitude, but that
// change originates FROM the map, so flying to itself is a harmless
// no-op in that case (the map is already centered near there).
function Recenter({ latitude, longitude }) {
  const map = useMap()
  const prevCoords = useRef(null)

  useEffect(() => {
    if (latitude == null || longitude == null) return
    const prev = prevCoords.current
    const isFirstRealCoordinate = prev == null
    prevCoords.current = [latitude, longitude]

    if (isFirstRealCoordinate) {
      map.flyTo([latitude, longitude], 15, { duration: 0.75 })
    }
  }, [latitude, longitude, map])

  return null
}

// Separate inner component because useMapEvents/marker drag handlers
// must live inside the MapContainer's React context.
function DraggableMarker({ position, onPositionChange }) {
  const markerRef = useRef(null)

  // Clicking anywhere on the map also moves the pin — matches the
  // Swiggy/Zomato "tap map to move pin" pattern, in addition to
  // dragging the marker itself.
  useMapEvents({
    click(e) {
      onPositionChange(e.latlng.lat, e.latlng.lng)
    },
  })

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current
        if (marker != null) {
          const { lat, lng } = marker.getLatLng()
          onPositionChange(lat, lng)
        }
      },
    }),
    [onPositionChange]
  )

  return (
    <Marker
      draggable
      eventHandlers={eventHandlers}
      position={position}
      icon={markerIcon}
      ref={markerRef}
    />
  )
}