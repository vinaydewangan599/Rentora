// src/components/location/LocationSearchModal.jsx
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { MapPin, X, Loader2, LocateFixed } from 'lucide-react'
import { toast } from 'react-toastify'
import LocationAutocompleteInput from './LocationAutocompleteInput'
import { setManualLocation, detectLocation } from '../../store/slices/locationSlice'

export default function LocationSearchModal({ onClose }) {
  const dispatch = useDispatch()
  const isDetecting = useSelector((state) => state.location.isDetecting)
  const [query, setQuery] = useState('')

  const handleSelect = (result) => {
    dispatch(setManualLocation(result))
    toast.success(`Location set to ${result.city || result.displayName}`)
    onClose()
  }

  const handleUseCurrentLocation = async () => {
    try {
      await dispatch(detectLocation()).unwrap()
      toast.success('Location detected')
      onClose()
    } catch (err) {
      toast.error(typeof err === 'string' ? err : 'Could not detect your location')
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center pt-24 px-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      {/*
        NOTE: no overflow-hidden here anymore. It was clipping the
        autocomplete suggestion dropdown below, which renders as an
        absolutely-positioned child of LocationAutocompleteInput
        further down inside this same box — suggestions were being
        fetched correctly but were invisible, cropped off at this
        boundary. Card background is flat white with no child that
        visually bleeds past the rounded corners, so dropping this is
        purely a fix, not a visual regression.
      */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[480px]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EAECF0] rounded-t-2xl">
          <h2 className="text-base font-bold text-[#101828]">Set your location</h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-[#F9FAFB] flex items-center justify-center">
            <X className="w-4 h-4 text-[#667085]" />
          </button>
        </div>
        <div className="p-5">
          <button
            onClick={handleUseCurrentLocation}
            disabled={isDetecting}
            className="w-full flex items-center gap-2.5 h-11 px-4 rounded-xl border border-[#08B63E] text-[#08B63E] text-sm font-semibold hover:bg-[#F2FAF5] transition-colors disabled:opacity-60 mb-4"
          >
            {isDetecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
            Use my current location
          </button>
          <LocationAutocompleteInput
            value={query}
            onChange={setQuery}
            onSelect={handleSelect}
            placeholder="Search for your city, area, or landmark — locality, colony, road, landmark, PIN code"
            autoFocus
            inputClassName="w-full h-11 pl-10 pr-3.5 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all"
          />
        </div>
      </div>
    </div>
  )
}