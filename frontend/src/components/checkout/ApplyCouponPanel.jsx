// src/components/checkout/ApplyCouponPanel.jsx

import { useState } from "react";
import { Tag, X, CheckCircle2 } from "lucide-react";
import { MOCK_COUPONS, findCouponByCode, calculateCouponDiscount } from "../../data/mockCoupons";

/**
 * Coupon code input + list, Payment page only. Owns its own open/closed
 * UI state, but the *applied* coupon itself is lifted up to PaymentPage
 * (via onApply/onRemove) since BookingSummarySidebar and the price
 * calculator both need to know which coupon is active.
 */
export default function ApplyCouponPanel({ subtotal, appliedCoupon, onApply, onRemove }) {
  const [isOpen, setIsOpen] = useState(false);
  const [manualCode, setManualCode] = useState("");
  const [manualError, setManualError] = useState("");

  const handleApplyManual = () => {
    const coupon = findCouponByCode(manualCode);
    if (!coupon) {
      setManualError("Invalid coupon code.");
      return;
    }
    if (subtotal < coupon.minOrderAmount) {
      setManualError(`Minimum order of ₹${coupon.minOrderAmount.toLocaleString()} required for this coupon.`);
      return;
    }
    setManualError("");
    onApply(coupon);
    setIsOpen(false);
  };

  const handleSelectCoupon = (coupon) => {
    if (subtotal < coupon.minOrderAmount) return; // ineligible, button disabled anyway
    onApply(coupon);
    setIsOpen(false);
  };

  if (appliedCoupon) {
    const discount = calculateCouponDiscount(appliedCoupon, subtotal);
    return (
      <div className="flex items-center justify-between mt-4 px-3 py-2.5 bg-[#F2FAF5] border border-[#08B63E] rounded-xl">
        <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#08B63E]">
          <Tag className="w-3.5 h-3.5" /> ₹{discount.toLocaleString()} saved with coupon {appliedCoupon.code}
        </span>
        <button onClick={onRemove} className="flex items-center gap-1 text-[12px] font-semibold text-[#667085] hover:text-[#F04438]">
          <CheckCircle2 className="w-3.5 h-3.5 text-[#08B63E]" /> Applied <X className="w-3.5 h-3.5 ml-1" />
        </button>
      </div>
    );
  }

  return (
    <div className="mt-4 relative">
      <button
        onClick={() => setIsOpen((p) => !p)}
        className="w-full flex items-center justify-between border border-[#EAECF0] rounded-xl px-3 py-2.5 text-left hover:border-[#08B63E] transition-colors"
      >
        <span className="flex items-center gap-2 text-[13px] font-semibold text-[#344054]">
          <Tag className="w-4 h-4 text-[#F79009]" /> Apply Coupon
        </span>
        <span className="text-[12px] text-[#98A2B3]">Save more on your booking ›</span>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-full sm:w-[340px] bg-white border border-[#EAECF0] rounded-xl shadow-lg p-4 z-10">
          <div className="flex items-center justify-between mb-3">
            <p className="text-[14px] font-bold text-[#101828]">Apply Coupon</p>
            <button onClick={() => setIsOpen(false)}><X className="w-4 h-4 text-[#667085]" /></button>
          </div>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={manualCode}
              onChange={(e) => { setManualCode(e.target.value); setManualError(""); }}
              placeholder="Enter coupon code"
              className="flex-1 h-9 px-3 border border-[#EAECF0] rounded-lg text-[13px] outline-none focus:border-[#08B63E]"
            />
            <button
              onClick={handleApplyManual}
              className="h-9 px-4 bg-[#08B63E] hover:bg-[#069A34] text-white text-[12px] font-bold rounded-lg transition-colors"
            >
              Apply
            </button>
          </div>
          {manualError && <p className="text-[11px] text-[#F04438] mb-3">{manualError}</p>}

          <p className="text-[12px] font-semibold text-[#344054] mb-2">Available Coupons</p>
          <div className="space-y-2 max-h-[280px] overflow-y-auto">
            {MOCK_COUPONS.map((coupon) => {
              const eligible = subtotal >= coupon.minOrderAmount;
              return (
                <button
                  key={coupon.code}
                  onClick={() => handleSelectCoupon(coupon)}
                  disabled={!eligible}
                  className={`w-full text-left p-3 rounded-xl border transition-colors ${
                    eligible ? "border-[#EAECF0] hover:border-[#08B63E]" : "border-[#F2F4F7] opacity-50 cursor-not-allowed"
                  } ${coupon.isBestOffer ? "bg-[#F2FAF5]" : ""}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-[13px] font-bold text-[#101828]">{coupon.code}</p>
                    {coupon.isBestOffer && (
                      <span className="text-[10px] font-bold text-[#08B63E] bg-white border border-[#08B63E] px-2 py-0.5 rounded-full">
                        BEST OFFER
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] text-[#475467]">{coupon.label}</p>
                  <p className="text-[11px] text-[#98A2B3]">Min order: ₹{coupon.minOrderAmount.toLocaleString()}</p>
                </button>
              );
            })}
          </div>

          <p className="text-[11px] text-[#98A2B3] bg-[#FFFAEB] rounded-lg px-3 py-2 mt-3">
            Some offers cannot be combined with other offers.
          </p>
        </div>
      )}
    </div>
  );
}