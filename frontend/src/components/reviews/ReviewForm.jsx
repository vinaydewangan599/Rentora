// src/components/reviews/ReviewForm.jsx

import { useState } from "react";
import { Star, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import reviewService from "../../services/reviewService";

/**
 * Shown on BookingDetailPage only when booking.status === 'COMPLETED'
 * and no review exists yet for this booking (caller is responsible for
 * that check — this component always renders the form, it doesn't
 * self-guard against double-submission across page loads).
 *
 * onSubmitted(review) lets the parent page swap this form out for a
 * "thanks, here's what you submitted" display without a full refetch.
 */
export default function ReviewForm({ bookingId, onSubmitted }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Please select a star rating.");
      return;
    }
    setIsSubmitting(true);
    try {
      const review = await reviewService.createReview({ bookingId, rating, comment: comment || null });
      toast.success("Thanks for your review!");
      onSubmitted?.(review);
    } catch (err) {
      console.error("Failed to submit review:", err);
      toast.error(err?.response?.data?.message || "Couldn't submit your review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
      <h2 className="text-[15px] font-bold text-[#101828] mb-1">Rate your experience</h2>
      <p className="text-[13px] text-[#667085] mb-4">How was this rental? Your review helps other renters.</p>

      <div className="flex items-center gap-1 mb-4">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            className="p-0.5"
          >
            <Star
              className={`w-7 h-7 transition-colors ${
                star <= (hoverRating || rating) ? "fill-[#F79009] text-[#F79009]" : "text-[#D0D5DD]"
              }`}
            />
          </button>
        ))}
        {rating > 0 && <span className="text-[13px] font-semibold text-[#344054] ml-2">{rating}/5</span>}
      </div>

      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value.slice(0, 2000))}
        placeholder="Share details about the item, the host, or your overall experience (optional)"
        rows={3}
        className="w-full border border-[#EAECF0] rounded-lg px-3 py-2 text-[13px] text-[#344054] outline-none focus:border-[#08B63E] resize-none mb-3"
      />

      <button
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="flex items-center gap-1.5 h-10 px-5 bg-[#08B63E] hover:bg-[#069A34] disabled:opacity-60 text-white text-sm font-bold rounded-xl transition-colors"
      >
        {isSubmitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</> : "Submit Review"}
      </button>
    </div>
  );
}