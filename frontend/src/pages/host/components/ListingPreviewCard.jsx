// src/pages/host/components/ListingPreviewCard.jsx
import { Camera, Star, Zap, Package, ShieldCheck } from 'lucide-react'

export default function ListingPreviewCard({ formData, currentStep }) {
  const {
    title, categoryName, pricePerDay, images,
    instantBook, allowSelfPickup, requireVerification,
    minRentalDuration, maxRentalDuration,
    securityDeposit, pickupLocation,
  } = formData

  const hasTitle    = title?.trim().length > 0
  const hasPrice    = pricePerDay?.toString().trim().length > 0
  const hasImage    = images?.length > 0
  const hasLocation = pickupLocation?.trim().length > 0

  // ── Step-specific progress info ──────────────────────────
  const progressMap = {
    1: { percent: 0,   label: 'Preview will appear here',        sub: null },
    2: { percent: 33,  label: "You're doing great!",             sub: 'Just a few more steps.' },
    3: { percent: 66,  label: 'Almost there!',                   sub: 'Just one more step.'    },
    4: { percent: 100, label: "You're ready to publish!",        sub: null },
  }

  const progress = progressMap[currentStep] || progressMap[1]

  return (
    <div className="space-y-4">

      {/* ── Progress bar (step 2, 3, 4) ─────────────────── */}
      {currentStep > 1 && (
        <div className="bg-white rounded-2xl border border-[#EAECF0] p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold text-[#101828]">Listing Progress</span>
            <span className="text-xs font-semibold text-[#667085]">Step {currentStep} of 4</span>
          </div>
          <div className="w-full h-2 bg-[#EAECF0] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#08B63E] rounded-full transition-all duration-500"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
          <p className="text-xs text-[#667085] mt-2">{progress.label} {progress.sub}</p>
        </div>
      )}

      {/* ── Preview card ─────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-[#101828]">Listing Preview</h3>
          {currentStep === 1 && (
            <span className="text-[11px] font-semibold bg-[#F2F4F7] text-[#667085] px-2 py-1 rounded-full">
              Preview will appear here
            </span>
          )}
        </div>

        <div className="flex gap-3">
          {/* Image */}
          <div className="w-20 h-16 rounded-xl bg-[#F2F4F7] flex items-center justify-center shrink-0 overflow-hidden border border-[#EAECF0]">
            {hasImage ? (
              <img
                src={images[0].previewUrl}
                alt="preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <Camera className="w-6 h-6 text-[#D0D5DD]" />
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-bold leading-tight truncate ${hasTitle ? 'text-[#101828]' : 'text-[#D0D5DD]'}`}>
              {hasTitle ? title : 'Your item title will appear here'}
            </p>
            <div className="flex items-center gap-1 mt-1">
              <Camera className="w-3 h-3 text-[#98A2B3]" />
              <p className="text-xs text-[#667085] truncate">
                {categoryName || 'Category'}
              </p>
            </div>
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-3 h-3 text-[#F79009] fill-[#F79009]" />
              <span className="text-xs text-[#344054] font-medium">New listing</span>
            </div>
            <p className={`text-sm font-bold mt-1 ${hasPrice ? 'text-[#101828]' : 'text-[#D0D5DD]'}`}>
              {hasPrice ? `₹${Number(pricePerDay).toLocaleString('en-IN')}` : '₹—'}
              <span className="text-xs font-normal text-[#667085]"> / day</span>
            </p>
          </div>
        </div>

        {/* Step 4 extra details */}
        {currentStep === 4 && (
          <div className="mt-4 pt-4 border-t border-[#F2F4F7]">
            {/* Feature badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              {instantBook && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#F2FAF5] text-[#08B63E] px-2.5 py-1 rounded-full border border-[#C3EDD4]">
                  <Zap className="w-3 h-3" /> Instant Book
                </span>
              )}
              {allowSelfPickup && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#EFF8FF] text-[#1570EF] px-2.5 py-1 rounded-full border border-[#B2DDFF]">
                  <Package className="w-3 h-3" /> Self Pickup
                </span>
              )}
              {requireVerification && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#FFFAEB] text-[#B54708] px-2.5 py-1 rounded-full border border-[#FEDF89]">
                  <ShieldCheck className="w-3 h-3" /> Verified
                </span>
              )}
            </div>

            {/* Stats */}
            <div className="space-y-2">
              {[
                { label: 'Min Duration',      value: `${minRentalDuration} Day${minRentalDuration !== '1' ? 's' : ''}` },
                { label: 'Max Duration',      value: `${maxRentalDuration} Days`                                       },
                { label: 'Security Deposit',  value: securityDeposit ? `₹${Number(securityDeposit).toLocaleString('en-IN')}` : '—' },
                { label: 'Location',          value: hasLocation ? pickupLocation : '—' },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-[#667085]">{label}</span>
                  <span className="text-xs font-semibold text-[#101828] text-right max-w-[120px] truncate">{value}</span>
                </div>
              ))}
            </div>

            <button className="mt-3 text-xs font-semibold text-[#08B63E] hover:text-[#069A34] transition-colors flex items-center gap-1">
              View Full Preview <span>→</span>
            </button>
          </div>
        )}
      </div>

      {/* ── What's Next (step 2, 3) ──────────────────────── */}
      {(currentStep === 2 || currentStep === 3) && (
        <div className="bg-white rounded-2xl border border-[#EAECF0] p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-full bg-[#F2FAF5] flex items-center justify-center">
              <span className="text-[#08B63E] text-xs">💡</span>
            </div>
            <h3 className="text-sm font-bold text-[#101828]">What's Next?</h3>
          </div>
          <div className="space-y-2">
            {currentStep === 2 && (
              <>
                <WhatsNextItem done={false} text="Add location and delivery settings" />
                <WhatsNextItem done={false} text="Review all details and publish"     />
              </>
            )}
            {currentStep === 3 && (
              <>
                <WhatsNextItem done={false} text="Review all details"             />
                <WhatsNextItem done={false} text="Publish your listing and start earning" />
              </>
            )}
          </div>
        </div>
      )}

      {/* ── Publish checklist (step 4) ───────────────────── */}
      {currentStep === 4 && (
        <div className="bg-white rounded-2xl border border-[#EAECF0] p-4">
          <h3 className="text-sm font-bold text-[#101828] mb-3">Publish Information</h3>
          <p className="text-xs text-[#667085] mb-3">
            Once published, your listing will be live and available for booking.
          </p>
          <div className="space-y-2">
            <WhatsNextItem done text="All details look good"    />
            <WhatsNextItem done={images.length > 0} text="Photos uploaded"    />
            <WhatsNextItem done={hasPrice} text="Pricing is competitive" />
            <WhatsNextItem done={hasLocation} text="Location verified"    />
            <WhatsNextItem done text="You're ready to publish!" />
          </div>

          {/* Trophy */}
          <div className="mt-4 pt-4 border-t border-[#F2F4F7] flex items-center gap-3">
            <span className="text-2xl">🏆</span>
            <div>
              <p className="text-sm font-bold text-[#101828]">Well done!</p>
              <p className="text-xs text-[#667085]">You're one step away from earning with Rentora.</p>
            </div>
          </div>
        </div>
      )}

      {/* ── Tips (step 1) ────────────────────────────────── */}
      {currentStep === 1 && (
        <div className="bg-white rounded-2xl border border-[#EAECF0] p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-6 h-6 rounded-full bg-[#F2FAF5] flex items-center justify-center">
              <span className="text-[#08B63E] text-xs">💡</span>
            </div>
            <h3 className="text-sm font-bold text-[#101828]">Tips for a successful listing</h3>
          </div>
          <div className="space-y-2">
            <TipItem text="Use high quality images"          />
            <TipItem text="Write clear and honest description" />
            <TipItem text="Set competitive pricing"          />
            <TipItem text="Add all important details"        />
          </div>
        </div>
      )}

      {/* ── Tips (step 2) ────────────────────────────────── */}
      {currentStep === 2 && (
        <TipsBox title="Tips for Pricing" tips={[
          'Check similar items in your category',
          'Consider item condition and brand',
          'Offer discounts for longer rentals',
          'Keep security deposit reasonable',
        ]} />
      )}

      {/* ── Tips (step 3) ────────────────────────────────── */}
      {currentStep === 3 && (
        <TipsBox title="Tips for Location & Settings" tips={[
          'Add accurate location for easy pickup',
          'Select service areas if you offer delivery',
          'Instant Book can increase your bookings',
          'Verification helps build trust with renters',
        ]} />
      )}
    </div>
  )
}

// ── Helper sub-components ─────────────────────────────────────

function WhatsNextItem({ done, text }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
        done ? 'bg-[#08B63E]' : 'bg-[#F2F4F7]'
      }`}>
        {done
          ? <span className="text-white text-[8px] font-bold">✓</span>
          : <span className="text-[#98A2B3] text-[8px]">○</span>
        }
      </div>
      <span className="text-xs text-[#475467]">{text}</span>
    </div>
  )
}

function TipItem({ text }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[#08B63E] text-xs font-bold shrink-0">✓</span>
      <span className="text-xs text-[#475467]">{text}</span>
    </div>
  )
}

function TipsBox({ title, tips }) {
  return (
    <div className="bg-white rounded-2xl border border-[#EAECF0] p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-6 h-6 rounded-full bg-[#F2FAF5] flex items-center justify-center">
          <span className="text-[#08B63E] text-xs">💡</span>
        </div>
        <h3 className="text-sm font-bold text-[#101828]">{title}</h3>
      </div>
      <div className="space-y-2">
        {tips.map((t) => <TipItem key={t} text={t} />)}
      </div>
    </div>
  )
}