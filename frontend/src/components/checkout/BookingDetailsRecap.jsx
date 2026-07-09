// src/components/checkout/BookingDetailsRecap.jsx

import { useNavigate } from "react-router-dom";
import { Calendar, Package, MapPin } from "lucide-react";

function formatDateLabel(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Step 1 — read-only recap of what was already selected on
 * ListingDetailPage (dates, times, listing). "Edit Dates" sends the
 * renter back to the listing page rather than allowing inline edits
 * here, since the date/time pickers already live there and duplicating
 * them would mean two places that can drift out of sync.
 */
export default function BookingDetailsRecap({ listing, checkInDate, checkOutDate, pickupTime, dropoffTime, days, stepNumber }) {
  const navigate = useNavigate();
  const image = listing.images?.[0]?.imageUrl || null;

  return (
    <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#101828]">
          <Calendar className="w-4 h-4 text-[#08B63E]" />
          {stepNumber}. Booking Details
        </h2>
        <button
          onClick={() => navigate(`/listing/${listing.id}`)}
          className="h-8 px-3 border border-[#EAECF0] text-[#344054] text-[12px] font-bold rounded-lg hover:bg-[#F9FAFB] transition-colors"
        >
          Edit Dates
        </button>
      </div>

      <div className="flex items-start gap-3 mb-4">
        <div className="w-20 h-16 rounded-xl bg-[#F2F4F7] flex items-center justify-center overflow-hidden shrink-0">
          {image ? (
            <img src={image} alt={listing.title} className="w-full h-full object-cover" />
          ) : (
            <Package className="w-6 h-6 text-[#D0D5DD]" />
          )}
        </div>
        <div>
          <p className="text-[15px] font-bold text-[#101828]">{listing.title}</p>
          <p className="text-[12px] text-[#667085]">
            {[listing.condition, listing.fuelType, listing.seatingCapacity ? `${listing.seatingCapacity} Seater` : null]
              .filter(Boolean)
              .join(" • ")}
          </p>
          {listing.pickupLocation && (
            <p className="flex items-center gap-1 text-[12px] text-[#667085] mt-0.5">
              <MapPin className="w-3 h-3" /> {listing.pickupLocation}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="border border-[#EAECF0] rounded-lg px-3 py-2">
          <p className="text-[10px] text-[#98A2B3] mb-0.5">Pick-up</p>
          <p className="text-[13px] font-semibold text-[#344054]">{formatDateLabel(checkInDate)}</p>
          <p className="text-[12px] text-[#667085]">{pickupTime}</p>
        </div>
        <div className="border border-[#EAECF0] rounded-lg px-3 py-2">
          <p className="text-[10px] text-[#98A2B3] mb-0.5">Drop-off</p>
          <p className="text-[13px] font-semibold text-[#344054]">{formatDateLabel(checkOutDate)}</p>
          <p className="text-[12px] text-[#667085]">{dropoffTime}</p>
        </div>
      </div>

      <span className="inline-block mt-3 text-[12px] font-semibold text-[#08B63E] bg-[#F2FAF5] px-2.5 py-1 rounded-full">
        {days} Day{days > 1 ? "s" : ""}
      </span>
    </div>
  );
}