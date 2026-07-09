// src/hooks/useRazorpayScript.js

import { useState, useEffect } from "react";

const SCRIPT_URL = "https://checkout.razorpay.com/v1/checkout.js";

/**
 * Loads Razorpay's Checkout.js exactly once, however many components
 * use this hook — checks for an existing <script> tag before injecting
 * a new one, so navigating to PaymentPage multiple times in one session
 * doesn't pile up duplicate script tags.
 *
 * Returns true once window.Razorpay is available and the widget can be
 * opened; PaymentPage should disable/hide the Pay button until then.
 */
export function useRazorpayScript() {
  const [isLoaded, setIsLoaded] = useState(!!window.Razorpay);

  useEffect(() => {
    if (window.Razorpay) {
      setIsLoaded(true);
      return;
    }

    const existing = document.querySelector(`script[src="${SCRIPT_URL}"]`);
    if (existing) {
      existing.addEventListener("load", () => setIsLoaded(true));
      return;
    }

    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => setIsLoaded(true);
    script.onerror = () => setIsLoaded(false);
    document.body.appendChild(script);
  }, []);

  return isLoaded;
}