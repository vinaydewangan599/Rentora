// src/services/paymentService.js
import api from './api'

const paymentService = {

  // ── Create a Razorpay order for a NOT-YET-CREATED booking ──
  // Sends the full booking form data (not a bookingId — no booking
  // exists yet for an online payment attempt). The backend validates
  // and prices it, stores it server-side keyed by the Razorpay order,
  // and only creates the actual Booking after verifyRazorpayPayment()
  // succeeds.
  createRazorpayOrder: async (bookingRequest) => {
    const res = await api.post('/payments/razorpay/order', { bookingRequest })
    return res.data.data // { razorpayOrderId, keyId, amount, currency, bookingId: null }
  },

  // ── Verify a completed payment ─────────────────────────────
  // Called from the Razorpay widget's success handler. The backend
  // recomputes the signature server-side, and ONLY on success creates
  // the real Booking — this call's response IS the newly created
  // booking, not just a confirmation flag.
  verifyRazorpayPayment: async ({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
    const res = await api.post('/payments/razorpay/verify', {
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    })
    return res.data.data // the created BookingResponse
  },
}

export default paymentService