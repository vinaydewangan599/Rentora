// src/components/checkout/BookingSummarySidebar.jsx

import { Package, ShieldCheck, Clock, Phone, Mail, Tag } from "lucide-react";

function formatDateTimeLabel(dateStr, time) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const dateLabel = d.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
  return time ? `${dateLabel}, ${time}` : dateLabel;
}

/**
 * Shared between CheckoutPage and PaymentPage so the price breakdown is
 * always rendered identically in both places — neither page should ever
 * format or compute these numbers itself, only pass in the values from
 * useBookingPriceCalculator.
 *
 * showTrustSection / showCouponRow let each page opt in/out of the parts
 * that only make sense on one of them (trust badges + help block are
 * checkout-only in the reference design; the "saved with coupon" banner
 * only makes sense once a coupon is actually applied, which only happens
 * on the Payment page).
 */
export default function BookingSummarySidebar({
  listing,
  checkInDate,
  checkOutDate,
  pickupTime,
  dropoffTime,
  days,
  pricing, // { subtotal, serviceFee, securityDeposit, deliveryCharge, couponDiscount, total }
  appliedCoupon,
  showTrustSection = false,
  children, // slot for ApplyCouponPanel / PaymentMethodSelector on the Payment page
}) {
  const image = listing.images?.[0]?.imageUrl || null;

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
        <h2 className="text-[15px] font-bold text-[#101828] mb-4">Booking Summary</h2>

        <div className="flex items-start gap-3 mb-4">
          <div className="w-16 h-12 rounded-lg bg-[#F2F4F7] flex items-center justify-center overflow-hidden shrink-0">
            {image ? (
              <img src={image} alt={listing.title} className="w-full h-full object-cover" />
            ) : (
              <Package className="w-5 h-5 text-[#D0D5DD]" />
            )}
          </div>
          <div>
            <p className="text-[14px] font-bold text-[#101828]">{listing.title}</p>
            <p className="text-[12px] text-[#667085]">
              {[listing.condition, listing.fuelType, listing.seatingCapacity ? `${listing.seatingCapacity} Seater` : null]
                .filter(Boolean)
                .join(" • ")}
            </p>
            {listing.city && <p className="text-[12px] text-[#667085]">{listing.city}</p>}
          </div>
        </div>

        <div className="flex items-center justify-between text-[12px] border-t border-[#F2F4F7] pt-3 mb-3">
          <div>
            <p className="text-[10px] text-[#98A2B3]">Pick-up</p>
            <p className="font-semibold text-[#344054]">{formatDateTimeLabel(checkInDate, pickupTime)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-[#98A2B3]">Drop-off</p>
            <p className="font-semibold text-[#344054]">{formatDateTimeLabel(checkOutDate, dropoffTime)}</p>
          </div>
        </div>
        <span className="inline-block text-[11px] font-semibold text-[#08B63E] bg-[#F2FAF5] px-2.5 py-1 rounded-full mb-4">
          {days} Day{days > 1 ? "s" : ""}
        </span>

        <div className="space-y-2 text-[13px] text-[#475467] border-t border-[#F2F4F7] pt-3">
          <div className="flex justify-between">
            <span>Base Rental (₹{listing.pricePerDay?.toLocaleString()} × {days} Day{days > 1 ? "s" : ""})</span>
            <span>₹{pricing.subtotal.toLocaleString()}</span>
          </div>

          <div className="flex justify-between pt-2 border-t border-[#F2F4F7] font-semibold text-[#344054]">
            <span>Subtotal</span>
            <span>₹{pricing.subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span>Service Fee</span>
            <span>₹{pricing.serviceFee.toLocaleString()}</span>
          </div>
          {pricing.securityDeposit > 0 && (
            <div className="flex justify-between">
              <span>Security Deposit (Refundable)</span>
              <span>₹{pricing.securityDeposit.toLocaleString()}</span>
            </div>
          )}
          {pricing.deliveryCharge > 0 && (
            <div className="flex justify-between">
              <span className="flex items-center gap-1">Delivery Charges</span>
              <span>₹{pricing.deliveryCharge.toLocaleString()}</span>
            </div>
          )}

          {appliedCoupon && pricing.couponDiscount > 0 && (
            <div className="flex justify-between text-[#08B63E] font-semibold">
              <span className="flex items-center gap-1"><Tag className="w-3.5 h-3.5" /> Coupon ({appliedCoupon.code})</span>
              <span>-₹{pricing.couponDiscount.toLocaleString()}</span>
            </div>
          )}
        </div>

        <div className="flex justify-between items-center pt-3 mt-3 border-t border-[#F2F4F7]">
          <span className="text-[15px] font-extrabold text-[#101828]">Total Amount</span>
          <span className="text-[18px] font-extrabold text-[#101828]">₹{pricing.total.toLocaleString()}</span>
        </div>

        {/* Slot for ApplyCouponPanel (Payment page) — rendered inline here
            so it sits in the same visual position as the reference design,
            right below the total / coupon row. */}
        {children}
      </div>

      {showTrustSection && (
        <>
          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5 space-y-4">
            <p className="text-[13px] font-bold text-[#101828] mb-1">Why book with Rentora?</p>
            {[
              { icon: ShieldCheck, title: "Free Cancellation", desc: "Cancel up to 24 hours before pick-up for a full refund." },
              { icon: ShieldCheck, title: "Secure Payments", desc: "100% secure payments with multiple options." },
              { icon: Clock, title: "24/7 Support", desc: "We're always here to help you." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-[#F2FAF5] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#08B63E]" />
                </div>
                <div>
                  <p className="text-[13px] font-bold text-[#101828]">{title}</p>
                  <p className="text-[12px] text-[#667085] leading-snug">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
            <p className="text-[13px] font-bold text-[#101828] mb-3">Need help?</p>
            <p className="flex items-center gap-2 text-[12px] text-[#344054] mb-2">
              <Phone className="w-3.5 h-3.5 text-[#08B63E]" /> Call us at +91 98765 43210
            </p>
            <p className="flex items-center gap-2 text-[12px] text-[#344054]">
              <Mail className="w-3.5 h-3.5 text-[#08B63E]" /> Email: support@rentora.com
            </p>
          </div>
        </>
      )}
    </div>
  );
}