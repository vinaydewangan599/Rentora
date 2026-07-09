// src/components/checkout/AdditionalInfoField.jsx

import { FileText } from "lucide-react";

const MAX_LENGTH = 200;

/**
 * Final, always-optional step — free-text special instructions.
 * stepNumber is passed in rather than hardcoded since this step's
 * number shifts depending on whether Delivery Method (step 3) was
 * rendered for this category.
 */
export default function AdditionalInfoField({ value, onChange, stepNumber }) {
  return (
    <div className="bg-white rounded-2xl border border-[#EAECF0] p-5">
      <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#101828] mb-1">
        <FileText className="w-4 h-4 text-[#08B63E]" />
        {stepNumber}. Additional Information <span className="text-[#98A2B3] font-medium">(Optional)</span>
      </h2>

      <textarea
        value={value}
        onChange={(e) => {
          if (e.target.value.length <= MAX_LENGTH) onChange(e.target.value);
        }}
        placeholder="Add special instructions&#10;e.g. I need the car with full fuel tank and clean condition."
        rows={3}
        className="w-full mt-3 border border-[#EAECF0] rounded-lg px-3 py-2 text-[13px] text-[#344054] outline-none focus:border-[#08B63E] resize-none"
      />
      <p className="text-right text-[11px] text-[#98A2B3] mt-1">{value.length}/{MAX_LENGTH}</p>
    </div>
  );
}