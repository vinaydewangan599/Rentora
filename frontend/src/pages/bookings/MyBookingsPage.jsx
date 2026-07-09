// src/pages/bookings/MyBookingsPage.jsx

import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, MessageCircle, Package, MoreVertical, AlertCircle } from "lucide-react";
import { toast } from "react-toastify";
import bookingService from "../../services/bookingService";

const TABS = [
  { key: "ALL", label: "All Bookings" },
  { key: "PENDING", label: "Pending" },
  { key: "CONFIRMED", label: "Upcoming" },
  { key: "ONGOING", label: "Ongoing" },
  { key: "COMPLETED", label: "Completed" },
  { key: "CANCELLED", label: "Cancelled" },
];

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

function formatDateLabel(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("ALL");
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    bookingService.getMyBookings()
      .then((data) => { if (isMounted) setBookings(data); })
      .catch((err) => {
        console.error("Failed to fetch bookings:", err);
        if (isMounted) setError("We couldn't load your bookings right now.");
      })
      .finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, []);

  const filteredBookings = useMemo(() => {
    if (activeTab === "ALL") return bookings;
    return bookings.filter((b) => b.status === activeTab);
  }, [bookings, activeTab]);

  const handleCancel = async (id) => {
    setOpenMenuId(null);
    try {
      const updated = await bookingService.cancelBooking(id);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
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
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-[#F2F4F7] rounded-2xl h-[140px] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-[1100px] mx-auto">
        <h1 className="text-[26px] font-extrabold text-[#101828] mb-1">My Bookings</h1>
        <p className="text-[14px] text-[#667085] mb-6">Track, manage and view all your bookings in one place.</p>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`shrink-0 h-9 px-4 rounded-full text-[13px] font-semibold transition-colors ${
                activeTab === tab.key
                  ? "bg-[#F2FAF5] text-[#08B63E] border border-[#08B63E]"
                  : "text-[#667085] border border-[#EAECF0] hover:bg-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-8 text-center">
            <AlertCircle className="w-8 h-8 text-[#F79009] mx-auto mb-3" />
            <p className="text-[14px] font-semibold text-[#344054]">{error}</p>
          </div>
        )}

        {!error && filteredBookings.length === 0 && (
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-10 text-center">
            <Calendar className="w-9 h-9 text-[#D0D5DD] mx-auto mb-3" />
            <p className="text-[14px] font-semibold text-[#344054] mb-1">No bookings here yet</p>
            <p className="text-[13px] text-[#667085] mb-4">When you book something, it'll show up here.</p>
            <Link to="/browse" className="inline-flex h-9 px-4 items-center bg-[#08B63E] hover:bg-[#069A34] text-white text-[13px] font-bold rounded-xl transition-colors">
              Browse listings
            </Link>
          </div>
        )}

        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <div key={booking.id} className="bg-white rounded-2xl border border-[#EAECF0] p-4 sm:p-5 flex flex-col sm:flex-row gap-4 relative">
              <div className="w-full sm:w-32 h-32 sm:h-24 rounded-xl bg-[#F2F4F7] flex items-center justify-center overflow-hidden shrink-0">
                {booking.listingImageUrl ? (
                  <img src={booking.listingImageUrl} alt={booking.listingTitle} className="w-full h-full object-cover" />
                ) : (
                  <Package className="w-7 h-7 text-[#D0D5DD]" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${STATUS_STYLES[booking.status] || "bg-[#F2F4F7] text-[#344054]"}`}>
                    {STATUS_LABELS[booking.status] || booking.status}
                  </span>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                    booking.paymentMethod === "COD" ? "bg-[#FFF7E6] text-[#B54708]" : "bg-[#EFF8FF] text-[#175CD3]"
                  }`}>
                    {booking.paymentMethod === "COD" ? "Pay on Delivery" : "Paid Online"}
                  </span>
                </div>
                <p className="text-[15px] font-bold text-[#101828] mb-1">{booking.listingTitle}</p>
                <p className="flex items-center gap-1 text-[12px] text-[#667085] mb-2">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDateLabel(booking.checkInDate)} – {formatDateLabel(booking.checkOutDate)}
                  <span className="ml-1">({booking.days} Day{booking.days > 1 ? "s" : ""})</span>
                </p>
              </div>

              <div className="flex flex-col sm:items-end justify-between gap-2 sm:w-[180px]">
                <div className="sm:text-right">
                  <p className="text-[11px] text-[#98A2B3]">Booking ID</p>
                  <p className="text-[13px] font-semibold text-[#344054]">#{booking.id}</p>
                  <p className="text-[16px] font-extrabold text-[#101828] mt-1">₹{booking.totalAmount?.toLocaleString()}</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <Link
                    to={`/my-bookings/${booking.id}`}
                    className="flex-1 sm:flex-none h-9 px-4 flex items-center justify-center border border-[#EAECF0] text-[#08B63E] text-[12px] font-bold rounded-lg hover:bg-[#F2FAF5] transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </div>

              <button
                onClick={() => setOpenMenuId(openMenuId === booking.id ? null : booking.id)}
                className="absolute top-4 right-4 sm:static sm:self-start w-7 h-7 flex items-center justify-center text-[#98A2B3] hover:text-[#344054]"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {openMenuId === booking.id && (
                <div className="absolute top-12 right-4 sm:right-0 sm:top-10 bg-white border border-[#EAECF0] rounded-xl shadow-lg py-1.5 w-40 z-10">
                  {(booking.status === "PENDING" || booking.status === "CONFIRMED") && (
                    <button
                      onClick={() => handleCancel(booking.id)}
                      className="w-full text-left px-3 py-2 text-[13px] text-[#F04438] hover:bg-[#FEF3F2]"
                    >
                      Cancel Booking
                    </button>
                  )}
                  <button
                    onClick={() => { setOpenMenuId(null); toast.info("Messaging is coming soon!"); }}
                    className="w-full flex items-center gap-2 text-left px-3 py-2 text-[13px] text-[#344054] hover:bg-[#F9FAFB]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Contact Host
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}