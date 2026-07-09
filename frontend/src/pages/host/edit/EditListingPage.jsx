// src/pages/host/edit/EditListingPage.jsx
import { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ChevronRight, Bold, Italic, List, AlignLeft, Link as LinkIcon,
  X, Plus, Star, Camera, Loader2, AlertCircle, LocateFixed,
} from 'lucide-react'
import { toast } from 'react-toastify'
import listingService from '../../../services/listingService'
import cloudinaryService from '../../../services/cloudinaryService'
import { getCurrentPosition } from '../../../hooks/useGeolocation'
import AddressPicker from '../../../components/address/AddressPicker'
import LocationPickerMap from '../../../components/location/LocationPickerMap'

const CLOUDINARY_FOLDER = 'listing_photos'

const CONDITIONS = [
  { value: 'LIKE_NEW',     label: 'Like New'     },
  { value: 'EXCELLENT',    label: 'Excellent'    },
  { value: 'GOOD',         label: 'Good'         },
  { value: 'FAIR',         label: 'Fair'         },
  { value: 'NEEDS_REPAIR', label: 'Needs Repair' },
]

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
  { value: '0', label: 'Same Day' },
  { value: '1', label: '1 Day'   },
  { value: '2', label: '2 Days'  },
  { value: '3', label: '3 Days'  },
  { value: '7', label: '1 Week'  },
]

