// src/components/checkout/PaymentMethodSelector.jsx

import { ShieldCheck, Banknote } from "lucide-react";

/**
 * UPI / Card / Cash on Delivery selection. method values: "UPI", "CARD",
 * "COD". PaymentPage branches its actual submit logic on this value —
 * COD calls bookingService.createBooking() directly (booking created
 * immediately, payment happens in person later); UPI/CARD both go
 * through the Razorpay widget (method itself doesn't restrict which
 * Razorpay payment instrument opens — see PaymentPage's note on why the
 * widget is no longer given a `method` restriction).
 */
export default function PaymentMethodSelector({ method, onMethodChange, upiId, onUpiIdChange }) {
  return (
    <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
      <h2 className="text-[15px] font-bold text-[#101828] mb-4">Choose Payment Method</h2>

      <div className="space-y-3">
        {/* UPI */}
        <div
          onClick={() => onMethodChange("UPI")}
          className={`p-4 rounded-xl border cursor-pointer transition-colors ${
            method === "UPI" ? "border-[#08B63E] bg-[#F2FAF5]" : "border-[#EAECF0] hover:border-[#D0D5DD]"
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
              method === "UPI" ? "border-[#08B63E]" : "border-[#D0D5DD]"
            }`}>
              {method === "UPI" && <span className="w-2 h-2 rounded-full bg-[#08B63E]" />}
            </span>
            <p className="text-[14px] font-bold text-[#101828]">UPI</p>
          </div>
          <p className="text-[12px] text-[#667085] ml-6 mb-3">Pay using any UPI app</p>

          {method === "UPI" && (
            <div className="ml-6 flex gap-2">
              <input
                type="text"
                value={upiId}
                onChange={(e) => onUpiIdChange(e.target.value)}
                placeholder="Enter UPI ID (e.g. name@paytm)"
                onClick={(e) => e.stopPropagation()}
                className="flex-1 h-10 px-3 border border-[#EAECF0] rounded-lg text-[13px] outline-none focus:border-[#08B63E]"
              />
            </div>
          )}
        </div>

        {/* Card */}
        <div
          onClick={() => onMethodChange("CARD")}
          className={`p-4 rounded-xl border cursor-pointer transition-colors ${
            method === "CARD" ? "border-[#08B63E] bg-[#F2FAF5]" : "border-[#EAECF0] hover:border-[#D0D5DD]"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
              method === "CARD" ? "border-[#08B63E]" : "border-[#D0D5DD]"
            }`}>
              {method === "CARD" && <span className="w-2 h-2 rounded-full bg-[#08B63E]" />}
            </span>
            <div>
              <p className="text-[14px] font-bold text-[#101828]">Debit / Credit Card</p>
              <p className="text-[12px] text-[#667085]">Pay securely using your card</p>
            </div>
          </div>
        </div>

        {/* Cash on Delivery */}
        <div
          onClick={() => onMethodChange("COD")}
          className={`p-4 rounded-xl border cursor-pointer transition-colors ${
            method === "COD" ? "border-[#08B63E] bg-[#F2FAF5]" : "border-[#EAECF0] hover:border-[#D0D5DD]"
          }`}
        >
          <div className="flex items-center gap-2">
            <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
              method === "COD" ? "border-[#08B63E]" : "border-[#D0D5DD]"
            }`}>
              {method === "COD" && <span className="w-2 h-2 rounded-full bg-[#08B63E]" />}
            </span>
            <div>
              <p className="flex items-center gap-1.5 text-[14px] font-bold text-[#101828]">
                <Banknote className="w-4 h-4 text-[#08B63E]" /> Cash on Delivery
              </p>
              <p className="text-[12px] text-[#667085]">Pay the host directly at pick-up / delivery</p>
            </div>
          </div>
        </div>
      </div>

      <p className="flex items-center gap-2 text-[12px] text-[#667085] bg-[#F9FAFB] rounded-lg px-3 py-2.5 mt-4">
        <ShieldCheck className="w-4 h-4 text-[#08B63E] shrink-0" />
        100% Secure Payments — your payment information is safe with us. We do not store your card details.
      </p>
    </div>
  );
}