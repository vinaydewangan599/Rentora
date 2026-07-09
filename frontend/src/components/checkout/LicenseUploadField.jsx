// src/components/checkout/LicenseUploadField.jsx

import { useRef } from "react";
import { IdCard, Upload, X, Loader2 } from "lucide-react";

/**
 * Driving license photo upload, vehicle/bike categories only.
 *
 * Reuses useCloudinaryUpload exactly the way profile/shop photos do
 * elsewhere in the app (see hooks/useCloudinaryUpload.js) — same
 * upload/progress/preview/remove behavior, just pointed at a
 * 'license_docs' folder instead of 'profile_pics' / 'shop_photos'.
 *
 * This component is "dumb" about Cloudinary itself: CheckoutPage owns
 * the useCloudinaryUpload(...) call and passes the returned object down
 * as the `licenseUpload` prop, so the uploaded URL lives in CheckoutPage's
 * state alongside the rest of the renter details form — not buried
 * inside this component where the parent couldn't read it back out.
 */
export default function LicenseUploadField({ upload, remove, uploading, progress, previewUrl, error }) {
  const inputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) upload(file);
    e.target.value = ""; // allow re-selecting the same file later
  };

  return (
    <div>
      <label className="block text-[12px] font-semibold text-[#344054] mb-1">Driving License Photo</label>

      {previewUrl ? (
        <div className="relative w-full max-w-[280px] h-[160px] rounded-xl border border-[#EAECF0] overflow-hidden bg-[#F2F4F7]">
          <img src={previewUrl} alt="Driving license" className="w-full h-full object-cover" />
          {uploading && (
            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white">
              <Loader2 className="w-5 h-5 animate-spin mb-1" />
              <span className="text-[11px] font-semibold">{progress}%</span>
            </div>
          )}
          {!uploading && (
            <button
              type="button"
              onClick={remove}
              className="absolute top-2 right-2 w-7 h-7 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-[#FEF3F2]"
            >
              <X className="w-3.5 h-3.5 text-[#F04438]" />
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex flex-col items-center justify-center gap-2 w-full max-w-[280px] h-[120px] border-2 border-dashed border-[#EAECF0] rounded-xl text-[#667085] hover:border-[#08B63E] hover:text-[#08B63E] transition-colors"
        >
          {uploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span className="text-[12px] font-semibold">{progress}%</span>
            </>
          ) : (
            <>
              <IdCard className="w-6 h-6" />
              <span className="flex items-center gap-1.5 text-[12px] font-semibold">
                <Upload className="w-3.5 h-3.5" /> Upload license photo
              </span>
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {error && <p className="text-[11px] text-[#F04438] mt-1">{error}</p>}
    </div>
  );
}