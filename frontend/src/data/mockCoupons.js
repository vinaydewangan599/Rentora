// src/data/mockCoupons.js

/**
 * Mock coupon codes shown in the "Apply Coupon" panel on the Payment page.
 *
 * IMPORTANT: There is no Coupon/PromoCode entity on the backend yet.
 * These are hardcoded here, isolated in this single file, so wiring in a
 * real `POST /coupons/validate` (or similar) endpoint later only touches
 * this file + ApplyCouponPanel.jsx, nothing else in the payment flow.
 *
 * type: "PERCENTAGE" | "FLAT"
 *   - PERCENTAGE → value is a percent (e.g. 10 = 10% off), capped by maxDiscount
 *   - FLAT       → value is a flat rupee amount off, maxDiscount is ignored
 *
 * minOrderAmount: subtotal (before service fee/deposit) must be >= this
 * for the coupon to be applicable.
 */
export const MOCK_COUPONS = [
  {
    code: "REN10",
    type: "PERCENTAGE",
    value: 10,
    maxDiscount: 1000,
    minOrderAmount: 3000,
    label: "Get 10% OFF up to ₹1000",
    isBestOffer: true,
  },
  {
    code: "REN50",
    type: "FLAT",
    value: 50,
    maxDiscount: null,
    minOrderAmount: 1500,
    label: "Flat ₹50 OFF",
    isBestOffer: false,
  },
  {
    code: "REN100",
    type: "FLAT",
    value: 100,
    maxDiscount: null,
    minOrderAmount: 2500,
    label: "Flat ₹100 OFF",
    isBestOffer: false,
  },
  {
    code: "WELCOME5",
    type: "PERCENTAGE",
    value: 5,
    maxDiscount: 500,
    minOrderAmount: 2000,
    label: "5% OFF up to ₹500",
    isBestOffer: false,
  },
];

/**
 * Computes the discount amount for a given coupon against a subtotal.
 * Returns 0 if the coupon doesn't apply (below minOrderAmount).
 *
 * Kept here (not in the price calculator hook) so the coupon-specific
 * rules — percentage capping, flat amounts, min-order gating — live next
 * to the data they operate on. The price hook just calls this and adds
 * the result into its total.
 */
export function calculateCouponDiscount(coupon, subtotal) {
  if (!coupon || subtotal < coupon.minOrderAmount) return 0;

  if (coupon.type === "FLAT") {
    return Math.min(coupon.value, subtotal);
  }

  // PERCENTAGE
  const raw = (subtotal * coupon.value) / 100;
  const capped = coupon.maxDiscount != null ? Math.min(raw, coupon.maxDiscount) : raw;
  return Math.round(capped);
}

/**
 * Safe lookup by code (case-insensitive), used when the user types a
 * coupon code manually instead of picking from the list.
 */
export const findCouponByCode = (code) =>
  MOCK_COUPONS.find((c) => c.code.toLowerCase() === String(code).trim().toLowerCase()) || null;