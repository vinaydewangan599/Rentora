// src/pages/checkout/CheckoutPage.jsx

import { useState, useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { toast } from "react-toastify";

import { isVehicleCategory } from "../../data/categories";
import { useCloudinaryUpload } from "../../hooks/useCloudinaryUpload";
import { useBookingPriceCalculator } from "../../hooks/useBookingPriceCalculator";
import { MOCK_DELIVERY_CHARGE } from "../../components/checkout/DeliveryMethodSelector";

import BookingDetailsRecap from "../../components/checkout/BookingDetailsRecap";
import RenterDetailsForm from "../../components/checkout/RenterDetailsForm";
import DeliveryMethodSelector from "../../components/checkout/DeliveryMethodSelector";
import AdditionalInfoField from "../../components/checkout/AdditionalInfoField";
import BookingSummarySidebar from "../../components/checkout/BookingSummarySidebar";

/**
 * Reads booking context (listing + dates/times/days) from navigation
 * state, set by ListingDetailPage's handleBookNow. There is no
 * /checkout/:listingId GET endpoint to re-fetch this from on a hard
 * refresh — by design, since dates/times are a draft selection that
 * only exists in the renter's current session until a real booking is
 * submitted. If state is missing (direct URL visit, refresh, back-
 * forward cache miss), redirect back to the listing rather than
 * rendering a broken/empty checkout page.
 */
export default function CheckoutPage() {
  const { listingId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const bookingContext = location.state;

  // ── Guard: no navigation state means this page was loaded directly ──
  if (!bookingContext || !bookingContext.listing) {
    navigate(`/listing/${listingId}`, { replace: true });
    return null;
  }

  const { listing, checkInDate, checkOutDate, pickupTime, dropoffTime, days } = bookingContext;
  const showVehicleFlow = isVehicleCategory(listing.categorySlug);
  // Delivery Method is now available for every category — gated only by
  // the listing's own enableDelivery flag, not by category. License
  // fields + mandatory host verification remain vehicle/bike-only
  // (showVehicleFlow), since that rule is unrelated to delivery.
  const showDeliveryStep = listing.enableDelivery;

  // ── Renter details form state ────────────────────────────────────
  const [renterForm, setRenterForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    licenseNumber: "",
    licenseValidity: "",
    dob: "",
  });

  // ── License upload — only ever used when showVehicleFlow is true,
  // but the hook is unconditional (hooks can't be called conditionally)
  // and simply goes unused for non-vehicle categories. ────────────────
  const licenseUpload = useCloudinaryUpload("license_docs", null);

  // ── Delivery method state — irrelevant/unused when showDeliveryStep
  // is false, since DeliveryMethodSelector never mounts in that case. ──
  const [deliveryMethod, setDeliveryMethod] = useState("SELF_PICKUP");
  const [addressMode, setAddressMode] = useState("CURRENT_LOCATION");
  const [deliveryAddress, setDeliveryAddress] = useState("");

  const handleAddressModeChange = (mode, manualValue) => {
    setAddressMode(mode);
    if (mode === "CURRENT_LOCATION") {
      setDeliveryAddress("Koramangala 4th Block, Bangalore, Karnataka 560034, India");
    } else if (manualValue !== undefined) {
      setDeliveryAddress(manualValue);
    } else {
      setDeliveryAddress("");
    }
  };

  // ── Additional info ──────────────────────────────────────────────
  const [additionalInfo, setAdditionalInfo] = useState("");

  // ── Pricing (no coupon yet — that's Payment-page-only) ───────────
  const deliveryCharge = showDeliveryStep && deliveryMethod === "HOME_DELIVERY" ? MOCK_DELIVERY_CHARGE : 0;
  const pricing = useBookingPriceCalculator({
    pricePerDay: listing.pricePerDay,
    days,
    securityDeposit: listing.securityDeposit || 0,
    deliveryCharge,
    coupon: null,
  });

  // ── Dynamic step numbering — Delivery Method only counts as a step
  // when it's actually rendered, so non-vehicle checkouts go 1, 2, 3
  // instead of skipping to 1, 2, 4. ────────────────────────────────
  const stepNumbers = useMemo(() => {
    let n = 1;
    return {
      bookingDetails: n++,
      renterDetails: n++,
      deliveryMethod: showDeliveryStep ? n++ : null,
      additionalInfo: n++,
    };
  }, [showDeliveryStep]);

  const handleContinueToPayment = () => {
    if (!renterForm.fullName || !renterForm.email || !renterForm.phone) {
      toast.error("Please fill in your name, email, and phone number.");
      return;
    }
    if (showVehicleFlow) {
      if (!renterForm.licenseNumber || !renterForm.licenseValidity || !renterForm.dob) {
        toast.error("Driving license details are required for this category.");
        return;
      }
      if (!licenseUpload.cloudinaryUrl) {
        toast.error("Please upload a photo of your driving license.");
        return;
      }
    }
    if (showDeliveryStep && deliveryMethod === "HOME_DELIVERY" && !deliveryAddress) {
      toast.error("Please provide a delivery address.");
      return;
    }

    navigate("/payment", {
      state: {
        listing,
        checkInDate,
        checkOutDate,
        pickupTime,
        dropoffTime,
        days,
        renterForm,
        licenseImageUrl: showVehicleFlow ? licenseUpload.cloudinaryUrl : null,
        deliveryMethod: showDeliveryStep ? deliveryMethod : "SELF_PICKUP",
        deliveryAddress: showDeliveryStep && deliveryMethod === "HOME_DELIVERY" ? deliveryAddress : null,
        deliveryCharge,
        additionalInfo,
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-24">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── LEFT: form steps ───────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-5">
            <BookingDetailsRecap
              listing={listing}
              checkInDate={checkInDate}
              checkOutDate={checkOutDate}
              pickupTime={pickupTime}
              dropoffTime={dropoffTime}
              days={days}
              stepNumber={stepNumbers.bookingDetails}
            />

            <RenterDetailsForm
              form={renterForm}
              onChange={setRenterForm}
              showLicenseFields={showVehicleFlow}
              licenseUpload={licenseUpload}
              stepNumber={stepNumbers.renterDetails}
            />

            {showDeliveryStep && (
              <DeliveryMethodSelector
                method={deliveryMethod}
                onMethodChange={setDeliveryMethod}
                deliveryAddress={deliveryAddress}
                addressMode={addressMode}
                onAddressModeChange={handleAddressModeChange}
                pickupLocation={listing.pickupLocation}
                stepNumber={stepNumbers.deliveryMethod}
              />
            )}

            <AdditionalInfoField
              value={additionalInfo}
              onChange={setAdditionalInfo}
              stepNumber={stepNumbers.additionalInfo}
            />
          </div>

          {/* ── RIGHT: sticky summary ──────────────────────────────── */}
          <div className="lg:col-span-1 self-start sticky top-[20px]">
            <BookingSummarySidebar
              listing={listing}
              checkInDate={checkInDate}
              checkOutDate={checkOutDate}
              pickupTime={pickupTime}
              dropoffTime={dropoffTime}
              days={days}
              pricing={pricing}
              appliedCoupon={null}
              showTrustSection
            >
              <p className="flex items-start gap-2 text-[12px] text-[#475467] bg-[#F2FAF5] rounded-lg px-3 py-2.5 mt-4">
                You won't be charged yet. Payment will be processed in the next step.
              </p>
            </BookingSummarySidebar>
          </div>
        </div>
      </div>

      {/* ── Sticky footer action bar ────────────────────────────────── */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#EAECF0] px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
        <button
          onClick={() => navigate(`/listing/${listing.id}`)}
          className="flex items-center gap-1.5 h-11 px-4 border border-[#EAECF0] text-[#344054] text-sm font-bold rounded-xl hover:bg-[#F9FAFB] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Booking Details
        </button>
        <div className="text-right">
          <button
            onClick={handleContinueToPayment}
            className="flex items-center gap-1.5 h-11 px-6 bg-[#08B63E] hover:bg-[#069A34] text-white text-sm font-bold rounded-xl transition-colors shadow-[0_4px_14px_rgba(8,182,62,0.30)]"
          >
            Continue to Payment <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-[11px] text-[#98A2B3] mt-1">You can review your order before payment.</p>
        </div>
      </div>
    </div>
  );
}