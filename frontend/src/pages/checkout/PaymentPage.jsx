// src/pages/checkout/PaymentPage.jsx

import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, Loader2 } from "lucide-react";
import { toast } from "react-toastify";

import bookingService from "../../services/bookingService";
import paymentService from "../../services/paymentService";
import { useRazorpayScript } from "../../hooks/useRazorpayScript";
import { useBookingPriceCalculator } from "../../hooks/useBookingPriceCalculator";
import BookingSummarySidebar from "../../components/checkout/BookingSummarySidebar";
import ApplyCouponPanel from "../../components/checkout/ApplyCouponPanel";
import PaymentMethodSelector from "../../components/checkout/PaymentMethodSelector";

export default function PaymentPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const isRazorpayLoaded = useRazorpayScript();

  const checkoutData = location.state;

  if (!checkoutData || !checkoutData.listing) {
    navigate("/", { replace: true });
    return null;
  }

  const {
    listing, checkInDate, checkOutDate, pickupTime, dropoffTime, days,
    deliveryCharge, deliveryMethod, deliveryAddress, renterForm,
    licenseImageUrl, additionalInfo,
  } = checkoutData;

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [upiId, setUpiId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pricing = useBookingPriceCalculator({
    pricePerDay: listing.pricePerDay,
    days,
    securityDeposit: listing.securityDeposit || 0,
    deliveryCharge: deliveryCharge || 0,
    coupon: appliedCoupon,
  });

  const buildBookingRequest = (gatewayMethod) => ({
    listingId: listing.id,
    checkInDate,
    checkOutDate,
    pickupTime,
    dropoffTime,
    fullName: renterForm.fullName,
    email: renterForm.email,
    phone: renterForm.phone,
    licenseNumber: renterForm.licenseNumber || null,
    licenseValidity: renterForm.licenseValidity || null,
    dob: renterForm.dob || null,
    licenseImageUrl: licenseImageUrl || null,
    deliveryMethod,
    deliveryAddress: deliveryAddress || null,
    additionalInfo: additionalInfo || null,
    couponCode: appliedCoupon?.code || null,
    paymentMethod: gatewayMethod,
  });

  const openRazorpayWidget = (order) => {
    const options = {
      key: order.keyId,
      amount: Math.round(order.amount * 100),
      currency: order.currency,
      name: "Rentora",
      description: listing.title,
      order_id: order.razorpayOrderId,
      prefill: {
        name: renterForm.fullName,
        email: renterForm.email,
        contact: renterForm.phone,
      },
      theme: { color: "#08B63E" },

      handler: async (response) => {
        try {
          const booking = await paymentService.verifyRazorpayPayment({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
          navigate("/booking-success", { state: { booking } });
        } catch (err) {
          console.error("Payment verification failed:", err);
          toast.error(err?.response?.data?.message || "Payment verification failed. If money was deducted, it will be refunded automatically.");
        } finally {
          setIsSubmitting(false);
        }
      },

      modal: {
        ondismiss: () => {
          setIsSubmitting(false);
          toast.info("Payment cancelled. No booking was created — you can try again anytime.");
        },
      },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  };

  const handlePay = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      if (paymentMethod === "COD") {
        const booking = await bookingService.createBooking(buildBookingRequest("COD"));
        navigate("/booking-success", { state: { booking } });
        return;
      }

      if (!isRazorpayLoaded) {
        toast.error("Payment is still loading. Please wait a moment and try again.");
        setIsSubmitting(false);
        return;
      }

      const bookingRequest = buildBookingRequest("ONLINE");
      const order = await paymentService.createRazorpayOrder(bookingRequest);
      openRazorpayWidget(order);
    } catch (err) {
      console.error("Failed to start payment:", err);
      const message = err?.response?.data?.message || "Something went wrong. Please try again.";
      toast.error(message);
      setIsSubmitting(false);
    }
  };

  const payButtonLabel = paymentMethod === "COD"
    ? `Confirm Booking (Pay ₹${pricing.total.toLocaleString()} on Delivery)`
    : `Pay ₹${pricing.total.toLocaleString()}`;

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-24">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <div className="lg:col-span-2 space-y-5 order-2 lg:order-1">
            <BookingSummarySidebar
              listing={listing}
              checkInDate={checkInDate}
              checkOutDate={checkOutDate}
              pickupTime={pickupTime}
              dropoffTime={dropoffTime}
              days={days}
              pricing={pricing}
              appliedCoupon={appliedCoupon}
            >
              <ApplyCouponPanel
                subtotal={pricing.subtotal}
                appliedCoupon={appliedCoupon}
                onApply={setAppliedCoupon}
                onRemove={() => setAppliedCoupon(null)}
              />
            </BookingSummarySidebar>

            <PaymentMethodSelector
              method={paymentMethod}
              onMethodChange={setPaymentMethod}
              upiId={upiId}
              onUpiIdChange={setUpiId}
            />
          </div>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#EAECF0] px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 h-11 px-4 border border-[#EAECF0] text-[#344054] text-sm font-bold rounded-xl hover:bg-[#F9FAFB] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Checkout
        </button>
        <div className="text-right">
          <button
            onClick={handlePay}
            disabled={isSubmitting || (paymentMethod !== "COD" && !isRazorpayLoaded)}
            className="flex items-center gap-1.5 h-11 px-6 bg-[#08B63E] hover:bg-[#069A34] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl transition-colors shadow-[0_4px_14px_rgba(8,182,62,0.30)]"
          >
            {isSubmitting ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</>
            ) : (
              <><Lock className="w-4 h-4" /> {payButtonLabel}</>
            )}
          </button>
          <p className="text-[11px] text-[#98A2B3] mt-1">By proceeding, you agree to our Terms & Conditions.</p>
        </div>
      </div>
    </div>
  );
}