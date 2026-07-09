// src/components/reviews/ReviewsList.jsx

import { useState, useEffect } from "react";
import { Star } from "lucide-react";
import reviewService from "../../services/reviewService";

function formatDateLabel(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function Avatar({ url, name }) {
  if (url) return <img src={url} alt={name} className="w-9 h-9 rounded-full object-cover" />;
  const initial = name ? name.charAt(0).toUpperCase() : "?";
  return (
    <div className="w-9 h-9 rounded-full bg-[#08B63E] text-white flex items-center justify-center text-[13px] font-bold">
      {initial}
    </div>
  );
}

/**
 * Replaces ListingDetailPage's old MOCK_RATING/MOCK_REVIEW_COUNT
 * card-with-no-reviews block. averageRating/reviewCount are passed in
 * from the listing object itself (ListingResponse now returns real
 * values), so this component only needs to fetch the actual review
 * list separately — avoids ListingDetailPage needing a second round
 * trip just to get the count it already has.
 */
export default function ReviewsList({ listingId, averageRating, reviewCount }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    reviewService.getReviewsForListing(listingId)
      .then((data) => { if (isMounted) setReviews(data); })
      .catch((err) => console.error("Failed to fetch reviews:", err))
      .finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, [listingId]);

  const visibleReviews = expanded ? reviews : reviews.slice(0, 3);
  const hasReviews = reviewCount > 0;

  return (
    <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[13px] font-bold text-[#101828]">Reviews ({reviewCount})</p>
      </div>

      {!hasReviews ? (
        <div className="text-center py-6">
          <Star className="w-7 h-7 text-[#D0D5DD] mx-auto mb-2" />
          <p className="text-[13px] font-semibold text-[#344054]">No reviews yet</p>
          <p className="text-[12px] text-[#667085]">Be the first to book and leave one.</p>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4 mb-4 pb-4 border-b border-[#F2F4F7]">
            <div>
              <p className="text-[32px] font-extrabold text-[#101828] leading-none">{averageRating?.toFixed(1)}</p>
              <div className="flex items-center gap-0.5 mt-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${i < Math.round(averageRating) ? "fill-[#F79009] text-[#F79009]" : "text-[#D0D5DD]"}`}
                  />
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => <div key={i} className="h-16 bg-[#F2F4F7] rounded-lg animate-pulse" />)}
            </div>
          ) : (
            <div className="space-y-4">
              {visibleReviews.map((review) => (
                <div key={review.id} className="pb-4 border-b border-[#F2F4F7] last:border-0 last:pb-0">
                  <div className="flex items-start gap-3 mb-2">
                    <Avatar url={review.renterProfilePictureUrl} name={review.renterName} />
                    <div className="flex-1">
                      <p className="text-[13px] font-bold text-[#101828]">{review.renterName}</p>
                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-3 h-3 ${i < review.rating ? "fill-[#F79009] text-[#F79009]" : "text-[#D0D5DD]"}`} />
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

          {reviews.length > 3 && (
            <button
              onClick={() => setExpanded((p) => !p)}
              className="text-[12px] font-semibold text-[#08B63E] hover:underline mt-3"
            >
              {expanded ? "Show less" : `Show all ${reviews.length} reviews`}
            </button>
          )}
        </>
      )}
    </div>
  );
}