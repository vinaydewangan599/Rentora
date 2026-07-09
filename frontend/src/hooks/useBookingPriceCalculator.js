// src/hooks/useBookingPriceCalculator.js

import { useMemo } from "react";
import { calculateCouponDiscount } from "../data/mockCoupons";

/**
 * Service fee is charged at a flat 10% of the rental subtotal (base
 * rental only — before deposit/delivery), in line with typical
 * peer-to-peer rental marketplace guest fees (commonly 10-15%).
 * Single named constant so it's a one-line change later if this
 * becomes host-configurable or tiered on the backend.
 */
export const SERVICE_FEE_PERCENTAGE = 0.10;

/**
 * Centralizes all booking price math so CheckoutPage and PaymentPage
 * never compute totals differently from each other. Both pages should
 * call this hook with the same inputs and render whatever it returns —
 * neither page should do its own arithmetic on these fields.
 *
 * @param {number} pricePerDay     listing.pricePerDay
 * @param {number} days            computed nights/days (from ListingDetailPage)
 * @param {number} securityDeposit listing.securityDeposit (refundable, shown not summed into "charged now" mentally, but included in Total Amount per the design)
 * @param {number} deliveryCharge  0 if Self Pickup or non-vehicle category; mocked distance-based amount if Home Delivery selected
 * @param {object|null} coupon     a MOCK_COUPONS entry, or null if none applied
 */
export function useBookingPriceCalculator({
  pricePerDay = 0,
  days = 0,
  securityDeposit = 0,
  deliveryCharge = 0,
  coupon = null,
}) {
  return useMemo(() => {
    const subtotal = Math.round(pricePerDay * days);
    const serviceFee = Math.round(subtotal * SERVICE_FEE_PERCENTAGE);
    const couponDiscount = calculateCouponDiscount(coupon, subtotal);

    const total =
      subtotal +
      serviceFee +
      securityDeposit +
      deliveryCharge -
      couponDiscount;

    return {
      subtotal,
      serviceFee,
      securityDeposit,
      deliveryCharge,
      couponDiscount,
      total: Math.max(total, 0),
    };
  }, [pricePerDay, days, securityDeposit, deliveryCharge, coupon]);
}