export default function EditListingPage() {
  const { id }    = useParams()
  const navigate  = useNavigate()

  // ── Data loading state ─────────────────────────────────────
  const [form,        setForm]        = useState(null)
  const [categories,  setCategories]  = useState([])
  const [isLoading,   setIsLoading]   = useState(true)
  const [loadError,   setLoadError]   = useState(null)
  const [isSaving,    setIsSaving]    = useState(false)

  // ── "Use my current location" state ─────────────────────────
  const [isDetectingLocation, setIsDetectingLocation] = useState(false)

  // ── Fetch listing + categories in parallel ─────────────────
  const fetchData = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const [listing, cats] = await Promise.all([
        listingService.getMyListingById(id),
        listingService.getCategories(),
      ])
      setCategories(cats)

      // ── Map backend ListingResponse into the form shape this page uses ──
      setForm({
        id:                  listing.id,
        title:               listing.title,
        description:         listing.description,
        categoryId:          listing.categoryId,
        category:            listing.categoryName,
        categoryIcon:        listing.categoryIcon,
        brand:               listing.brand || '',
        model:               listing.model || '',
        condition:           listing.condition,
        whatsIncluded:       listing.whatsIncluded || '',
        specifications:      listing.specifications || '',

        pricePerDay:         listing.pricePerDay,
        securityDeposit:     listing.securityDeposit,
        cleaningFee:         listing.cleaningFee || 0,
        extraDayPrice:       listing.extraDayPrice || 0,
        minRentalDuration:   String(listing.minRentalDuration),
        maxRentalDuration:   String(listing.maxRentalDuration),
        advanceNotice:       String(listing.advanceNotice),

        // Pickup location is now a Saved Address reference — AddressPicker
        // fetches the host's full address list itself and highlights
        // whichever one matches this id, so only the id needs loading here.
        addressId: listing.addressId ?? null,

        // Exact GPS pin — independent of the address, preserved from the
        // existing listing so re-saving without touching location doesn't
        // silently wipe it.
        latitude:  listing.latitude  ?? null,
        longitude: listing.longitude ?? null,

        instantBook:          listing.instantBook,
        allowSelfPickup:      listing.allowSelfPickup,
        requireVerification:  listing.requireVerification,
        enableDelivery:       listing.enableDelivery,

        unavailableDates:    listing.unavailableDates || [],

        // images — existing Cloudinary images already uploaded.
        // Shape: { id, url, isPrimary, cloudinaryUrl, uploading, error }
        // 'url' is used for display (matches old dummy-data shape),
        // 'cloudinaryUrl' is always set since these are already-saved images.
        images: (listing.images || []).map((img) => ({
          id:            img.id,
          url:           img.imageUrl,
          cloudinaryUrl: img.imageUrl,
          isPrimary:     img.isPrimary,
          displayOrder:  img.displayOrder,
          uploading:     false,
          error:         null,
        })),

        rating:  4.8,  // Phase 3 — reviews module not built yet
        reviews: 0,    // Phase 3 — reviews module not built yet
      })
    } catch (err) {
      setLoadError(err?.response?.data?.message || 'Failed to load listing.')
    } finally {
      setIsLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  // ── Loading state ──────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="w-full flex items-center justify-center py-24">
        <Loader2 className="w-6 h-6 text-[#08B63E] animate-spin" />
      </div>
    )
  }

  // ── Error / not found state ─────────────────────────────────
  if (loadError || !form) {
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

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  const handleCategoryChange = (e) => {
    const cat = categories.find((c) => String(c.id) === e.target.value)
    setForm((f) => ({
      ...f,
      categoryId:   cat?.id   || f.categoryId,
      category:     cat?.name || f.category,
      categoryIcon: cat?.icon || f.categoryIcon,
    }))
  }

  // ── Saved Address selected via AddressPicker ─────────────────
  const handleSelectAddress = (address) => {
    setForm((f) => ({ ...f, addressId: address?.id ?? null }))
  }

  // ── "Use my current location" — pure browser GPS capture. No
  // reverse geocoding: the pickup address comes from AddressPicker,
  // entirely independent of these coordinates. ─────────────────────
  const handleDetectLocation = async () => {
    setIsDetectingLocation(true)
    try {
      const { latitude, longitude } = await getCurrentPosition()
      setForm((f) => ({ ...f, latitude, longitude }))
      toast.success('Location captured — drag the pin to fine-tune if needed.')
    } catch (err) {
      toast.error(
        err?.code === 1
          ? 'Location permission denied. Please drag the pin on the map manually.'
          : 'Could not detect your location. Please drag the pin on the map manually.'
      )
    } finally {
      setIsDetectingLocation(false)
    }
  }

  // Dragging (or tapping) the pin — just updates the exact coordinates.
  const handlePinMove = (lat, lng) => {
    setForm((f) => ({ ...f, latitude: lat, longitude: lng }))
  }

  // ── Build backend payload from form state ─────────────────
  // Matches UpdateListingRequest.java exactly
  const buildPayload = () => {
    const uploadedImages = form.images.filter((img) => img.cloudinaryUrl)
    const imageUrls = uploadedImages.map((img) => img.cloudinaryUrl)
    const primaryIndex = uploadedImages.findIndex((img) => img.isPrimary)

    return {
      title:           form.title,
      description:     form.description,
      categoryId:      Number(form.categoryId),
      brand:           form.brand || null,
      model:           form.model || null,
      condition:       form.condition,
      whatsIncluded:   form.whatsIncluded || null,
      specifications:  form.specifications || null,
      imageUrls,
      primaryImageIndex: primaryIndex >= 0 ? primaryIndex : 0,

      pricePerDay:      Number(form.pricePerDay),
      securityDeposit:  Number(form.securityDeposit),
      cleaningFee:      form.cleaningFee ? Number(form.cleaningFee) : 0,
      extraDayPrice:    form.extraDayPrice ? Number(form.extraDayPrice) : 0,

      minRentalDuration: Number(form.minRentalDuration),
      maxRentalDuration: Number(form.maxRentalDuration),
      advanceNotice:     Number(form.advanceNotice),
      instantBook:       !!form.instantBook,
      unavailableDates:  form.unavailableDates || [],

      // Pickup location — a Saved Address reference now, not free text.
      addressId: form.addressId,
      // Exact GPS pin, independent of the address.
      latitude:  form.latitude,
      longitude: form.longitude,

      allowSelfPickup:      !!form.allowSelfPickup,
      requireVerification:  !!form.requireVerification,
      enableDelivery:       !!form.enableDelivery,
    }
  }

  // ── Save changes — real API call ───────────────────────────
  const handleSave = async () => {
    // Basic guard — at least one uploaded image required
    const hasUploadedImage = form.images.some((img) => img.cloudinaryUrl)
    if (!hasUploadedImage) {
      toast.error('Please keep at least one photo on your listing.')
      return
    }
    if (!form.addressId) {
      toast.error('Please select a pickup address.')
      return
    }

    setIsSaving(true)
    try {
      const payload = buildPayload()
      await listingService.updateListing(form.id, payload)
      toast.success('Listing updated successfully!')
      navigate('/hosting/listings')
    } catch (err) {
      const message = err?.response?.data?.message || 'Failed to update listing. Please try again.'
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => navigate('/hosting/listings')

  // ── Photo management — upload new / remove existing ────────
  const addPhotos = (files) => {
    const remaining = 6 - form.images.length
    const toProcess = Array.from(files).slice(0, remaining)

    toProcess.forEach((file) => {
      if (!file.type.startsWith('image/')) return

      const previewUrl = URL.createObjectURL(file)
      const tempImage = {
        id: null,
        url: previewUrl,
        cloudinaryUrl: null,
        isPrimary: form.images.length === 0, // first image ever added is primary
        uploading: true,
        error: null,
        file,
      }

      setForm((f) => ({ ...f, images: [...f.images, tempImage] }))

      cloudinaryService.uploadImage(file, CLOUDINARY_FOLDER)
        .then((url) => {
          setForm((f) => {
            const images = [...f.images]
            // Find by matching the temp previewUrl since indices can shift
            const idx = images.findIndex((img) => img.url === previewUrl)
            if (idx !== -1) {
              images[idx] = { ...images[idx], url, cloudinaryUrl: url, uploading: false }
            }
            return { ...f, images }
          })
        })
        .catch((err) => {
          setForm((f) => {
            const images = [...f.images]
            const idx = images.findIndex((img) => img.url === previewUrl)
            if (idx !== -1) {
              images[idx] = { ...images[idx], uploading: false, error: err.message || 'Upload failed' }
            }
            return { ...f, images }
          })
        })
    })
  }

  const removeImage = (index) => {
    const img = form.images[index]
    if (img?.cloudinaryUrl) {
      cloudinaryService.deleteImage(img.cloudinaryUrl) // fire-and-forget
    }
    setForm((f) => {
      const images = f.images.filter((_, i) => i !== index)
      // If we removed the primary image, promote the new first image
      if (img?.isPrimary && images.length > 0) {
        images[0] = { ...images[0], isPrimary: true }
      }
      return { ...f, images }
    })
  }

  const setPrimaryImage = (index) => {
    setForm((f) => ({
      ...f,
      images: f.images.map((img, i) => ({ ...img, isPrimary: i === index })),
    }))
  }

  return (
    <div className="w-full space-y-5">

      {/* ── Breadcrumb ─────────────────────────────────── */}
      <div className="flex items-center gap-2">
        <Link to="/hosting/listings" className="text-sm font-semibold text-[#08B63E] hover:text-[#069A34] transition-colors">
          My Listings
        </Link>
        <ChevronRight className="w-4 h-4 text-[#98A2B3]" />
        <span className="text-sm font-semibold text-[#344054]">Edit Listing</span>
      </div>

      {/* ── Header ─────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#101828]">Edit Listing</h1>
          <p className="text-sm text-[#667085] mt-0.5">
            Update your listing details and keep your item information accurate.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleCancel} disabled={isSaving}
            className="h-[44px] px-5 border border-[#D0D5DD] rounded-xl text-sm font-semibold text-[#344054] bg-white hover:bg-[#F9FAFB] transition-colors disabled:opacity-50">
            Cancel
          </button>
          <button onClick={handleSave} disabled={isSaving}
            className="h-[44px] px-5 bg-[#08B63E] text-white text-sm font-bold rounded-xl hover:bg-[#069A34] transition-colors disabled:opacity-60 flex items-center gap-2">
            {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* ── Main grid: form (left) + photos/preview (right) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5">

        {/* ══════════════ LEFT COLUMN ══════════════ */}
        <div className="space-y-5">

          {/* ── Basic Information ───────────────────────── */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
            <h2 className="text-lg font-bold text-[#101828] mb-5">Basic Information</h2>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-semibold text-[#344054] mb-1.5">
                  Title <span className="text-[#F04438]">*</span>
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => update('title', e.target.value)}
                  className="w-full h-[44px] px-3.5 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#344054] mb-1.5">
                  Category <span className="text-[#F04438]">*</span>
                </label>
                <div className="relative">
                  <select
                    value={form.categoryId}
                    onChange={handleCategoryChange}
                    className="w-full h-[44px] pl-9 pr-8 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all appearance-none bg-white"
                  >
                    <option value="">Select a category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                    ))}
                  </select>
                  <GridIcon />
                  <ChevDown />
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mb-4">
              <label className="block text-sm font-semibold text-[#344054] mb-1.5">
                Description <span className="text-[#F04438]">*</span>
              </label>
              <div className="flex items-center gap-1 px-3 py-2 border border-b-0 border-[#D0D5DD] rounded-t-xl bg-[#F9FAFB]">
                {[Bold, Italic, List, AlignLeft, LinkIcon].map((Icon, i) => (
                  <button key={i} type="button" className="w-7 h-7 rounded-lg flex items-center justify-center text-[#667085] hover:bg-[#EAECF0] hover:text-[#344054] transition-colors">
                    <Icon className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
              <div className="relative">
                <textarea
                  value={form.description}
                  onChange={(e) => update('description', e.target.value)}
                  maxLength={1000}
                  rows={4}
                  className="w-full px-3.5 py-3 border border-[#D0D5DD] rounded-b-xl text-sm text-[#101828] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all resize-none"
                />
                <span className="absolute bottom-3 right-3 text-xs text-[#98A2B3]">
                  {form.description.length} / 1000
                </span>
              </div>
            </div>

            {/* Brand / Model / Condition */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#344054] mb-1.5">Brand</label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) => update('brand', e.target.value)}
                  className="w-full h-[44px] px-3.5 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#344054] mb-1.5">Model</label>
                <input
                  type="text"
                  value={form.model}
                  onChange={(e) => update('model', e.target.value)}
                  className="w-full h-[44px] px-3.5 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#344054] mb-1.5">
                  Condition <span className="text-[#F04438]">*</span>
                </label>
                <div className="relative">
                  <select
                    value={form.condition}
                    onChange={(e) => update('condition', e.target.value)}
                    className="w-full h-[44px] px-3.5 pr-8 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all appearance-none bg-white"
                  >
                    {CONDITIONS.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                  <ChevDown />
                </div>
              </div>
            </div>
          </div>

          {/* ── Item Details ────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
            <h2 className="text-lg font-bold text-[#101828] mb-5">Item Details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#344054] mb-1.5">What's Included</label>
                <textarea
                  placeholder="List items, accessories, extras..."
                  value={form.whatsIncluded}
                  onChange={(e) => update('whatsIncluded', e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-3 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all resize-none"
                />
                <p className="text-xs text-[#98A2B3] mt-1">Example: Charger, Battery, Case, Manual</p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#344054] mb-1.5">Item Specifications</label>
                <textarea
                  placeholder="Add key specifications (optional)"
                  value={form.specifications}
                  onChange={(e) => update('specifications', e.target.value)}
                  rows={3}
                  className="w-full px-3.5 py-3 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all resize-none"
                />
                <p className="text-xs text-[#98A2B3] mt-1">Example: 24MP, 4K Video, 18-55mm Lens</p>
              </div>
            </div>
          </div>

          {/* ── Pricing ──────────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
            <h2 className="text-lg font-bold text-[#101828] mb-5">Pricing</h2>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <PriceField label="Price per day" required value={form.pricePerDay} onChange={(v) => update('pricePerDay', v)} />
              <PriceField label="Security Deposit (Refundable)" required value={form.securityDeposit} onChange={(v) => update('securityDeposit', v)} />
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <PriceField label="Cleaning Fee (Optional)" value={form.cleaningFee} onChange={(v) => update('cleaningFee', v)} />
              <PriceField label="Additional Price for Extra Day (Optional)" value={form.extraDayPrice} onChange={(v) => update('extraDayPrice', v)} />
            </div>

            <div className="flex items-center gap-2.5 px-4 py-3 bg-[#F2FAF5] rounded-xl border border-[#C3EDD4]">
              <span className="text-[#08B63E]">🏷️</span>
              <p className="text-sm text-[#344054]">
                <span className="font-semibold">Tip:</span> Competitive pricing helps you get more bookings.
              </p>
            </div>
          </div>

          {/* ── Availability ─────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
            <h2 className="text-lg font-bold text-[#101828] mb-5">Availability</h2>

            <div className="grid grid-cols-3 gap-4 mb-5">
              <div>
                <label className="block text-sm font-semibold text-[#344054] mb-1.5">
                  Minimum Rental Duration <span className="text-[#F04438]">*</span>
                </label>
                <SelectField value={form.minRentalDuration} onChange={(v) => update('minRentalDuration', v)} options={MIN_DURATION_OPTIONS} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#344054] mb-1.5">
                  Maximum Rental Duration <span className="text-[#F04438]">*</span>
                </label>
                <SelectField value={form.maxRentalDuration} onChange={(v) => update('maxRentalDuration', v)} options={MAX_DURATION_OPTIONS} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#344054] mb-1.5">
                  Advance Notice (Before booking) <span className="text-[#F04438]">*</span>
                </label>
                <SelectField value={form.advanceNotice} onChange={(v) => update('advanceNotice', v)} options={ADVANCE_NOTICE_OPTIONS} />
              </div>
            </div>

            {/* Instant Book toggle */}
            <div className="flex items-center justify-between py-3 border-t border-[#F2F4F7] mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-[#344054]">Instant Book</p>
                  <InfoIcon />
                </div>
                <p className="text-xs text-[#667085] mt-0.5">Allow renters to book your item instantly without waiting for approval.</p>
              </div>
              <Toggle checked={form.instantBook} onChange={(v) => update('instantBook', v)} />
            </div>

            {/* Set Unavailable Dates */}
            <div className="border-t border-[#F2F4F7] pt-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-[#344054]">Set Unavailable Dates</p>
                  <InfoIcon />
                </div>
                <button className="flex items-center gap-1.5 px-3 py-1.5 border border-[#D0D5DD] rounded-lg text-sm font-semibold text-[#344054] hover:bg-[#F9FAFB] transition-colors">
                  <Plus className="w-3.5 h-3.5 text-[#08B63E]" /> Add Dates
                </button>
              </div>
              <p className="text-xs text-[#667085] mb-3">Add dates when your item is not available for rent.</p>

              {form.unavailableDates.length === 0 ? (
                <div className="flex items-center gap-3 p-4 bg-[#F9FAFB] rounded-xl border border-[#EAECF0]">
                  <div className="w-10 h-10 rounded-xl bg-[#EAECF0] flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5 text-[#98A2B3]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#344054]">No unavailable dates added</p>
                    <p className="text-xs text-[#667085]">Your item will be available for all selected dates.</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {form.unavailableDates.map((d) => (
                    <span key={d} className="inline-flex items-center gap-1.5 text-xs font-medium bg-[#FFF3F2] text-[#F04438] px-2.5 py-1 rounded-lg">
                      {d}
                      <button onClick={() => update('unavailableDates', form.unavailableDates.filter((x) => x !== d))}>
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Pickup Address ───────────────────────────── */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
            <h2 className="text-lg font-bold text-[#101828] mb-1">Pickup Address</h2>
            <p className="text-sm text-[#667085] mb-5">
              Select one of your saved addresses as this listing's pickup point. Renters will
              see this full address once their booking is confirmed.
            </p>

            <AddressPicker
              selectedAddressId={form.addressId}
              onSelect={handleSelectAddress}
            />
          </div>

          {/* ── Exact GPS Pin ─────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
            <div className="flex items-start justify-between gap-3 mb-1">
              <div>
                <h2 className="text-lg font-bold text-[#101828]">Exact Pickup Point</h2>
                <p className="text-sm text-[#667085]">
                  Pin the exact GPS spot renters should navigate to.
                </p>
              </div>
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={isDetectingLocation}
                className="flex items-center gap-1.5 h-9 px-3.5 shrink-0 border border-[#D0D5DD] rounded-lg text-xs font-semibold text-[#344054] hover:bg-[#F9FAFB] transition-colors disabled:opacity-60 whitespace-nowrap"
              >
                {isDetectingLocation ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <LocateFixed className="w-3.5 h-3.5 text-[#08B63E]" />
                )}
                {isDetectingLocation ? 'Detecting…' : 'Use my current location'}
              </button>
            </div>

            <div className="mt-4">
              <LocationPickerMap
                latitude={form.latitude}
                longitude={form.longitude}
                onPositionChange={handlePinMove}
                height={220}
              />
            </div>

            {form.latitude !== null ? (
              <p className="mt-2 text-xs text-[#08B63E] font-medium">
                ✓ Exact pickup point captured — drag the pin if it's not quite right
              </p>
            ) : (
              <p className="mt-2 text-xs text-[#F79009] font-medium">
                ⚠ Use "Use my current location" or drag the pin above so renters can navigate here precisely
              </p>
            )}
          </div>

          {/* ── Settings ─────────────────────────────────── */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-6">
            <h2 className="text-lg font-bold text-[#101828] mb-1">Settings</h2>
            <p className="text-sm text-[#667085] mb-5">Choose preferences for your listing.</p>

            <div className="grid grid-cols-2 gap-4">
              {[
                { key: 'instantBook',         label: 'Instant Book',          desc: 'Allow renters to book instantly without waiting for approval.' },
                { key: 'allowSelfPickup',     label: 'Allow Self Pickup',     desc: 'Allow renters to pick up the item themselves.' },
                { key: 'requireVerification', label: 'Require Verification', desc: 'Require ID verification for renters.' },
                { key: 'enableDelivery',      label: 'Enable Delivery',      desc: 'Offer delivery for this item.' },
              ].map(({ key, label, desc }) => (
                <div key={key} className="p-4 border border-[#EAECF0] rounded-xl flex flex-col gap-3 hover:border-[#C3EDD4] transition-colors">
                  <div className="flex items-center gap-1.5">
                    <p className="text-sm font-semibold text-[#344054]">{label}</p>
                    <InfoIcon />
                  </div>
                  <p className="text-xs text-[#667085] leading-relaxed">{desc}</p>
                  <Toggle checked={!!form[key]} onChange={(v) => update(key, v)} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ══════════════ RIGHT COLUMN ══════════════ */}
        <div className="space-y-5">

          {/* Listing Photos */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
            <h3 className="text-sm font-bold text-[#101828] mb-1">Listing Photos</h3>
            <p className="text-xs text-[#667085] mb-3">Add clear photos to attract more renters.</p>

            <div className="grid grid-cols-3 gap-2">
              {form.images.map((img, i) => (
                <div key={i} className="relative aspect-square group">
                  <img
                    src={img.url}
                    alt={`Photo ${i + 1}`}
                    onClick={() => !img.uploading && setPrimaryImage(i)}
                    className={`w-full h-full object-cover rounded-lg border border-[#EAECF0] cursor-pointer ${
                      img.uploading ? 'opacity-50' : ''
                    }`}
                  />

                  {img.uploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/10 rounded-lg">
                      <Loader2 className="w-4 h-4 text-white animate-spin" />
                    </div>
                  )}

                  {img.error && !img.uploading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-[#FFF3F2]/90 rounded-lg border border-[#F04438]">
                      <AlertCircle className="w-4 h-4 text-[#F04438]" />
                    </div>
                  )}

                  {img.isPrimary && !img.uploading && (
                    <span className="absolute top-1 left-1 text-[9px] font-bold bg-[#08B63E] text-white px-1.5 py-0.5 rounded-full leading-none">Main</span>
                  )}

                  {!img.uploading && (
                    <button onClick={(e) => { e.stopPropagation(); removeImage(i) }}
                      className="absolute top-1 right-1 w-5 h-5 bg-white rounded-full shadow flex items-center justify-center border border-[#EAECF0] hover:bg-[#FFF3F2] transition-colors">
                      <X className="w-3 h-3 text-[#475467]" />
                    </button>
                  )}
                </div>
              ))}
              {form.images.length < 6 && (
                <label className="aspect-square rounded-lg border-2 border-dashed border-[#D0D5DD] flex flex-col items-center justify-center gap-1 hover:border-[#08B63E] hover:bg-[#F2FAF5] transition-colors cursor-pointer">
                  <Plus className="w-4 h-4 text-[#98A2B3]" />
                  <span className="text-[10px] font-semibold text-[#98A2B3]">Add Photo</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={(e) => { addPhotos(e.target.files); e.target.value = '' }}
                  />
                </label>
              )}
            </div>
            <p className="text-xs text-[#98A2B3] mt-3 text-center">Click a photo to set it as Main</p>
          </div>

          {/* Listing Preview */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
            <h3 className="text-sm font-bold text-[#101828] mb-3">Listing Preview</h3>
            <div className="flex gap-3">
              <img src={form.images[0]?.url} alt={form.title} className="w-16 h-16 rounded-xl object-cover shrink-0 border border-[#EAECF0] bg-[#F2F4F7]" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#101828] truncate">{form.title}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Camera className="w-3 h-3 text-[#98A2B3]" />
                  <span className="text-xs text-[#667085]">{form.category}</span>
                </div>
                <div className="flex items-center gap-1 mt-1">
                  <Star className="w-3 h-3 text-[#F79009] fill-[#F79009]" />
                  <span className="text-xs font-semibold text-[#344054]">{form.rating} ({form.reviews}) reviews</span>
                </div>
                <p className="text-sm font-bold text-[#101828] mt-1">
                  ₹{Number(form.pricePerDay).toLocaleString('en-IN')} <span className="text-xs font-normal text-[#667085]">/ day</span>
                </p>
              </div>
            </div>
          </div>

          {/* Tips */}
          <div className="bg-[#F2FAF5] rounded-2xl border border-[#C3EDD4] p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center">
                <span className="text-[#08B63E] text-xs">💡</span>
              </div>
              <h3 className="text-sm font-bold text-[#101828]">Tips</h3>
            </div>
            <ul className="space-y-1.5">
              {['Use high quality images', 'Write clear and honest description', 'Set competitive pricing', 'Add all important details'].map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-xs text-[#344054]">
                  <span className="text-[#08B63E] mt-0.5">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ── Bottom Save Bar (sticky, mirrors top buttons) ── */}
      <div className="flex items-center justify-end gap-3 pt-2 pb-6">
        <button onClick={handleCancel} disabled={isSaving}
          className="h-[44px] px-5 border border-[#D0D5DD] rounded-xl text-sm font-semibold text-[#344054] bg-white hover:bg-[#F9FAFB] transition-colors disabled:opacity-50">
          Cancel
        </button>
        <button onClick={handleSave} disabled={isSaving}
          className="h-[44px] px-6 bg-[#08B63E] text-white text-sm font-bold rounded-xl hover:bg-[#069A34] transition-colors disabled:opacity-60 flex items-center gap-2">
          {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────

function PriceField({ label, value, onChange, required }) {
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
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-[44px] pl-8 pr-3.5 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all"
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
      <ChevDown />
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

function InfoIcon() {
  return (
    <span className="w-3.5 h-3.5 rounded-full bg-[#F2F4F7] flex items-center justify-center cursor-help shrink-0">
      <span className="text-[9px] font-bold text-[#667085]">?</span>
    </span>
  )
}

function ChevDown() {
  return (
    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
      <svg className="w-4 h-4 text-[#98A2B3]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path d="M6 9l6 6 6-6" />
      </svg>
    </div>
  )
}

function GridIcon() {
  return (
    <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
      <svg className="w-4 h-4 text-[#98A2B3]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    </div>
  )
}