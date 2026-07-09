// src/components/address/AddressFormModal.jsx
import { useState } from 'react'
import { Loader2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import addressService from '../../services/addressService'

const inputClass =
  'w-full h-11 px-3.5 rounded-xl border border-[#D0D5DD] text-sm text-[#101828] ' +
  'focus:outline-none focus:ring-2 focus:ring-[#08B63E]/20 focus:border-[#08B63E] transition-all'

const EMPTY_FORM = {
  addressLine1: '', addressLine2: '', city: '', state: '',
  pincode: '', country: 'India', isPermanent: false,
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-[#344054] mb-1.5">{label}</label>
      {children}
    </div>
  )
}

/**
 * Add/Edit Saved Address modal — extracted out of SavedAddressesPage.jsx
 * so it can be reused wherever an address needs to be added inline,
 * such as AddressPicker.jsx in the listing creation/edit flow. This is
 * the ONLY place address-form fields/validation live; both call sites
 * import this component rather than keeping their own copy.
 */
export default function AddressFormModal({ initial, onClose, onSaved }) {
  const [form, setForm]     = useState(initial ? { ...initial } : EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const isEdit = !!initial?.id

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))

  const handleSubmit = async () => {
    if (!form.addressLine1 || !form.city || !form.state || !form.pincode || !form.country) {
      toast.error('Please fill in all required fields')
      return
    }
    setSaving(true)
    try {
      const payload = {
        addressLine1: form.addressLine1.trim(),
        addressLine2: form.addressLine2?.trim() || null,
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.trim(),
        country: form.country.trim(),
        isPermanent: !!form.isPermanent,
      }
      const saved = isEdit
        ? await addressService.updateAddress(initial.id, payload)
        : await addressService.createAddress(payload)
      toast.success(isEdit ? 'Address updated' : 'Address added')
      onSaved(saved, isEdit)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[480px] max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAECF0]">
          <h2 className="text-base font-bold text-[#101828]">
            {isEdit ? 'Edit Address' : 'Add New Address'}
          </h2>
          <button onClick={onClose} className="w-8 h-8 rounded-full hover:bg-[#F9FAFB] flex items-center justify-center">
            <X className="w-4 h-4 text-[#667085]" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <Field label="Address Line 1">
            <input className={inputClass} value={form.addressLine1} onChange={set('addressLine1')} />
          </Field>
          <Field label="Address Line 2 (Optional)">
            <input className={inputClass} value={form.addressLine2 || ''} onChange={set('addressLine2')} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="City">
              <input className={inputClass} value={form.city} onChange={set('city')} />
            </Field>
            <Field label="State">
              <input className={inputClass} value={form.state} onChange={set('state')} />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Pincode">
              <input className={inputClass} value={form.pincode} onChange={set('pincode')} />
            </Field>
            <Field label="Country">
              <input className={inputClass} value={form.country} onChange={set('country')} />
            </Field>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={!!form.isPermanent}
              onChange={(e) => setForm((f) => ({ ...f, isPermanent: e.target.checked }))}
              className="w-4 h-4 rounded border-[#D0D5DD] text-[#08B63E] focus:ring-[#08B63E]"
            />
            <span className="text-sm text-[#344054]">This is my permanent address</span>
          </label>
        </div>

        <div className="flex items-center gap-3 px-6 py-4 border-t border-[#EAECF0]">
          <button
            onClick={handleSubmit}
            disabled={saving}
            className="h-10 px-5 bg-[#08B63E] text-white text-sm font-semibold rounded-xl hover:bg-[#069A34] transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {isEdit ? 'Save Changes' : 'Add Address'}
          </button>
          <button onClick={onClose} className="h-10 px-4 text-sm font-semibold text-[#667085] hover:text-[#344054] transition-colors">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}