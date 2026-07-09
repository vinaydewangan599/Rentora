// src/pages/host/ReviewsRatingsPage.jsx

import { useState, useEffect } from 'react'
import { Star, Package, ChevronLeft, AlertCircle } from 'lucide-react'
import listingService from '../../services/listingService'
import reviewService from '../../services/reviewService'

function formatDateLabel(dateStr) {
  if (!dateStr) return null
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

function Avatar({ url, name }) {
  if (url) return <img src={url} alt={name} className="w-9 h-9 rounded-full object-cover" />
  const initial = name ? name.charAt(0).toUpperCase() : '?'
  return (
    <div className="w-9 h-9 rounded-full bg-[#08B63E] text-white flex items-center justify-center text-[13px] font-bold">
      {initial}
    </div>
  )
}

export default function ReviewsRatingsPage() {
  const [listings, setListings] = useState([])
  const [loadingListings, setLoadingListings] = useState(true)
  const [error, setError] = useState(null)

  const [selectedListing, setSelectedListing] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loadingReviews, setLoadingReviews] = useState(false)

  useEffect(() => {
    let isMounted = true
    listingService.getMyListings()
      .then((data) => { if (isMounted) setListings(data) })
      .catch((err) => {
        console.error('Failed to fetch listings:', err)
        if (isMounted) setError("We couldn't load your listings right now.")
      })
      .finally(() => { if (isMounted) setLoadingListings(false) })
    return () => { isMounted = false }
  }, [])

  const handleSelectListing = (listing) => {
    setSelectedListing(listing)
    setLoadingReviews(true)
    reviewService.getReviewsForHostListing(listing.id)
      .then(setReviews)
      .catch((err) => {
        console.error('Failed to fetch reviews:', err)
        setReviews([])
      })
      .finally(() => setLoadingReviews(false))
  }

  if (loadingListings) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => <div key={i} className="bg-[#F2F4F7] rounded-2xl h-[90px] animate-pulse" />)}
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-10 text-center">
        <AlertCircle className="w-8 h-8 text-[#F79009] mx-auto mb-3" />
        <p className="text-[14px] font-semibold text-[#344054]">{error}</p>
      </div>
    )
  }

  if (selectedListing) {
    return (
      <div>
        <button
          onClick={() => { setSelectedListing(null); setReviews([]) }}
          className="flex items-center gap-1.5 text-[13px] font-semibold text-[#08B63E] hover:underline mb-4"
        >
          <ChevronLeft className="w-4 h-4" /> Back to all listings
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-14 h-14 rounded-xl bg-[#F2F4F7] flex items-center justify-center overflow-hidden shrink-0 border border-[#EAECF0]">
            {selectedListing.primaryImageUrl ? (
              <img src={selectedListing.primaryImageUrl} alt={selectedListing.title} className="w-full h-full object-cover" />
            ) : (
              <Package className="w-5 h-5 text-[#D0D5DD]" />
            )}
          </div>
          <div>
            <h1 className="text-[18px] font-extrabold text-[#101828]">{selectedListing.title}</h1>
            <p className="text-[13px] text-[#667085]">{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
          </div>
        </div>

        {loadingReviews ? (
          <div className="space-y-3">
            {[1, 2].map((i) => <div key={i} className="bg-[#F2F4F7] rounded-2xl h-[90px] animate-pulse" />)}
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-10 text-center">
            <Star className="w-8 h-8 text-[#D0D5DD] mx-auto mb-3" />
            <p className="text-[14px] font-semibold text-[#344054] mb-1">No reviews yet</p>
            <p className="text-[13px] text-[#667085]">Reviews from renters will show up here once this listing has completed bookings.</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5 space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="pb-4 border-b border-[#F2F4F7] last:border-0 last:pb-0">
                <div className="flex items-start gap-3 mb-2">
                  <Avatar url={review.renterProfilePictureUrl} name={review.renterName} />
                  <div className="flex-1">
                    <p className="text-[13px] font-bold text-[#101828]">{review.renterName}</p>
                    <div className="flex items-center gap-1.5">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'fill-[#F79009] text-[#F79009]' : 'text-[#D0D5DD]'}`} />
                        ))}
                      </div>
                      <span className="text-[11px] text-[#98A2B3]">{formatDateLabel(review.createdAt)}</span>
                    </div>
                  </div>
                </div>
                {review.comment && <p className="text-[13px] text-[#475467] leading-relaxed">{review.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-[22px] font-extrabold text-[#101828] mb-1">Reviews & Ratings</h1>
      <p className="text-[14px] text-[#667085] mb-6">See how renters are rating each of your listings.</p>

      {listings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAECF0] p-10 text-center">
          <Package className="w-8 h-8 text-[#D0D5DD] mx-auto mb-3" />
          <p className="text-[14px] font-semibold text-[#344054]">No listings yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((listing) => (
            <button
              key={listing.id}
              onClick={() => handleSelectListing(listing)}
              className="w-full flex items-center gap-4 bg-white border border-[#EAECF0] rounded-2xl p-4 hover:border-[#08B63E] hover:shadow-sm transition-all text-left"
            >
              <div className="w-14 h-14 rounded-xl bg-[#F2F4F7] flex items-center justify-center overflow-hidden shrink-0 border border-[#EAECF0]">
                {listing.primaryImageUrl ? (
                  <img src={listing.primaryImageUrl} alt={listing.title} className="w-full h-full object-cover" />
                ) : (
                  <Package className="w-5 h-5 text-[#D0D5DD]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-bold text-[#101828] truncate">{listing.title}</p>
                <p className="text-[12px] text-[#667085]">₹{listing.pricePerDay}/day</p>
              </div>
              <div className="text-right shrink-0">
                {listing.reviewCount > 0 ? (
                  <p className="flex items-center justify-end gap-1 text-[14px] font-bold text-[#101828]">
                    <Star className="w-4 h-4 fill-[#F79009] text-[#F79009]" />
                    {listing.averageRating?.toFixed(1)}
                  </p>
                ) : (
                  <p className="text-[13px] font-semibold text-[#98A2B3]">New</p>
                )}
                <p className="text-[11px] text-[#98A2B3]">{listing.reviewCount || 0} review{listing.reviewCount !== 1 ? 's' : ''}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}