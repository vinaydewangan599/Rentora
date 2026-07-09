// src/components/checkout/DeliveryMethodSelector.jsx

import { Truck, MapPin, CheckCircle2, LocateFixed, PenLine } from "lucide-react";

/**
 * Step — shown for every category, gated only by the listing's own
 * enableDelivery flag (see ListingDetailPage's "Delivery available" /
 * "Self pickup only" spec chip — that flag already exists on the
 * listing). CheckoutPage decides whether to mount it based solely on
 * listing.enableDelivery; this component doesn't check category at all.
 *
 * Distance + delivery charge are mocked (MOCK_DISTANCE_KM /
 * MOCK_DELIVERY_CHARGE below) since there's no geocoding/distance API
 * wired up yet. Isolated as named constants so swapping in a real
 * distance calculation later is a one-line change here, not a hunt
 * through the component.
 */
const MOCK_DISTANCE_KM = 12.4;
const MOCK_DELIVERY_CHARGE = 250;

export default function DeliveryMethodSelector({ method, onMethodChange, deliveryAddress, onAddressModeChange, addressMode, pickupLocation, stepNumber }) {
  return (
    <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
      <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#101828] mb-4">
        <Truck className="w-4 h-4 text-[#08B63E]" />
        {stepNumber}. Choose Delivery Method
      </h2>

      <div className="space-y-3">
        {/* Self Pickup */}
        <button
          type="button"
          onClick={() => onMethodChange("SELF_PICKUP")}
          className={`w-full text-left p-4 rounded-xl border transition-colors ${
            method === "SELF_PICKUP" ? "border-[#08B63E] bg-[#F2FAF5]" : "border-[#EAECF0] hover:border-[#D0D5DD]"
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
              method === "SELF_PICKUP" ? "border-[#08B63E]" : "border-[#D0D5DD]"
            }`}>
              {method === "SELF_PICKUP" && <span className="w-2 h-2 rounded-full bg-[#08B63E]" />}
            </span>
            <p className="text-[14px] font-bold text-[#101828]">Self Pickup</p>
          </div>
          <p className="text-[12px] text-[#667085] ml-6 mb-2">Pick up the item from the owner location</p>
          {pickupLocation && (
            <p className="flex items-center gap-1 text-[12px] text-[#344054] ml-6">
              <MapPin className="w-3.5 h-3.5" /> {pickupLocation}
            </p>
          )}
        </button>

        {/* Home Delivery */}
        <button
          type="button"
          onClick={() => onMethodChange("HOME_DELIVERY")}
          className={`w-full text-left p-4 rounded-xl border transition-colors ${
            method === "HOME_DELIVERY" ? "border-[#08B63E] bg-[#F2FAF5]" : "border-[#EAECF0] hover:border-[#D0D5DD]"
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
              method === "HOME_DELIVERY" ? "border-[#08B63E]" : "border-[#D0D5DD]"
            }`}>
              {method === "HOME_DELIVERY" && <span className="w-2 h-2 rounded-full bg-[#08B63E]" />}
            </span>
            <p className="text-[14px] font-bold text-[#101828]">Home Delivery</p>
            <span className="text-[10px] font-bold text-[#08B63E] bg-white border border-[#08B63E] px-2 py-0.5 rounded-full">
              Recommended
            </span>
          </div>
          <p className="text-[12px] text-[#667085] ml-6">Get the item delivered to your doorstep</p>

          {method === "HOME_DELIVERY" && (
            <div className="ml-6 mt-3 space-y-3">
              <div className="space-y-1.5">
                {["Item will be delivered to your given address", "Delivery managed by our admin team", "Delivery charges apply based on distance"].map((line) => (
                  <p key={line} className="flex items-center gap-1.5 text-[12px] text-[#475467]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#08B63E]" /> {line}
                  </p>
                ))}
              </div>

              <div className="border border-[#EAECF0] rounded-xl p-3">
                <p className="flex items-center gap-1.5 text-[13px] font-bold text-[#101828] mb-2">
                  <MapPin className="w-3.5 h-3.5" /> Delivery Address
                </p>
                <div className="flex gap-2 mb-2">
                  <button
                    type="button"
                    onClick={() => onAddressModeChange("CURRENT_LOCATION")}
                    className={`flex items-center gap-1.5 h-8 px-3 rounded-lg text-[12px] font-semibold transition-colors ${
                      addressMode === "CURRENT_LOCATION" ? "bg-[#F2FAF5] text-[#08B63E] border border-[#08B63E]" : "border border-[#EAECF0] text-[#344054]"
                    }`}
                  >
                    <LocateFixed className="w-3.5 h-3.5" /> Use Current Location
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddressModeChange("MANUAL")}
                    className={`flex items-center gap-1.5 h-8 px-3 rounded-lg text-[12px] font-semibold transition-colors ${
                      addressMode === "MANUAL" ? "bg-[#F2FAF5] text-[#08B63E] border border-[#08B63E]" : "border border-[#EAECF0] text-[#344054]"
                    }`}
                  >
                    <PenLine className="w-3.5 h-3.5" /> Enter Address Manually
                  </button>
                </div>

                {addressMode === "CURRENT_LOCATION" ? (
                  <div className="bg-[#F9FAFB] rounded-lg p-3">
                    <p className="text-[12px] font-semibold text-[#344054]">Current Location Detected</p>
                    <p className="text-[12px] text-[#667085]">{deliveryAddress || "Detecting your location..."}</p>
                  </div>
                ) : (
                  <textarea
                    value={deliveryAddress}
                    onChange={(e) => onAddressModeChange("MANUAL", e.target.value)}
                    placeholder="Enter your full delivery address"
                    rows={2}
                    className="w-full border border-[#EAECF0] rounded-lg px-3 py-2 text-[13px] text-[#344054] outline-none focus:border-[#08B63E] resize-none"
                  />
                )}

                <div className="flex items-center justify-between mt-2 text-[12px]">
                  <span className="text-[#667085]">{MOCK_DISTANCE_KM} km from pickup location</span>
                  <span className="font-semibold text-[#08B63E]">Estimated Delivery Charge: ₹{MOCK_DELIVERY_CHARGE}</span>
                </div>
              </div>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}

export const DEFAULT_DELIVERY_CHARGE = 0;
export { MOCK_DISTANCE_KM, MOCK_DELIVERY_CHARGE };