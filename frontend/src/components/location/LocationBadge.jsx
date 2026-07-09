// src/components/location/LocationBadge.jsx
import { useState } from 'react'
import { useSelector } from 'react-redux'
import { MapPin, ChevronDown } from 'lucide-react'
import LocationSearchModal from './LocationSearchModal'

export default function LocationBadge() {
  const { cityName } = useSelector((state) => state.location)
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setModalOpen(true)}
        className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-[#F9FAFB] border border-transparent hover:border-[#EAECF0] transition-colors max-w-[160px]"
        title={cityName ? `Change location (currently ${cityName})` : 'Set your location'}
      >
        <MapPin className="w-3.5 h-3.5 text-[#08B63E] shrink-0" />
        <span className="text-[13px] font-semibold text-[#344054] truncate">
          {cityName || 'Set Location'}
        </span>
        <ChevronDown className="w-3 h-3 text-[#98A2B3] shrink-0" />
      </button>

      {modalOpen && <LocationSearchModal onClose={() => setModalOpen(false)} />}
    </>
  )
}