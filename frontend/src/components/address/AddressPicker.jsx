// src/components/address/AddressPicker.jsx
import { useState, useEffect } from 'react'
import { MapPin, Plus, CheckCircle2, Star, Loader2, AlertCircle } from 'lucide-react'
import { toast } from 'react-toastify'
import addressService from '../../services/addressService'
import AddressFormModal from './AddressFormModal'

/**
 * Flipkart/Amazon-style "select a saved address" picker — used in place
 * of the old free-text pickup-location autocomplete field. Fully
 * reuses the existing Saved Addresses module (addressService,
 * AddressFormModal) rather than duplicating address CRUD logic; this
 * component only adds the "select one as the pickup point" layer on
 * top of what SavedAddressesPage.jsx already does.
 *
 * Controlled by selectedAddressId — the parent (Step3Location /
 * EditListingPage) owns which address is chosen, exactly like every
 * other form field in this app's location flow.
 */
export default function AddressPicker({ selectedAddressId, onSelect }) {
  const [addresses, setAddresses] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  const loadAddresses = () => {
    setLoading(true)
    setError(null)
    addressService.getAddresses()
      .then((data) => {
        setAddresses(data)
        // If the host has exactly one address and none is selected yet,
        // auto-select it — same low-friction default Flipkart/Amazon
        // use when a buyer has a single saved address at checkout.
        if (data.length === 1 && !selectedAddressId) {
          onSelect(data[0])
        }
      })
      .catch((err) => {
        console.error('Failed to load addresses:', err)
        setError("We couldn't load your saved addresses right now.")
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadAddresses()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleAddressSaved = (saved) => {
    setModalOpen(false)
    setAddresses((prev) => [...prev, saved])
    // Newly-added address becomes the selection immediately — the host
    // just added it specifically to use it as this listing's pickup
    // point, so making them then also click to select it would be an
    // extra unnecessary step.
    onSelect(saved)
    toast.success('Address added and selected as pickup location.')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-5 h-5 text-[#08B63E] animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#FEE4E2] bg-[#FEF3F2] px-4 py-3">
        <AlertCircle className="w-4 h-4 text-[#F04438] shrink-0" />
        <p className="text-sm text-[#B42318]">{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-2.5">
      {addresses.length === 0 ? (
        <div className="bg-[#F9FAFB] rounded-xl border border-dashed border-[#D0D5DD] p-6 text-center">
          <MapPin className="w-6 h-6 text-[#D0D5DD] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#344054] mb-1">No saved addresses yet</p>
          <p className="text-xs text-[#667085] mb-4">
            Add an address to use as this listing's pickup point.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 h-10 px-4 bg-[#08B63E] text-white text-sm font-semibold rounded-xl hover:bg-[#069A34] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Address
          </button>
        </div>
      ) : (
        <>
          {addresses.map((address) => {
            const isSelected = selectedAddressId === address.id
            return (
              <button
                key={address.id}
                type="button"
                onClick={() => onSelect(address)}
                className={`w-full text-left rounded-xl border p-4 flex items-start gap-3 transition-colors ${
                  isSelected
                    ? 'border-[#08B63E] bg-[#F2FAF5] ring-1 ring-[#08B63E]'
                    : 'border-[#EAECF0] hover:border-[#C3EDD4] hover:bg-[#F9FAFB]'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                  isSelected ? 'bg-[#08B63E]' : 'bg-[#F2F4F7]'
                }`}>
                  {isSelected ? (
                    <CheckCircle2 className="w-4 h-4 text-white" />
                  ) : (
                    <MapPin className="w-4 h-4 text-[#98A2B3]" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <p className="text-sm font-semibold text-[#101828]">{address.addressLine1}</p>
                    {address.isDefault && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#ECFDF3] text-[#067647] px-2 py-0.5 rounded-full">
                        <Star className="w-2.5 h-2.5 fill-[#067647]" /> Default
                      </span>
                    )}
                  </div>
                  {address.addressLine2 && (
                    <p className="text-xs text-[#667085]">{address.addressLine2}</p>
                  )}
                  <p className="text-xs text-[#667085]">
                    {address.city}, {address.state} {address.pincode}, {address.country}
                  </p>
                </div>
              </button>
            )
          })}

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="w-full h-11 border border-dashed border-[#D0D5DD] rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-[#667085] hover:border-[#08B63E] hover:text-[#08B63E] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New Address
          </button>
        </>
      )}

      {modalOpen && (
        <AddressFormModal
          initial={null}
          onClose={() => setModalOpen(false)}
          onSaved={handleAddressSaved}
        />
      )}
    </div>
  )
}