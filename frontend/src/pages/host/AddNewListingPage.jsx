// src/pages/host/AddNewListingPage.jsx
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { ChevronRight, PartyPopper } from 'lucide-react'

import StepProgressBar   from './components/StepProgressBar'
import PhotoUploader         from './components/PhotoUploader'
import ListingPreviewCard    from './components/ListingPreviewCard'
import Step1BasicInfo        from './steps/Step1BasicInfo'
import Step2Pricing          from './steps/Step2Pricing'
import Step3Location         from './steps/Step3Location'
import Step4Review           from './steps/Step4Review'

import {
  goToStep,
  addImage,
  removeImage,
  updateImage,
  resetListing,
} from '../../store/slices/listingSlice'

export default function AddNewListingPage() {
  const dispatch    = useDispatch()
  const currentStep = useSelector((s) => s.listing.currentStep)
  const formData    = useSelector((s) => s.listing.formData)
  const isPublished = useSelector((s) => s.listing.isPublished)

  // Reset form when leaving the page
  useEffect(() => {
    return () => {
      // Intentionally NOT resetting on unmount so user
      // can navigate away and come back without losing data.
      // Reset happens only after successful publish.
    }
  }, [])

  // ── Success screen ────────────────────────────────────────
  if (isPublished) {
    return (
      <div className="w-full flex items-center justify-center py-12 bg-[#F9FAFB]">
        <div className="text-center max-w-md px-6 w-full">
          <div className="w-20 h-20 bg-[#F2FAF5] rounded-full flex items-center justify-center mx-auto mb-5">
            <PartyPopper className="w-10 h-10 text-[#08B63E]" />
          </div>
          <h2 className="text-2xl font-bold text-[#101828] mb-2">
            Listing Published! 🎉
          </h2>
          <p className="text-[#667085] mb-6">
            Your listing is now live and visible to thousands of renters on Rentora.
          </p>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => dispatch(resetListing())}
              className="w-full h-[44px] bg-[#08B63E] text-white font-bold rounded-xl hover:bg-[#069A34] transition-colors"
            >
              Add Another Listing
            </button>
            <Link
              to="/hosting/listings"
              className="w-full h-[44px] border border-[#D0D5DD] text-[#344054] font-semibold rounded-xl hover:bg-[#F9FAFB] transition-colors flex items-center justify-center"
            >
              View My Listings
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full flex flex-col lg:flex-row gap-6">

      {/* ── Left Content Column ──────────────────────────────────── */}
      <div className="flex-1 min-w-0">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-3">
          <Link
            to="/hosting/listings"
            className="text-sm font-semibold text-[#08B63E] hover:text-[#069A34] transition-colors"
          >
            My Listings
          </Link>
          <ChevronRight className="w-4 h-4 text-[#98A2B3]" />
          <span className="text-sm font-semibold text-[#344054]">Add New Listing</span>
        </div>

        {/* Page title */}
        <h1 className="text-2xl font-bold text-[#101828] mb-1">Add New Listing</h1>
        <p className="text-sm text-[#667085] mb-6">
          {currentStep === 4
            ? 'Review all details before publishing your listing.'
            : 'Fill in the details below to list your item and start earning.'}
        </p>

        {/* Step progress bar */}
        <div className="mb-8 w-full">
          <StepProgressBar
            currentStep={currentStep}
            onStepClick={(step) => dispatch(goToStep(step))}
          />
        </div>

        {/* ── Step Form Segment ─────────────────────────────── */}
        <div className="w-full bg-white rounded-2xl border border-[#EAECF0] p-6">
          {currentStep === 1 && <Step1BasicInfo />}
          {currentStep === 2 && <Step2Pricing   />}
          {currentStep === 3 && <Step3Location  />}
          {currentStep === 4 && <Step4Review    />}
        </div>
      </div>

      {/* ── Right Column Panel ────────────────────────────────── */}
      <div className="w-full lg:w-[320px] shrink-0 space-y-4">

        {/* Photo uploader — only on step 1 */}
        {currentStep === 1 && (
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-4">
            <h3 className="text-sm font-bold text-[#101828] mb-1">Item Photos</h3>
            <p className="text-xs text-[#667085] mb-3">Add clear photos to attract more renters.</p>
            <PhotoUploader
              images={formData.images}
              onAdd={(img) => dispatch(addImage(img))}
              onUpdate={(index, fields) => dispatch(updateImage({ index, fields }))}
              onRemove={(i) => dispatch(removeImage(i))}
            />
          </div>
        )}

        {/* Listing preview card — visible on all steps */}
        <ListingPreviewCard
          formData={formData}
          currentStep={currentStep}
        />
      </div>
    </div>
  )
}