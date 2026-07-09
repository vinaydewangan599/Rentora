// src/pages/checkout/BookingSuccessPage.jsx

import { useLocation, useNavigate, Link } from "react-router-dom";
import { CheckCircle2, Package, ArrowRight, ListChecks } from "lucide-react";

function formatDateLabel(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Reads the freshly-created booking from navigation state (set by
 * PaymentPage right after bookingService.createBooking() succeeds).
 * If state is missing — direct visit, refresh, back/forward navigation
 * after the fact — there's no specific booking to show, so this
 * redirects to MyBookingsPage rather than rendering a broken success
 * screen for a booking that may or may not exist anymore.
 */
export default function BookingSuccessPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const booking = location.state?.booking;

  if (!booking) {
    navigate("/my-bookings", { replace: true });
    return null;
  }

  const isPending = booking.status === "PENDING";

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4 py-12">
      <div className="max-w-[480px] w-full">

        <div className="bg-white rounded-2xl border border-[#EAECF0] p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-[#F2FAF5] flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-9 h-9 text-[#08B63E]" />
          </div>

          <h1 className="text-[22px] font-extrabold text-[#101828] mb-2">
            {isPending ? "Booking Requested!" : "Booking Confirmed!"}
          </h1>
          <p className="text-[14px] text-[#667085] mb-6">
            {isPending
              ? "Thanks for booking with Rentora. The host will review your details and confirm shortly."
              : "Thanks for booking with Rentora. Your rental is all set — get ready for pick-up!"}
          </p>

          <div className="bg-[#F9FAFB] rounded-xl p-4 mb-6 text-left">
            <p className="text-[11px] text-[#98A2B3] mb-3">Booking ID: #{booking.id}</p>

            <div className="flex items-center gap-3 mb-3">
              <div className="w-14 h-11 rounded-lg bg-[#F2F4F7] flex items-center justify-center overflow-hidden shrink-0">
                {booking.listingImageUrl ? (
                  <img src={booking.listingImageUrl} alt={booking.listingTitle} className="w-full h-full object-cover" />
                ) : (
                  <Package className="w-5 h-5 text-[#D0D5DD]" />
                )}
              </div>
              <div>
                <p className="text-[14px] font-bold text-[#101828]">{booking.listingTitle}</p>
                <p className="text-[12px] text-[#667085]">
                  {formatDateLabel(booking.checkInDate)} – {formatDateLabel(booking.checkOutDate)}
                </p>
              </div>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-[#EAECF0]">
              <span className="text-[13px] font-semibold text-[#344054]">Total Amount</span>
              <span className="text-[16px] font-extrabold text-[#101828]">₹{booking.totalAmount?.toLocaleString()}</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <Link
              to={`/my-bookings/${booking.id}`}
              className="flex items-center justify-center gap-1.5 w-full h-11 bg-[#08B63E] hover:bg-[#069A34] text-white text-sm font-bold rounded-xl transition-colors"
            >
              View Booking Details <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/my-bookings"
              className="flex items-center justify-center gap-1.5 w-full h-11 border border-[#EAECF0] text-[#344054] text-sm font-bold rounded-xl hover:bg-[#F9FAFB] transition-colors"
            >
              <ListChecks className="w-4 h-4" /> Go to My Bookings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}