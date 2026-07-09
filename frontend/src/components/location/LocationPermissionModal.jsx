// src/components/location/LocationPermissionModal.jsx
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { MapPin, LocateFixed, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'
import { detectLocation, dismissPrompt } from '../../store/slices/locationSlice'
import LocationSearchModal from './LocationSearchModal'

// Shown once per device (see hasPrompted in locationSlice) on first
// visit, BEFORE the native browser geolocation prompt fires. This
// priming step is deliberate — apps that fire the raw browser dialog
// cold get far lower opt-in than ones that first explain why, which is
// exactly the pattern Swiggy/Zomato use.
export default function LocationPermissionModal() {
  const dispatch = useDispatch()
  const { latitude, hasPrompted, isDetecting } = useSelector((state) => state.location)
  const [showManualSearch, setShowManualSearch] = useState(false)

  const shouldShow = !latitude && !hasPrompted && !showManualSearch

  const handleAllow = async () => {
    try {
      await dispatch(detectLocation()).unwrap()
      toast.success('Location detected')
    } catch (err) {
      // Denied or failed — fall through to manual search rather than
      // leaving the user stuck.
      toast.info('Please select your location manually')
      setShowManualSearch(true)
    }
  }

  const handleNotNow = () => {
    dispatch(dismissPrompt())
  }

  if (showManualSearch) {
    return <LocationSearchModal onClose={() => setShowManualSearch(false)} />
  }

  if (!shouldShow) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[400px] p-6 text-center">
        <div className="w-14 h-14 rounded-full bg-[#F2FAF5] flex items-center justify-center mx-auto mb-4">
          <MapPin className="w-7 h-7 text-[#08B63E]" />
        </div>
        <h2 className="text-lg font-bold text-[#101828] mb-2">See what's available near you</h2>
        <p className="text-sm text-[#667085] mb-6">
          Allow location access to discover rentals nearby, or set your location manually.
        </p>

        <button
          onClick={handleAllow}
          disabled={isDetecting}
          className="w-full flex items-center justify-center gap-2 h-11 bg-[#08B63E] hover:bg-[#069A34] text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-70 mb-2.5"
        >
          {isDetecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <LocateFixed className="w-4 h-4" />}
          Allow Location Access
        </button>

        <button
          onClick={() => setShowManualSearch(true)}
          className="w-full h-11 border border-[#D0D5DD] text-[#344054] text-sm font-semibold rounded-xl hover:bg-[#F9FAFB] transition-colors mb-2.5"
        >
          Enter Location Manually
        </button>

        <button
          onClick={handleNotNow}
          className="text-xs font-semibold text-[#98A2B3] hover:text-[#667085] transition-colors"
        >
          Not now
        </button>
      </div>
    </div>
  )
}