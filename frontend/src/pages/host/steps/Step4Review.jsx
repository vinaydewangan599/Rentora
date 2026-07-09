// src/pages/host/steps/Step4Review.jsx
import { useDispatch, useSelector } from 'react-redux'
import { goToStep, prevStep, setPublished, submitStart, submitFailure } from '../../../store/slices/listingSlice'
import { Camera, Tag, MapPin, Package, Rocket, ShieldCheck, Loader2 } from 'lucide-react'
import { toast } from 'react-toastify'
import listingService from '../../../services/listingService'

export default function Step4Review() {
  const dispatch     = useDispatch()
  const formData     = useSelector((s) => s.listing.formData)
  const isSubmitting = useSelector((s) => s.listing.isSubmitting)

  const {
    title, categoryName, description,
    pricePerDay, securityDeposit, minRentalDuration, maxRentalDuration,
    cleaningFee, extraDayPrice, instantBook,
    selectedAddress, allowSelfPickup, requireVerification, enableDelivery,
    brand, model, condition, whatsIncluded, images,
  } = formData

  const fmt = (v) => v ? `₹${Number(v).toLocaleString('en-IN')}` : '—'

  // ── Condition label ───────────────────────────────────────
  const conditionLabel = {
    LIKE_NEW:     'Like New',
    EXCELLENT:    'Excellent',
    GOOD:         'Good',
    FAIR:         'Fair',
    NEEDS_REPAIR: 'Needs Repair',
  }[condition] || condition

  // ── Build backend payload from formData ──────────────────
  // Matches CreateListingRequest.java exactly. Pickup location is now
  // a Saved Address reference (addressId) instead of free text — see
  // AddressPicker/listingSlice.selectAddress. pickupLocation/city/
  // state/postalCode no longer exist in formData at all; the backend
  // derives all of those from the Address record identified by
  // addressId (ListingService.buildPickupLocationString()).
  const buildPayload = () => {
    // imageUrls — only images that have finished uploading to Cloudinary
    const imageUrls = formData.images
      .filter((img) => img.cloudinaryUrl)
      .map((img) => img.cloudinaryUrl)

    // primaryImageIndex defaults to 0 (first image)
    const primaryImageIndex = 0

    return {
      title: formData.title,
      description: formData.description,
      categoryId: Number(formData.categoryId),
      brand: formData.brand || null,
      model: formData.model || null,
      condition: formData.condition,
      whatsIncluded: formData.whatsIncluded || null,
      specifications: formData.specifications || null,
      imageUrls,
      primaryImageIndex,

      pricePerDay: Number(formData.pricePerDay),
      securityDeposit: Number(formData.securityDeposit),
      cleaningFee: formData.cleaningFee ? Number(formData.cleaningFee) : 0,
      extraDayPrice: formData.extraDayPrice ? Number(formData.extraDayPrice) : 0,

      minRentalDuration: Number(formData.minRentalDuration),
      maxRentalDuration: Number(formData.maxRentalDuration),
      advanceNotice: Number(formData.advanceNotice),
      instantBook: !!formData.instantBook,
      unavailableDates: formData.unavailableDates || [],

      // Saved Address selected in Step3Location — required by the
      // backend (CreateListingRequest.addressId is @NotNull). This was
      // the actual cause of the 400 Bad Request: this field previously
      // sent the now-removed pickupLocation/city/state text fields,
      // none of which exist on formData anymore.
      addressId: formData.addressId,
      // Exact GPS pin captured via "Use my current location" or the
      // draggable map pin — independent of the address above.
      latitude:  formData.latitude  ?? null,
      longitude: formData.longitude ?? null,

      allowSelfPickup: !!formData.allowSelfPickup,
      requireVerification: !!formData.requireVerification,
      enableDelivery: !!formData.enableDelivery,
    }
  }

  // ── Handle publish — real API call ───────────────────────
  const handlePublish = async () => {
    // Guard: must have at least one uploaded image
    const hasUploadedImage = formData.images.some((img) => img.cloudinaryUrl)
    if (!hasUploadedImage) {
      toast.error('Please add and upload at least one photo before publishing.')
      dispatch(goToStep(1))
      return
    }

    // Guard: must have a pickup address selected — mirrors the
    // backend's own @NotNull check, but catching it here gives an
    // immediate, specific message instead of a generic 400 round-trip.
    if (!formData.addressId) {
      toast.error('Please select a pickup address before publishing.')
      dispatch(goToStep(3))
      return
    }

    dispatch(submitStart())
    try {
      const payload = buildPayload()
      await listingService.createListing(payload)
      dispatch(setPublished())
      toast.success('Listing published successfully!')
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to publish listing. Please try again.'
      dispatch(submitFailure(message))
      toast.error(message)
    }
  }

  return (
    <div>
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-6 mb-5">
        <h2 className="text-lg font-bold text-[#101828] mb-1">Review Listing Details</h2>
        <p className="text-sm text-[#667085] mb-5">
          Please review all information before publishing. You can edit any section if needed.
        </p>

        <div className="space-y-3">

          {/* ── Basic Information ─────────────────────────── */}
          <ReviewCard
            icon={<Camera className="w-4 h-4 text-[#08B63E]" />}
            bgColor="bg-[#F2FAF5]"
            title="Basic Information"
            onEdit={() => dispatch(goToStep(1))}
          >
            <p className="text-sm font-semibold text-[#101828]">{title || '—'}</p>
            <p className="text-xs text-[#667085] mt-0.5 line-clamp-2">{description || '—'}</p>
          </ReviewCard>

          {/* ── Pricing & Availability ────────────────────── */}
          <ReviewCard
            icon={<Tag className="w-4 h-4 text-[#F79009]" />}
            bgColor="bg-[#FFFAEB]"
            title="Pricing & Availability"
            onEdit={() => dispatch(goToStep(2))}
          >
            <div className="text-xs text-[#475467] space-y-0.5">
              <p>
                <span className="font-semibold">{fmt(pricePerDay)}/day</span>
                {securityDeposit && ` · Security Deposit: ${fmt(securityDeposit)}`}
                {` · Min: ${minRentalDuration} Day · Max: ${maxRentalDuration} Days`}
              </p>
              <p>
                {cleaningFee  && `Cleaning Fee: ${fmt(cleaningFee)} · `}
                {extraDayPrice && `Extra Day Price: ${fmt(extraDayPrice)} · `}
                {`Instant Book: ${instantBook ? 'Yes' : 'No'}`}
              </p>
            </div>
          </ReviewCard>

          {/* ── Location & Settings ───────────────────────── */}
          <ReviewCard
            icon={<MapPin className="w-4 h-4 text-[#7839EE]" />}
            bgColor="bg-[#F4EEFF]"
            title="Location & Settings"
            onEdit={() => dispatch(goToStep(3))}
          >
            <div className="text-xs text-[#475467] space-y-0.5">
              {selectedAddress ? (
                <p>
                  Pickup Address: <span className="font-semibold">
                    {selectedAddress.addressLine1}
                    {selectedAddress.addressLine2 ? `, ${selectedAddress.addressLine2}` : ''}
                    {`, ${selectedAddress.city}, ${selectedAddress.state} ${selectedAddress.pincode}`}
                  </span>
                </p>
              ) : (
                <p className="text-[#F04438] font-semibold">
                  ⚠ No pickup address selected — go back to Location & Settings to choose one
                </p>
              )}
              {formData.latitude == null && (
                <p className="text-[#F79009] font-semibold">
                  ⚠ No exact GPS pin set — renters won't get precise navigation to this pickup point
                </p>
              )}
              <p>
                {`Self Pickup: ${allowSelfPickup ? 'Allowed' : 'Not Allowed'} · `}
                {`Verification: ${requireVerification ? 'Required' : 'Not Required'} · `}
                {`Delivery: ${enableDelivery ? 'Enabled' : 'Disabled'}`}
              </p>
            </div>
          </ReviewCard>

          {/* ── Item Details ──────────────────────────────── */}
          <ReviewCard
            icon={<Package className="w-4 h-4 text-[#0BA5EC]" />}
            bgColor="bg-[#F0F9FF]"
            title="Item Details"
            onEdit={() => dispatch(goToStep(1))}
          >
            <div className="text-xs text-[#475467] space-y-0.5">
              <p>
                {brand  && `Brand: ${brand} · `}
                {model  && `Model: ${model} · `}
                {conditionLabel && `Condition: ${conditionLabel}`}
              </p>
              {whatsIncluded && <p>Includes: {whatsIncluded}</p>}
            </div>
          </ReviewCard>

          {/* ── Photos ───────────────────────────────────── */}
          <ReviewCard
            icon={<Camera className="w-4 h-4 text-[#F04438]" />}
            bgColor="bg-[#FFF3F2]"
            title="Photos"
            onEdit={() => dispatch(goToStep(1))}
          >
            {images.length > 0 ? (
              <div className="flex items-center gap-2 mt-1">
                <p className="text-xs text-[#667085]">{images.length} photo{images.length !== 1 ? 's' : ''} added</p>
                <div className="flex gap-1.5 overflow-hidden">
                  {images.slice(0, 5).map((img, i) => (
                    <img
                      key={i}
                      src={img.previewUrl}
                      alt={`Photo ${i + 1}`}
                      className="w-10 h-10 rounded-lg object-cover border border-[#EAECF0] shrink-0"
                    />
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#F04438]">No photos added yet — please go back and add photos.</p>
            )}
          </ReviewCard>
        </div>

        {/* ── Green notice banner ───────────────────────────── */}
        <div className="mt-5 flex items-center gap-3 px-4 py-3 bg-[#F2FAF5] rounded-xl border border-[#C3EDD4]">
          <ShieldCheck className="w-5 h-5 text-[#08B63E] shrink-0" />
          <p className="text-sm text-[#344054]">
            Your listing will be published after review and will be visible to thousands of renters.
          </p>
        </div>
      </div>

      {/* ── Navigation ───────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => dispatch(prevStep())}
          disabled={isSubmitting}
          className="flex items-center gap-2 h-[44px] px-5 rounded-xl text-sm font-semibold text-[#344054] border border-[#D0D5DD] hover:bg-[#F9FAFB] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <button
          onClick={handlePublish}
          disabled={isSubmitting}
          className="flex items-center gap-2 h-[44px] px-6 rounded-xl text-sm font-bold bg-[#08B63E] text-white hover:bg-[#069A34] shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Publishing...
            </>
          ) : (
            <>
              <Rocket className="w-4 h-4" />
              Publish Listing
            </>
          )}
        </button>
      </div>
    </div>
  )
}

// ── Review Card sub-component ─────────────────────────────────
function ReviewCard({ icon, bgColor, title, onEdit, children }) {
  return (
    <div className="flex items-start gap-4 p-4 border border-[#EAECF0] rounded-xl hover:border-[#C3EDD4] transition-colors">
      <div className={`w-9 h-9 rounded-xl ${bgColor} flex items-center justify-center shrink-0`}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-[#101828] mb-1">{title}</p>
        {children}
      </div>
      <button
        onClick={onEdit}
        className="shrink-0 px-3 py-1.5 text-xs font-semibold text-[#344054] border border-[#D0D5DD] rounded-lg hover:bg-[#F9FAFB] hover:border-[#08B63E] hover:text-[#08B63E] transition-colors"
      >
        Edit
      </button>
    </div>
  )
}