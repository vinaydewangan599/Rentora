// src/pages/bookings/BookingDetailPage.jsx

import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ChevronRight, Calendar, MapPin, Package, Truck,
  AlertCircle, IdCard, FileText, HelpCircle, Phone, Star,
  Mail, Navigation, Lock,
} from "lucide-react";
import { toast } from "react-toastify";
import bookingService from "../../services/bookingService";
import reviewService from "../../services/reviewService";
import ReviewForm from "../../components/reviews/ReviewForm";

const STATUS_STYLES = {
  PENDING:   "bg-[#FFF7E6] text-[#B54708]",
  CONFIRMED: "bg-[#F2FAF5] text-[#08B63E]",
  ONGOING:   "bg-[#EFF8FF] text-[#175CD3]",
  COMPLETED: "bg-[#F2F4F7] text-[#344054]",
  CANCELLED: "bg-[#FEF3F2] text-[#B42318]",
};

const STATUS_LABELS = {
  PENDING: "Pending Confirmation",
  CONFIRMED: "Upcoming",
  ONGOING: "Ongoing",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

// Statuses at which the backend actually populates hostEmail/hostPhone/
// pickup* on BookingResponse (see BookingService.toResponse()'s
// CONTACT_VISIBLE_STATUSES gate) — kept in sync with that server-side
// list purely so the UI's "why is this locked" copy matches reality.
// This is NOT itself a security boundary — the real enforcement is
// server-side; this only decides which UI to render.
const CONTACT_VISIBLE_STATUSES = ["CONFIRMED", "ONGOING", "COMPLETED"];

function formatDateLabel(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric", weekday: "short" });
}

/**
 * Visual structure (breadcrumb, hero card, two-panel info grid, footer
 * help bar) follows the reference design, but fields are mapped to what
 * Rentora's Booking entity actually stores — day-based pricePerDay
 * rental rather than monthly rent, deliveryMethod instead of guest
 * count, no amenities/house-rules/payment-history tables since those
 * don't exist in this schema. A real Payment History table would
 * require a separate Payment entity that doesn't exist yet — this page
 * shows the single total/coupon breakdown we do have instead of
 * inventing a payment ledger.
 */
export default function BookingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [existingReview, setExistingReview] = useState(null);
  const [checkingReview, setCheckingReview] = useState(false);

  useEffect(() => {
    let isMounted = true;
    bookingService.getBookingById(id)
      .then((data) => {
        if (!isMounted) return;
        setBooking(data);
        if (data.status === "COMPLETED") {
          setCheckingReview(true);
          reviewService.getReviewForBooking(data.id)
            .then((review) => { if (isMounted) setExistingReview(review); })
            .catch((err) => console.error("Failed to check existing review:", err))
            .finally(() => { if (isMounted) setCheckingReview(false); });
        }
      })
      .catch((err) => {
        console.error("Failed to fetch booking:", err);
        if (isMounted) setError("This booking couldn't be found.");
      })
      .finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, [id]);

  const handleCancel = async () => {
    try {
      const updated = await bookingService.cancelBooking(id);
      setBooking(updated);
      toast.success("Booking cancelled.");
    } catch (err) {
      console.error("Failed to cancel booking:", err);
      toast.error(err?.response?.data?.message || "Couldn't cancel this booking.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-[1100px] mx-auto space-y-4">
          <div className="bg-[#F2F4F7] rounded-2xl h-[160px] animate-pulse" />
          <div className="bg-[#F2F4F7] rounded-2xl h-[280px] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-[#F79009] mx-auto mb-4" />
          <h2 className="text-[18px] font-bold text-[#101828] mb-2">Booking not found</h2>
          <p className="text-[14px] text-[#667085] mb-6">{error || "Something went wrong."}</p>
          <Link to="/my-bookings" className="inline-flex items-center gap-2 h-10 px-5 bg-[#08B63E] hover:bg-[#069A34] text-white text-sm font-bold rounded-xl transition-colors">
            Back to My Bookings
          </Link>
        </div>
      </div>
    );
  }

  const canCancel = booking.status === "PENDING" || booking.status === "CONFIRMED";
  const isVehicleBooking = booking.requiresHostVerification;

  // Host contact/pickup fields only arrive from the API once the
  // booking's status qualifies (BookingService.toResponse() gates
  // this server-side) — hostEmail is used as the presence check since
  // it's always non-null when the gate is passed, and always null
  // otherwise. Checking status locally would just be duplicating that
  // same gate for display purposes, so this is the more direct signal.
  const contactUnlocked = Boolean(booking.hostEmail);
  const hasPickupCoords = booking.pickupLatitude != null && booking.pickupLongitude != null;

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-24">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-[13px] text-[#667085] mb-4">
          <Link to="/" className="hover:text-[#08B63E]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/my-bookings" className="hover:text-[#08B63E]">My Bookings</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#101828] font-medium">Booking Details</span>
        </div>

        <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <h1 className="text-[22px] font-extrabold text-[#101828]">Booking Details</h1>
            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${STATUS_STYLES[booking.status]}`}>
              {STATUS_LABELS[booking.status]}
            </span>
            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
              booking.paymentMethod === "COD" ? "bg-[#FFF7E6] text-[#B54708]" : "bg-[#EFF8FF] text-[#175CD3]"
            }`}>
              {booking.paymentMethod === "COD" ? "Pay on Delivery" : "Paid Online"}
            </span>
          </div>
          <p className="text-[13px] text-[#667085]">Booking ID: #{booking.id}</p>
        </div>

        {/* Hero card */}
        <div className="bg-white rounded-2xl border border-[#EAECF0] p-5 mb-5 flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex gap-4">
            <div className="w-24 h-20 rounded-xl bg-[#F2F4F7] flex items-center justify-center overflow-hidden shrink-0">
              {booking.listingImageUrl ? (
                <img src={booking.listingImageUrl} alt={booking.listingTitle} className="w-full h-full object-cover" />
              ) : (
                <Package className="w-7 h-7 text-[#D0D5DD]" />
              )}
            </div>
            <div>
              <p className="text-[16px] font-bold text-[#101828]">{booking.listingTitle}</p>
              <Link to={`/listing/${booking.listingId}`} className="text-[12px] font-semibold text-[#08B63E] hover:underline">
                View listing
              </Link>
            </div>
          </div>

          <div className="sm:text-right">
            <p className="text-[11px] text-[#98A2B3] mb-1">Host</p>
            <p className="text-[14px] font-bold text-[#101828]">{booking.hostName}</p>
            {!contactUnlocked && (
              <p className="text-[11px] text-[#98A2B3] mt-1 flex items-center gap-1 sm:justify-end">
                <Lock className="w-3 h-3" /> Contact unlocks after confirmation
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Booking Information */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
            <h2 className="text-[15px] font-bold text-[#101828] mb-4">Booking Information</h2>
            <dl className="space-y-3 text-[13px]">
              <div className="flex justify-between"><dt className="text-[#667085]">Pick-up Date</dt><dd className="font-semibold text-[#344054]">{formatDateLabel(booking.checkInDate)}, {booking.pickupTime}</dd></div>
              <div className="flex justify-between"><dt className="text-[#667085]">Drop-off Date</dt><dd className="font-semibold text-[#344054]">{formatDateLabel(booking.checkOutDate)}, {booking.dropoffTime}</dd></div>
              <div className="flex justify-between"><dt className="text-[#667085]">Duration</dt><dd className="font-semibold text-[#344054]">{booking.days} Day{booking.days > 1 ? "s" : ""}</dd></div>
              <div className="flex justify-between"><dt className="text-[#667085]">Delivery Method</dt><dd className="font-semibold text-[#344054] flex items-center gap-1"><Truck className="w-3.5 h-3.5" />{booking.deliveryMethod === "HOME_DELIVERY" ? "Home Delivery" : "Self Pickup"}</dd></div>
              {booking.deliveryAddress && (
                <div className="flex justify-between"><dt className="text-[#667085]">Delivery Address</dt><dd className="font-semibold text-[#344054] text-right max-w-[60%]">{booking.deliveryAddress}</dd></div>
              )}
              {booking.additionalInfo && (
                <div className="pt-2 border-t border-[#F2F4F7]">
                  <dt className="text-[#667085] flex items-center gap-1 mb-1"><FileText className="w-3.5 h-3.5" /> Special Instructions</dt>
                  <dd className="text-[#344054]">{booking.additionalInfo}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Price Details */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
            <h2 className="text-[15px] font-bold text-[#101828] mb-4">Price Details</h2>
            <dl className="space-y-2.5 text-[13px]">
              <div className="flex justify-between"><dt className="text-[#667085]">Rate per Day</dt><dd className="font-semibold text-[#344054]">₹{booking.pricePerDayAtBooking?.toLocaleString()}</dd></div>
              <div className="flex justify-between"><dt className="text-[#667085]">Subtotal ({booking.days} Day{booking.days > 1 ? "s" : ""})</dt><dd className="font-semibold text-[#344054]">₹{booking.subtotal?.toLocaleString()}</dd></div>
              <div className="flex justify-between"><dt className="text-[#667085]">Service Fee</dt><dd className="font-semibold text-[#344054]">₹{booking.serviceFee?.toLocaleString()}</dd></div>
              {booking.securityDeposit > 0 && (
                <div className="flex justify-between"><dt className="text-[#667085]">Security Deposit (Refundable)</dt><dd className="font-semibold text-[#344054]">₹{booking.securityDeposit?.toLocaleString()}</dd></div>
              )}
              {booking.deliveryCharge > 0 && (
                <div className="flex justify-between"><dt className="text-[#667085]">Delivery Charges</dt><dd className="font-semibold text-[#344054]">₹{booking.deliveryCharge?.toLocaleString()}</dd></div>
              )}
              {booking.discountAmount > 0 && (
                <div className="flex justify-between text-[#08B63E]"><dt>Coupon ({booking.couponCode})</dt><dd className="font-semibold">-₹{booking.discountAmount?.toLocaleString()}</dd></div>
              )}
              <div className="flex justify-between pt-3 border-t border-[#F2F4F7]">
                <dt className="text-[15px] font-extrabold text-[#101828]">Total Amount</dt>
                <dd className="text-[16px] font-extrabold text-[#101828]">₹{booking.totalAmount?.toLocaleString()}</dd>
              </div>
            </dl>
          </div>

          {/* Host Contact & Pickup — gated on booking status. The backend
              (BookingService.toResponse()) only ever sends hostEmail/
              hostPhone/pickupLocation/pickupLatitude/pickupLongitude/
              pickupPostalCode once the booking is CONFIRMED/ONGOING/
              COMPLETED, so `contactUnlocked` above is really just
              reflecting what the server already decided — this card
              never has to re-implement that judgment call itself. */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
            <h2 className="text-[15px] font-bold text-[#101828] mb-4">Host Contact & Pickup</h2>

            {contactUnlocked ? (
              <div className="space-y-3">
                <dl className="space-y-2.5 text-[13px]">
                  <div className="flex justify-between items-center">
                    <dt className="text-[#667085] flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email</dt>
                    <dd className="font-semibold text-[#344054]">{booking.hostEmail}</dd>
                  </div>
                  <div className="flex justify-between items-center">
                    <dt className="text-[#667085] flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Phone</dt>
                    <dd className="font-semibold text-[#344054]">{booking.hostPhone || "—"}</dd>
                  </div>
                  {booking.pickupLocation && (
                    <div className="pt-2 border-t border-[#F2F4F7]">
                      <dt className="text-[#667085] flex items-center gap-1.5 mb-1"><MapPin className="w-3.5 h-3.5" /> Pickup Address</dt>
                      <dd className="text-[#344054] leading-relaxed">
                        {booking.pickupLocation}
                        {booking.pickupPostalCode ? ` – ${booking.pickupPostalCode}` : ""}
                      </dd>
                    </div>
                  )}
                </dl>

                {hasPickupCoords && (
                  <a
                    href={`https://www.google.com/maps?q=${booking.pickupLatitude},${booking.pickupLongitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 h-10 mt-2 bg-[#08B63E] hover:bg-[#069A34] text-white text-[13px] font-bold rounded-xl transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" /> Navigate to Pickup Point
                  </a>
                )}
              </div>
            ) : (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#EAECF0] bg-[#F9FAFB] px-3.5 py-3">
                <Lock className="w-4 h-4 text-[#98A2B3] shrink-0 mt-0.5" />
                <p className="text-[13px] text-[#667085] leading-relaxed">
                  {booking.status === "PENDING"
                    ? "The host's contact details and exact pickup location will appear here once they confirm your booking."
                    : "This booking was cancelled, so host contact details aren't shown."}
                </p>
              </div>
            )}
          </div>

          {/* Renter Details */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
            <h2 className="text-[15px] font-bold text-[#101828] mb-4">Renter Details</h2>
            <dl className="space-y-2.5 text-[13px]">
              <div className="flex justify-between"><dt className="text-[#667085]">Full Name</dt><dd className="font-semibold text-[#344054]">{booking.renterFullName}</dd></div>
              <div className="flex justify-between"><dt className="text-[#667085]">Email</dt><dd className="font-semibold text-[#344054]">{booking.renterEmail}</dd></div>
              <div className="flex justify-between"><dt className="text-[#667085]">Phone</dt><dd className="font-semibold text-[#344054]">{booking.renterPhone}</dd></div>

              {isVehicleBooking && (
                <>
                  <div className="pt-2 border-t border-[#F2F4F7] flex items-center gap-1.5 text-[#667085]">
                    <IdCard className="w-3.5 h-3.5" /> Driving License
                  </div>
                  <div className="flex justify-between"><dt className="text-[#667085]">License Number</dt><dd className="font-semibold text-[#344054]">{booking.licenseNumber}</dd></div>
                  <div className="flex justify-between"><dt className="text-[#667085]">Valid Until</dt><dd className="font-semibold text-[#344054]">{formatDateLabel(booking.licenseValidity)}</dd></div>
                  {booking.licenseImageUrl && (
                    <a href={booking.licenseImageUrl} target="_blank" rel="noreferrer" className="block mt-2">
                      <img src={booking.licenseImageUrl} alt="Driving license" className="w-full max-w-[200px] h-[110px] object-cover rounded-lg border border-[#EAECF0]" />
                    </a>
                  )}
                </>
              )}
            </dl>
          </div>

          {/* Need Help */}
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
            <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#101828] mb-4">
              <HelpCircle className="w-4 h-4 text-[#08B63E]" /> Need Help?
            </h2>
            <p className="text-[13px] text-[#667085] mb-4">Our support team is here to help with anything related to this booking.</p>
            <div className="flex flex-col gap-2">
              <button onClick={() => toast.info("Support is coming soon!")} className="flex items-center justify-center gap-2 h-10 border border-[#EAECF0] text-[#344054] text-[13px] font-bold rounded-xl hover:bg-[#F9FAFB] transition-colors">
                <Phone className="w-3.5 h-3.5" /> Help & Support
              </button>
              {canCancel && (
                <button onClick={handleCancel} className="h-10 border border-[#FEE4E2] text-[#F04438] text-[13px] font-bold rounded-xl hover:bg-[#FEF3F2] transition-colors">
                  Cancel Booking
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Review — only for COMPLETED bookings. Shows the form if no
            review exists yet, or the submitted review if one does.
            checkingReview guards against a flash of the form before
            the existing-review lookup resolves. */}
        {booking.status === "COMPLETED" && !checkingReview && (
          <div className="mt-5">
            {existingReview ? (
              <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
                <h2 className="text-[15px] font-bold text-[#101828] mb-3">Your Review</h2>
                <div className="flex items-center gap-1 mb-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < existingReview.rating ? "fill-[#F79009] text-[#F79009]" : "text-[#D0D5DD]"}`} />
                  ))}
                </div>
                {existingReview.comment && <p className="text-[13px] text-[#475467]">{existingReview.comment}</p>}
              </div>
            ) : (
              <ReviewForm bookingId={booking.id} onSubmitted={setExistingReview} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}