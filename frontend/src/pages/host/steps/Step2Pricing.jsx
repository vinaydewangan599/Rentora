// src/pages/host/steps/Step2Pricing.jsx
import { useDispatch, useSelector } from 'react-redux'
import { updateFormData, nextStep, prevStep } from '../../../store/slices/listingSlice'
import { Tag } from 'lucide-react'

// ── Duration options ──────────────────────────────────────────
const MIN_DURATION_OPTIONS = [
  { value: '1',  label: '1 Day'   },
  { value: '2',  label: '2 Days'  },
  { value: '3',  label: '3 Days'  },
  { value: '7',  label: '1 Week'  },
  { value: '14', label: '2 Weeks' },
  { value: '30', label: '1 Month' },
]

const MAX_DURATION_OPTIONS = [
  { value: '7',   label: '7 Days'   },
  { value: '14',  label: '14 Days'  },
  { value: '30',  label: '30 Days'  },
  { value: '60',  label: '60 Days'  },
  { value: '90',  label: '90 Days'  },
  { value: '180', label: '6 Months' },
]

const ADVANCE_NOTICE_OPTIONS = [
  { value: '0', label: 'Same Day'  },
  { value: '1', label: '1 Day'    },
  { value: '2', label: '2 Days'   },
  { value: '3', label: '3 Days'   },
  { value: '7', label: '1 Week'   },
]

export default function Step2Pricing() {
  const dispatch = useDispatch()
  const formData = useSelector((s) => s.listing.formData)

  const update = (field, value) => dispatch(updateFormData({ [field]: value }))

  // ── Validation ────────────────────────────────────────────
  const canContinue =
    formData.pricePerDay?.toString().trim().length > 0 &&
    Number(formData.pricePerDay) > 0 &&
    formData.securityDeposit?.toString().trim().length > 0 &&
    Number(formData.securityDeposit) >= 0

  return (
    <div>
      {/* ── Pricing ────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-6 mb-5">
        <h2 className="text-lg font-bold text-[#101828] mb-5">Pricing</h2>

        {/* Price per day + Security Deposit */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <PriceField
            label="Price per day"
            required
            value={formData.pricePerDay}
            onChange={(v) => update('pricePerDay', v)}
            placeholder="800"
          />
          <PriceField
            label="Security Deposit (Refundable)"
            required
            value={formData.securityDeposit}
            onChange={(v) => update('securityDeposit', v)}
            placeholder="2,000"
          />
        </div>

        {/* Cleaning Fee + Extra Day Price */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <PriceField
            label="Cleaning Fee (Optional)"
            value={formData.cleaningFee}
            onChange={(v) => update('cleaningFee', v)}
            placeholder="200"
          />
          <PriceField
            label="Additional Price for Extra Day (Optional)"
            value={formData.extraDayPrice}
            onChange={(v) => update('extraDayPrice', v)}
            placeholder="600"
          />
        </div>

        {/* Tip box */}
        <div className="flex items-center gap-2.5 px-4 py-3 bg-[#F2FAF5] rounded-xl border border-[#C3EDD4]">
          <Tag className="w-4 h-4 text-[#08B63E] shrink-0" />
          <p className="text-sm text-[#344054]">
            <span className="font-semibold">Tip:</span> Competitive pricing helps you get more bookings.
          </p>
        </div>
      </div>

      {/* ── Availability ────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-6 mb-5">
        <h2 className="text-lg font-bold text-[#101828] mb-5">Availability</h2>

        {/* Duration dropdowns */}
        <div className="grid grid-cols-3 gap-4 mb-5">
          <div>
            <label className="block text-sm font-semibold text-[#344054] mb-1.5">
              Minimum Rental Duration <span className="text-[#F04438]">*</span>
            </label>
            <SelectField
              value={formData.minRentalDuration}
              onChange={(v) => update('minRentalDuration', v)}
              options={MIN_DURATION_OPTIONS}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#344054] mb-1.5">
              Maximum Rental Duration <span className="text-[#F04438]">*</span>
            </label>
            <SelectField
              value={formData.maxRentalDuration}
              onChange={(v) => update('maxRentalDuration', v)}
              options={MAX_DURATION_OPTIONS}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#344054] mb-1.5">
              Advance Notice (Before booking) <span className="text-[#F04438]">*</span>
            </label>
            <SelectField
              value={formData.advanceNotice}
              onChange={(v) => update('advanceNotice', v)}
              options={ADVANCE_NOTICE_OPTIONS}
            />
          </div>
        </div>

        {/* Instant Book toggle */}
        <div className="flex items-center justify-between py-3 border-t border-[#F2F4F7] mb-4">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-[#344054]">Instant Book</p>
              <InfoIcon tooltip="Allow renters to book instantly without waiting for your approval" />
            </div>
            <p className="text-xs text-[#667085] mt-0.5">Allow renters to book your item instantly without waiting for approval.</p>
          </div>
          <Toggle
            checked={formData.instantBook}
            onChange={(v) => update('instantBook', v)}
          />
        </div>

        {/* Set Unavailable Dates */}
        <div className="border-t border-[#F2F4F7] pt-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold text-[#344054]">Set Unavailable Dates</p>
              <InfoIcon tooltip="Add dates when your item is not available for rent" />
            </div>
            <button className="flex items-center gap-1.5 px-3 py-1.5 border border-[#D0D5DD] rounded-lg text-sm font-semibold text-[#344054] hover:bg-[#F9FAFB] transition-colors">
              <span className="text-[#08B63E] font-bold">+</span> Add Dates
            </button>
          </div>
          <p className="text-xs text-[#667085] mb-3">Add dates when your item is not available for rent.</p>

          {/* Empty state */}
          {formData.unavailableDates.length === 0 && (
            <div className="flex items-center gap-3 p-4 bg-[#F9FAFB] rounded-xl border border-[#EAECF0]">
              <div className="w-10 h-10 rounded-xl bg-[#EAECF0] flex items-center justify-center shrink-0">
                <svg className="w-5 h-5 text-[#98A2B3]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <rect x="3" y="4" width="18" height="18" rx="2" />
                  <path d="M16 2v4M8 2v4M3 10h18" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#344054]">No unavailable dates added</p>
                <p className="text-xs text-[#667085]">Your item will be available for all selected dates.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Navigation buttons ────────────────────────────── */}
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

// ── Shared sub-components ─────────────────────────────────────

function PriceField({ label, value, onChange, placeholder, required }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-[#344054] mb-1.5">
        {label} {required && <span className="text-[#F04438]">*</span>}
      </label>
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#667085]">₹</span>
        <input
          type="number"
          min="0"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-[44px] pl-8 pr-3.5 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all"
        />
      </div>
    </div>
  )
}

function SelectField({ value, onChange, options }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-[44px] px-3.5 pr-8 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all appearance-none bg-white"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
        <svg className="w-4 h-4 text-[#98A2B3]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>
    </div>
  )
}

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

function InfoIcon({ tooltip }) {
  return (
    <div className="relative group">
      <div className="w-4 h-4 rounded-full bg-[#F2F4F7] flex items-center justify-center cursor-help">
        <span className="text-[10px] font-bold text-[#667085]">?</span>
      </div>
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-[#101828] text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 text-center leading-relaxed">
        {tooltip}
      </div>
    </div>
  )
}