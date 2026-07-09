// src/pages/host/ManageBookingsPage.jsx

import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Calendar, Package, IdCard, CheckCircle2, XCircle, AlertCircle,
  Clock, Phone, Mail, ExternalLink,
} from "lucide-react";
import { toast } from "react-toastify";
import bookingService from "../../services/bookingService";

const TABS = [
  { key: "ALL", label: "All" },
  { key: "PENDING", label: "Needs Review" },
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
  PENDING: "Awaiting Your Confirmation",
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

/**
 * Host-facing booking management. The most important interaction here
 * is reviewing a PENDING vehicle/bike booking's submitted license
 * (number + image) before deciding to confirm — that's the actual
 * verification step the "vehicle categories require mandatory host
 * verification" rule was built for. Non-vehicle PENDING bookings (when
 * a host has requireVerification on for a non-vehicle listing) show the
 * same Confirm/Decline actions, just without a license to review.
 */
export default function ManageBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("ALL");
  const [actioningId, setActioningId] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    bookingService.getHostBookings()
      .then((data) => { if (isMounted) setBookings(data); })
      .catch((err) => {
        console.error("Failed to fetch host bookings:", err);
        if (isMounted) setError("We couldn't load your bookings right now.");
      })
      .finally(() => { if (isMounted) setLoading(false); });
    return () => { isMounted = false; };
  }, []);

  const counts = useMemo(() => {
    const c = { ALL: bookings.length };
    for (const tab of TABS) {
      if (tab.key !== "ALL") c[tab.key] = bookings.filter((b) => b.status === tab.key).length;
    }
    return c;
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (activeTab === "ALL") return bookings;
    return bookings.filter((b) => b.status === activeTab);
  }, [bookings, activeTab]);

  const handleConfirm = async (id) => {
    setActioningId(id);
    try {
      const updated = await bookingService.confirmBooking(id);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      toast.success("Booking confirmed.");
    } catch (err) {
      console.error("Failed to confirm booking:", err);
      toast.error(err?.response?.data?.message || "Couldn't confirm this booking.");
    } finally {
      setActioningId(null);
    }
  };

  const handleDecline = async (id) => {
    setActioningId(id);
    try {
      const updated = await bookingService.cancelBooking(id);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      toast.success("Booking declined.");
    } catch (err) {
      console.error("Failed to decline booking:", err);
      toast.error(err?.response?.data?.message || "Couldn't decline this booking.");
    } finally {
      setActioningId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-[#F2F4F7] rounded-2xl h-[140px] animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-[22px] font-extrabold text-[#101828] mb-1">Manage Bookings</h1>
      <p className="text-[14px] text-[#667085] mb-6">Review and respond to bookings across all your listings.</p>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`shrink-0 h-9 px-4 rounded-full text-[13px] font-semibold transition-colors flex items-center gap-1.5 ${
              activeTab === tab.key
                ? "bg-[#F2FAF5] text-[#08B63E] border border-[#08B63E]"
                : "text-[#667085] border border-[#EAECF0] hover:bg-white"
            }`}
          >
            {tab.label}
            {counts[tab.key] > 0 && (
              <span className={`text-[10px] font-bold px-1.5 rounded-full ${activeTab === tab.key ? "bg-[#08B63E] text-white" : "bg-[#F2F4F7] text-[#667085]"}`}>
                {counts[tab.key]}
              </span>
            )}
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
          <p className="text-[14px] font-semibold text-[#344054] mb-1">No bookings here</p>
          <p className="text-[13px] text-[#667085]">Bookings on your listings will show up here.</p>
        </div>
      )}

      <div className="space-y-4">
        {filteredBookings.map((booking) => {
          const isExpanded = expandedId === booking.id;
          const isVehicleBooking = booking.requiresHostVerification;

          return (
            <div key={booking.id} className="bg-white rounded-2xl border border-[#EAECF0] p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-full sm:w-28 h-28 sm:h-20 rounded-xl bg-[#F2F4F7] flex items-center justify-center overflow-hidden shrink-0">
                  {booking.listingImageUrl ? (
                    <img src={booking.listingImageUrl} alt={booking.listingTitle} className="w-full h-full object-cover" />
                  ) : (
                    <Package className="w-7 h-7 text-[#D0D5DD]" />
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${STATUS_STYLES[booking.status]}`}>
                      {STATUS_LABELS[booking.status]}
                    </span>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${
                      booking.paymentMethod === "COD" ? "bg-[#FFF7E6] text-[#B54708]" : "bg-[#EFF8FF] text-[#175CD3]"
                    }`}>
                      {booking.paymentMethod === "COD" ? "Collect cash on delivery" : "Paid online"}
                    </span>
                  </div>
                  <p className="text-[15px] font-bold text-[#101828]">{booking.listingTitle}</p>
                  <p className="flex items-center gap-1 text-[12px] text-[#667085] mb-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDateLabel(booking.checkInDate)} – {formatDateLabel(booking.checkOutDate)}
                    <span className="ml-1">({booking.days} Day{booking.days > 1 ? "s" : ""})</span>
                  </p>
                  <p className="text-[12px] text-[#667085]">Booked by {booking.renterFullName}</p>
                </div>

                <div className="flex flex-col sm:items-end gap-2 sm:w-[160px]">
                  <p className="text-[16px] font-extrabold text-[#101828]">₹{booking.totalAmount?.toLocaleString()}</p>
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : booking.id)}
                    className="text-[12px] font-semibold text-[#08B63E] hover:underline"
                  >
                    {isExpanded ? "Hide details" : "View details"}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-[#F2F4F7] grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-[12px] font-bold text-[#101828] mb-2">Renter Contact</p>
                    <p className="flex items-center gap-1.5 text-[13px] text-[#344054] mb-1">
                      <Mail className="w-3.5 h-3.5 text-[#667085]" /> {booking.renterEmail}
                    </p>
                    <p className="flex items-center gap-1.5 text-[13px] text-[#344054]">
                      <Phone className="w-3.5 h-3.5 text-[#667085]" /> {booking.renterPhone}
                    </p>
                    {booking.additionalInfo && (
                      <p className="text-[12px] text-[#667085] mt-2 italic">"{booking.additionalInfo}"</p>
                    )}
                  </div>

                  {isVehicleBooking && (
                    <div>
                      <p className="flex items-center gap-1.5 text-[12px] font-bold text-[#101828] mb-2">
                        <IdCard className="w-3.5 h-3.5 text-[#08B63E]" /> Driving License — Review Required
                      </p>
                      <p className="text-[13px] text-[#344054] mb-1">No: {booking.licenseNumber}</p>
                      <p className="text-[13px] text-[#344054] mb-2">Valid until: {formatDateLabel(booking.licenseValidity)}</p>
                      {booking.licenseImageUrl && (
                        <a href={booking.licenseImageUrl} target="_blank" rel="noreferrer"
                          className="flex items-center gap-1.5 text-[12px] font-semibold text-[#08B63E] hover:underline">
                          View license photo <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              {booking.status === "PENDING" && (
                <div className="flex gap-2 mt-4 pt-4 border-t border-[#F2F4F7]">
                  <button
                    onClick={() => handleConfirm(booking.id)}
                    disabled={actioningId === booking.id}
                    className="flex items-center gap-1.5 h-9 px-4 bg-[#08B63E] hover:bg-[#069A34] disabled:opacity-60 text-white text-[12px] font-bold rounded-lg transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Booking
                  </button>
                  <button
                    onClick={() => handleDecline(booking.id)}
                    disabled={actioningId === booking.id}
                    className="flex items-center gap-1.5 h-9 px-4 border border-[#FEE4E2] text-[#F04438] disabled:opacity-60 text-[12px] font-bold rounded-lg hover:bg-[#FEF3F2] transition-colors"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Decline
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}