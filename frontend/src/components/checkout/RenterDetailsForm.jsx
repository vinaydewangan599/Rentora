// src/components/checkout/RenterDetailsForm.jsx

import { User } from "lucide-react";
import LicenseUploadField from "./LicenseUploadField";

/**
 * Step 2 — basic renter info, always collected. License fields are
 * rendered by the parent (CheckoutPage) deciding to mount this with
 * showLicenseFields=true only when isVehicleCategory(listing.categorySlug)
 * is true — kept as a single prop here rather than re-deriving the
 * category check inside this component, so there's one source of truth
 * (the helper in data/categories.js) for that decision.
 */
export default function RenterDetailsForm({ form, onChange, showLicenseFields, licenseUpload, stepNumber }) {
  const handleField = (field) => (e) => onChange({ ...form, [field]: e.target.value });

  return (
    <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
      <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#101828] mb-4">
        <User className="w-4 h-4 text-[#08B63E]" />
        {stepNumber}. Renter Details
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-[12px] font-semibold text-[#344054] mb-1">Full Name</label>
          <input
            type="text"
            value={form.fullName}
            onChange={handleField("fullName")}
            placeholder="Enter your full name"
            className="w-full h-10 px-3 border border-[#EAECF0] rounded-lg text-[13px] text-[#344054] outline-none focus:border-[#08B63E]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-[#344054] mb-1">Email Address</label>
          <input
            type="email"
            value={form.email}
            onChange={handleField("email")}
            placeholder="you@example.com"
            className="w-full h-10 px-3 border border-[#EAECF0] rounded-lg text-[13px] text-[#344054] outline-none focus:border-[#08B63E]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-[#344054] mb-1">Phone Number</label>
          <input
            type="tel"
            value={form.phone}
            onChange={handleField("phone")}
            placeholder="+91 00000 00000"
            className="w-full h-10 px-3 border border-[#EAECF0] rounded-lg text-[13px] text-[#344054] outline-none focus:border-[#08B63E]"
          />
        </div>
      </div>

      {showLicenseFields && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-[12px] font-semibold text-[#344054] mb-1">Driving License Number</label>
              <input
                type="text"
                value={form.licenseNumber}
                onChange={handleField("licenseNumber")}
                placeholder="e.g. KA01 20180012345"
                className="w-full h-10 px-3 border border-[#EAECF0] rounded-lg text-[13px] text-[#344054] outline-none focus:border-[#08B63E]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#344054] mb-1">License Validity</label>
              <input
                type="date"
                value={form.licenseValidity}
                onChange={handleField("licenseValidity")}
                className="w-full h-10 px-3 border border-[#EAECF0] rounded-lg text-[13px] text-[#344054] outline-none focus:border-[#08B63E]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#344054] mb-1">Date of Birth</label>
              <input
                type="date"
                value={form.dob}
                onChange={handleField("dob")}
                className="w-full h-10 px-3 border border-[#EAECF0] rounded-lg text-[13px] text-[#344054] outline-none focus:border-[#08B63E]"
              />
            </div>
          </div>

          <LicenseUploadField {...licenseUpload} />

          <p className="text-[11px] text-[#98A2B3] mt-3">
            Your license details and photo will be shared with the host for verification before your booking is confirmed.
          </p>
        </>
      )}
    </div>
  );
}