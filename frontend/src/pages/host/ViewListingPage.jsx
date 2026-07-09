// src/pages/host/ViewListingPage.jsx
import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ChevronRight, Eye, Pencil, Camera, MapPin, CalendarCheck,
  BarChart3, ShieldCheck, Loader2, AlertCircle, CheckCircle2, XCircle,
} from 'lucide-react'
import { toast } from 'react-toastify'
import listingService from '../../services/listingService'

const CONDITION_LABELS = {
  LIKE_NEW:     'Like New',
  EXCELLENT:    'Excellent',
  GOOD:         'Good',
  FAIR:         'Fair',
  NEEDS_REPAIR: 'Needs Repair',
}

export default function ViewListingPage() {
  const { id }   = useParams()
  const navigate = useNavigate()

  const [listing,    setListing]    = useState(null)
  const [isLoading,  setIsLoading]  = useState(true)
  const [loadError,  setLoadError]  = useState(null)
  const [activeImage,setActiveImage]= useState(0)

  const fetchListing = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const data = await listingService.getMyListingById(id)
      setListing(data)
      setActiveImage(0)
    } catch (err) {
      setLoadError(err?.response?.data?.message || 'Failed to load listing.')
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchListing()
  }, [fetchListing])

  // ── Coming soon placeholders ─────────────────────────────
  const handlePreviewAsRenter = () => toast.info('Preview as Renter — coming soon!')
  const handleViewHostProfile = () => toast.info('Host Profile page — coming soon!')

  // ── Loading state ──────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="w-full flex items-center justify-center py-24">
        <Loader2 className="w-6 h-6 text-[#08B63E] animate-spin" />
      </div>
    )
  }

  // ── Error / not found state ─────────────────────────────────
  if (loadError || !listing) {
    return (
      <div className="w-full">
        <div className="bg-white rounded-2xl border border-[#EAECF0] p-10 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-[#F04438] mx-auto" />
          <p className="text-sm text-[#667085]">{loadError || 'Listing not found.'}</p>
          <Link to="/hosting/listings" className="text-sm font-semibold text-[#08B63E] hover:text-[#069A34] mt-2 inline-block">
            ← Back to My Listings
          </Link>
        </div>
      </div>
    )
  }

  const images        = listing.images?.length > 0 ? listing.images : []
  const mainImageUrl   = images[activeImage]?.imageUrl || listing.primaryImageUrl
  const listedOnDate   = listing.createdAt
    ? new Date(listing.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—'
  const listingIdLabel = `#RT${String(listing.id).padStart(8, '0')}`

  // ── Parse comma-separated free-text fields into lists ───────
  const specItems = (listing.specifications || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const includedItems = (listing.whatsIncluded || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const conditionLabel = CONDITION_LABELS[listing.condition] || listing.condition

  return (
    <div className="w-full space-y-5">

      {/* ── Breadcrumb ─────────────────────────────────── */}
      <div className="flex items-center gap-2">
        <Link to="/hosting/listings" className="text-sm font-semibold text-[#08B63E] hover:text-[#069A34] transition-colors">
          My Listings
        </Link>
        <ChevronRight className="w-4 h-4 text-[#98A2B3]" />
        <span className="text-sm font-semibold text-[#344054]">View Listing</span>
      </div>

      {/* ── Header ─────────────────────────────────────── */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#101828]">View Listing</h1>
          <div className="flex items-center gap-2 mt-1.5">
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
              listing.isAvailable
                ? 'bg-[#ECFDF3] text-[#067647]'
                : 'bg-[#FFFAEB] text-[#B54708]'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${listing.isAvailable ? 'bg-[#08B63E]' : 'bg-[#F79009]'}`} />
              {listing.isAvailable ? 'Active' : 'Inactive'}
            </span>
            <span className="text-sm text-[#667085]">Listed on {listedOnDate}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePreviewAsRenter}
            className="inline-flex items-center gap-2 h-[44px] px-4 border border-[#D0D5DD] rounded-xl text-sm font-semibold text-[#344054] bg-white hover:bg-[#F9FAFB] transition-colors"
          >
            <Eye className="w-4 h-4" />
            Preview as Renter
          </button>
          <button
            onClick={() => navigate(`/hosting/listings/${listing.id}/edit`)}
            className="inline-flex items-center gap-2 h-[44px] px-4 border border-[#08B63E] rounded-xl text-sm font-semibold text-[#08B63E] bg-white hover:bg-[#F2FAF5] transition-colors"
          >
            <Pencil className="w-4 h-4" />
            Edit Listing
          </button>
        </div>
      </div>

      {/* ── Main grid: content (left) + panels (right) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5">

        {/* ══════════════ LEFT COLUMN ══════════════ */}
        <div className="space-y-5">

          {/* ── Gallery + Title/Price block ─────────────── */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
            <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-6">

              {/* Image gallery */}
              <div>
                <div className="w-full aspect-[4/3] rounded-xl bg-[#F2F4F7] overflow-hidden border border-[#EAECF0]">
                  {mainImageUrl ? (
                    <img src={mainImageUrl} alt={listing.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Camera className="w-10 h-10 text-[#D0D5DD]" />
                    </div>
                  )}
                </div>
                {images.length > 1 && (
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {images.map((img, i) => (
                      <button
                        key={img.id || i}
                        onClick={() => setActiveImage(i)}
                        className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                          activeImage === i ? 'border-[#08B63E]' : 'border-[#EAECF0] hover:border-[#C3EDD4]'
                        }`}
                      >
                        <img src={img.imageUrl} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Title / category / price / location */}
              <div>
                <h2 className="text-2xl font-bold text-[#101828]">{listing.title}</h2>
                <div className="flex items-center gap-1.5 mt-2 text-sm text-[#475467]">
                  <span>{listing.categoryIcon}</span>
                  <span>{listing.categoryName}</span>
                </div>
                <p className="text-2xl font-bold text-[#101828] mt-3">
                  ₹{Number(listing.pricePerDay).toLocaleString('en-IN')}
                  <span className="text-sm font-normal text-[#667085]"> / day</span>
                </p>
                <div className="flex items-center gap-1.5 mt-3 text-sm text-[#667085]">
                  <MapPin className="w-4 h-4 text-[#98A2B3]" />
                  {listing.pickupLocation}
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-3 gap-3 mt-5">
                  <div className="border border-[#EAECF0] rounded-xl p-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-[#98A2B3] mb-1">
                      <CalendarCheck className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-lg font-bold text-[#101828]">{listing.bookingCount ?? 0}</p>
                    <p className="text-xs text-[#667085]">Total Bookings</p>
                  </div>
                  <div className="border border-[#EAECF0] rounded-xl p-3 text-center">
                    <div className="flex items-center justify-center gap-1 text-[#98A2B3] mb-1">
                      <BarChart3 className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-lg font-bold text-[#101828]">{listing.viewCount ?? 0}</p>
                    <p className="text-xs text-[#667085]">Total Views</p>
                  </div>
                  <div className="border border-[#EAECF0] rounded-xl p-3 text-center">
                    <p className={`text-sm font-bold mt-1 ${listing.isAvailable ? 'text-[#08B63E]' : 'text-[#F79009]'}`}>
                      {listing.isAvailable ? 'Available' : 'Unavailable'}
                    </p>
                    <p className="text-xs text-[#667085] mt-1">Availability</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Description ───────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
            <h3 className="text-lg font-bold text-[#101828] mb-3">Description</h3>
            <p className="text-sm text-[#475467] leading-relaxed whitespace-pre-wrap">
              {listing.description}
            </p>
          </div>

          {/* ── Specifications checklist ─────────────────── */}
          {specItems.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
              <h3 className="text-lg font-bold text-[#101828] mb-4">Specifications</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {specItems.map((spec, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#08B63E] shrink-0" />
                    <span className="text-sm text-[#344054]">{spec}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── What's Included ──────────────────────────── */}
          {includedItems.length > 0 ? (
            <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
              <h3 className="text-lg font-bold text-[#101828] mb-4">What's Included</h3>
              <p className="text-sm text-[#475467] leading-relaxed">
                {includedItems.join(', ')}
              </p>
            </div>
          ) : null}

          {/* ── Footer ───────────────────────────────────── */}
          <div className="flex items-center justify-between px-2 text-xs text-[#98A2B3]">
            <span>Listed on {listedOnDate}</span>
            <span>Listing ID: {listingIdLabel}</span>
          </div>
        </div>

        {/* ══════════════ RIGHT COLUMN — PANELS ══════════════ */}
        <div className="space-y-5">

          {/* Host Information */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
            <h3 className="text-sm font-bold text-[#101828] mb-4">Host Information</h3>
            <div className="flex items-center gap-3 mb-4">
              {listing.hostProfilePictureUrl ? (
                <img
                  src={listing.hostProfilePictureUrl}
                  alt={listing.hostName}
                  className="w-12 h-12 rounded-full object-cover shrink-0 border border-[#EAECF0]"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#F2F4F7] flex items-center justify-center text-sm font-bold text-[#667085] shrink-0">
                  {listing.hostName?.charAt(0) || 'H'}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#101828] truncate">{listing.hostName}</p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#08B63E] mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified Host
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <PanelRow
                label="Member since"
                value={
                  listing.hostMemberSince
                    ? new Date(listing.hostMemberSince).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
                    : '—'
                }
              />
              <PanelRow label="Response Rate" value="98%" />
              <PanelRow label="Average Response Time" value="Within a few hours" />
            </div>

            <button
              onClick={handleViewHostProfile}
              className="w-full mt-4 h-[40px] border border-[#D0D5DD] rounded-xl text-sm font-semibold text-[#344054] hover:bg-[#F9FAFB] transition-colors"
            >
              View Host Profile
            </button>
          </div>

          {/* Availability & Policy */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
            <h3 className="text-sm font-bold text-[#101828] mb-4">Availability & Policy</h3>
            <div className="space-y-2.5">
              <PanelRow label="Minimum Rental" value={`${listing.minRentalDuration} day${listing.minRentalDuration !== 1 ? 's' : ''}`} />
              <PanelRow label="Maximum Rental" value={`${listing.maxRentalDuration} days`} />
              <PanelRow label="Advance Notice" value={`${listing.advanceNotice} day${listing.advanceNotice !== 1 ? 's' : ''}`} />
              <PanelRow
                label="Delivery Available"
                value={listing.enableDelivery ? 'Yes' : 'No'}
                valueClassName={listing.enableDelivery ? 'text-[#08B63E]' : 'text-[#98A2B3]'}
                icon={listing.enableDelivery
                  ? <CheckCircle2 className="w-3.5 h-3.5 text-[#08B63E]" />
                  : <XCircle className="w-3.5 h-3.5 text-[#98A2B3]" />}
              />
              <PanelRow label="Refundable Deposit" value={`₹${Number(listing.securityDeposit).toLocaleString('en-IN')}`} />
              <PanelRow label="Cancellation Policy" value="Moderate" />
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
            <h3 className="text-sm font-bold text-[#101828] mb-4">Pricing</h3>
            <div className="space-y-2.5">
              <PanelRow label="Price per day" value={`₹${Number(listing.pricePerDay).toLocaleString('en-IN')}`} />
              <PanelRow label="Cleaning Fee" value={`₹${Number(listing.cleaningFee || 0).toLocaleString('en-IN')}`} />
              <PanelRow label="Additional Price for Extra Day" value={`₹${Number(listing.extraDayPrice || 0).toLocaleString('en-IN')}`} />
              <PanelRow label="Security Deposit (Refundable)" value={`₹${Number(listing.securityDeposit).toLocaleString('en-IN')}`} />
            </div>
          </div>

          {/* Location & Settings */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
            <h3 className="text-sm font-bold text-[#101828] mb-4">Location & Settings</h3>
            <div className="space-y-2.5">
              <PanelRow label="Pickup Location" value={listing.pickupLocation} />
              <PanelRow label="Service Area" value={listing.city || listing.pickupLocation} />
              <BoolPanelRow label="Instant Book" value={listing.instantBook} />
              <BoolPanelRow label="Allow Self Pickup" value={listing.allowSelfPickup} />
              <BoolPanelRow label="Require Verification" value={listing.requireVerification} />
              <BoolPanelRow label="Enable Delivery" value={listing.enableDelivery} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Reusable panel row ────────────────────────────────────────
function PanelRow({ label, value, valueClassName = 'text-[#101828]', icon = null }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-xs text-[#667085]">{label}</span>
      <span className={`text-xs font-semibold flex items-center gap-1 ${valueClassName}`}>
        {icon}
        {value}
      </span>
    </div>
  )
}

// ── Boolean panel row — shows Enabled/Disabled with check/x icon ──
function BoolPanelRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-xs text-[#667085]">{label}</span>
      <span className={`text-xs font-semibold flex items-center gap-1 ${value ? 'text-[#08B63E]' : 'text-[#98A2B3]'}`}>
        {value
          ? <CheckCircle2 className="w-3.5 h-3.5" />
          : <XCircle className="w-3.5 h-3.5" />}
        {value ? 'Enabled' : 'Disabled'}
      </span>
    </div>
  )
}