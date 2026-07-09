// src/pages/host/steps/Step3Location.jsx
import { useDispatch, useSelector } from 'react-redux'
import { updateFormData, selectAddress, nextStep, prevStep, detectHostLocation } from '../../../store/slices/listingSlice'
import { LocateFixed, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'
import AddressPicker from '../../../components/address/AddressPicker'
import LocationPickerMap from '../../../components/location/LocationPickerMap'

// ── Setting toggle configs ────────────────────────────────────
const SETTINGS = [
  {
    key:         'instantBook',
    label:       'Instant Book',
    description: 'Allow renters to book instantly without waiting for approval.',
  },
  {
    key:         'allowSelfPickup',
    label:       'Allow Self Pickup',
    description: 'Allow renters to pick up the item themselves.',
  },
  {
    key:         'requireVerification',
    label:       'Require Verification',
    description: 'Require ID verification for renters.',
  },
  {
    key:         'enableDelivery',
    label:       'Enable Delivery',
    description: 'Offer delivery for this item.',
  },
]

export default function Step3Location() {
  const dispatch = useDispatch()
  const formData = useSelector((s) => s.listing.formData)

  const update = (field, value) => dispatch(updateFormData({ [field]: value }))

  // "Use my current location" — pure browser GPS capture. No longer
  // reverse-geocodes an address (the pickup address comes from the
  // selected Saved Address below, entirely independent of these
  // coordinates) — it just captures exact lat/lng for the map pin.
  const handleDetectLocation = async () => {
    const result = await dispatch(detectHostLocation())
    if (detectHostLocation.rejected.match(result)) {
      toast.error(result.payload || 'Could not detect your location.')
    } else {
      toast.success('Location captured — drag the pin to fine-tune if needed.')
    }
  }

  // Dragging (or tapping) the pin on the map — just updates the exact
  // coordinates. The pickup ADDRESS text is unaffected; only the GPS
  // pin used for renter navigation moves.
  const handlePinMove = (lat, lng) => {
    dispatch(updateFormData({ latitude: lat, longitude: lng }))
  }

  const canContinue = !!formData.addressId

  return (
    <div>
      {/* ── Pickup Address ─────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-6 mb-5">
        <h2 className="text-lg font-bold text-[#101828] mb-1">Pickup Address</h2>
        <p className="text-sm text-[#667085] mb-5">
          Select one of your saved addresses as this listing's pickup point.
          Renters will see this full address once their booking is confirmed.
        </p>

        <AddressPicker
          selectedAddressId={formData.addressId}
          onSelect={(address) => dispatch(selectAddress(address))}
        />
      </div>

      {/* ── Exact GPS Pin ──────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-6 mb-5">
        <div className="flex items-start justify-between gap-3 mb-1">
          <div>
            <h2 className="text-lg font-bold text-[#101828]">Exact Pickup Point</h2>
            <p className="text-sm text-[#667085]">
              Pin the exact GPS spot renters should navigate to — this can be more precise
              than the address above (e.g. the actual gate or entrance).
            </p>
          </div>
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={formData.isDetectingLocation}
            className="flex items-center gap-1.5 h-9 px-3.5 shrink-0 border border-[#D0D5DD] rounded-lg text-xs font-semibold text-[#344054] hover:bg-[#F9FAFB] transition-colors disabled:opacity-60 whitespace-nowrap"
          >
            {formData.isDetectingLocation ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <LocateFixed className="w-3.5 h-3.5 text-[#08B63E]" />
            )}
            {formData.isDetectingLocation ? 'Detecting…' : 'Use my current location'}
          </button>
        </div>

        <div className="mt-4">
          <LocationPickerMap
            latitude={formData.latitude}
            longitude={formData.longitude}
            onPositionChange={handlePinMove}
          />
        </div>

        {formData.latitude !== null ? (
          <p className="mt-2 text-xs text-[#08B63E] font-medium">
            ✓ Exact pickup point captured — drag the pin if it's not quite right
          </p>
        ) : (
          <p className="mt-2 text-xs text-[#F79009] font-medium">
            ⚠ Use "Use my current location" or drag the pin above so renters can navigate here precisely
          </p>
        )}
      </div>

      {/* ── Settings ────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-6 mb-5">
        <h2 className="text-lg font-bold text-[#101828] mb-1">Settings</h2>
        <p className="text-sm text-[#667085] mb-5">Choose preferences for your listing.</p>

        <div className="grid grid-cols-2 gap-4">
          {SETTINGS.map(({ key, label, description }) => (
            <div
              key={key}
              className="p-4 border border-[#EAECF0] rounded-xl flex flex-col gap-3 hover:border-[#C3EDD4] transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-semibold text-[#344054]">{label}</p>
                  <InfoIcon />
                </div>
              </div>
              <p className="text-xs text-[#667085] leading-relaxed">{description}</p>
              <div className="flex justify-start">
                <Toggle
                  checked={!!formData[key]}
                  onChange={(v) => update(key, v)}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Navigation ───────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => dispatch(prevStep())}
          className="flex items-center gap-2 h-[44px] px-5 rounded-xl text-sm font-semibold text-[#344054] border border-[#D0D5DD] hover:bg-[#F9FAFB] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <button
          onClick={() => canContinue && dispatch(nextStep())}
          disabled={!canContinue}
          title={!canContinue ? 'Select a pickup address to continue' : undefined}
          className={`flex items-center gap-2 h-[44px] px-6 rounded-xl text-sm font-bold transition-all duration-200 ${
            canContinue
              ? 'bg-[#08B63E] text-white hover:bg-[#069A34] shadow-sm hover:shadow-md'
              : 'bg-[#EAECF0] text-[#98A2B3] cursor-not-allowed'
          }`}
        >
          Save & Continue
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none shrink-0 ${
        checked ? 'bg-[#08B63E]' : 'bg-[#D0D5DD]'
      }`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
        checked ? 'translate-x-5' : 'translate-x-0'
      }`} />
    </button>
  )
}

function InfoIcon() {
  return (
    <div className="w-4 h-4 rounded-full bg-[#F2F4F7] flex items-center justify-center cursor-help shrink-0">
      <span className="text-[10px] font-bold text-[#667085]">?</span>
    </div>
  )
}