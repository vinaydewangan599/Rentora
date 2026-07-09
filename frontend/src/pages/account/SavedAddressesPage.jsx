// src/pages/account/SavedAddressesPage.jsx
import { useState, useEffect } from 'react'
import {
  MapPin, Plus, Pencil, Trash2, CheckCircle2, Star,
  AlertCircle,
} from 'lucide-react'
import { toast } from 'react-toastify'
import addressService from '../../services/addressService'
import AddressFormModal from '../../components/address/AddressFormModal'

// ── Main page ────────────────────────────────────────────────
export default function SavedAddressesPage() {
  const [addresses, setAddresses]             = useState([])
  const [loading, setLoading]                 = useState(true)
  const [error, setError]                     = useState(null)
  const [modalOpen, setModalOpen]             = useState(false)
  const [editingAddress, setEditingAddress]   = useState(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [busyId, setBusyId]                   = useState(null)

  const loadAddresses = () => {
    setLoading(true)
    addressService.getAddresses()
      .then(setAddresses)
      .catch((err) => {
        console.error('Failed to load addresses:', err)
        setError("We couldn't load your addresses right now.")
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadAddresses() }, [])

  const openAddModal  = () => { setEditingAddress(null); setModalOpen(true) }
  const openEditModal = (address) => { setEditingAddress(address); setModalOpen(true) }

  const handleSaved = (saved, isEdit) => {
    setModalOpen(false)
    if (isEdit) {
      setAddresses((prev) => prev.map((a) => (a.id === saved.id ? saved : a)))
    } else {
      setAddresses((prev) => [...prev, saved])
    }
  }

  const handleDelete = async (id) => {
    setBusyId(id)
    try {
      await addressService.deleteAddress(id)
      toast.success('Address deleted')
      loadAddresses()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete address')
    } finally {
      setBusyId(null)
      setConfirmDeleteId(null)
    }
  }

  const handleSetDefault = async (id) => {
    setBusyId(id)
    try {
      await addressService.setDefaultAddress(id)
      toast.success('Default address updated')
      loadAddresses()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update default address')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="max-w-[720px] mx-auto px-4 sm:px-6 py-10 space-y-6">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#101828]">Saved Addresses</h1>
          <p className="text-sm text-[#667085] mt-1">Manage the addresses linked to your account.</p>
        </div>
        <button
          onClick={openAddModal}
          className="hidden sm:flex items-center gap-2 h-10 px-4 bg-[#08B63E] text-white text-sm font-semibold rounded-xl hover:bg-[#069A34] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Address
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => <div key={i} className="bg-[#F2F4F7] rounded-2xl h-[120px] animate-pulse" />)}
        </div>
      ) : error ? (
        <div className="bg-white rounded-2xl border border-[#EAECF0] p-10 text-center">
          <AlertCircle className="w-8 h-8 text-[#F79009] mx-auto mb-3" />
          <p className="text-[14px] font-semibold text-[#344054]">{error}</p>
        </div>
      ) : addresses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-[#D0D5DD] p-10 text-center">
          <MapPin className="w-8 h-8 text-[#D0D5DD] mx-auto mb-3" />
          <p className="text-sm font-semibold text-[#344054] mb-1">No addresses saved yet</p>
          <p className="text-xs text-[#667085] mb-4">Add an address to speed up host registration and checkout.</p>
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 h-10 px-4 bg-[#08B63E] text-white text-sm font-semibold rounded-xl hover:bg-[#069A34] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Address
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((address) => (
            <div key={address.id} className="bg-white rounded-2xl border border-[#EAECF0] p-5 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#F2FAF5] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-[#08B63E]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-sm font-semibold text-[#101828]">{address.addressLine1}</p>
                    {address.isDefault && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-[#ECFDF3] text-[#067647] px-2 py-0.5 rounded-full">
                        <Star className="w-2.5 h-2.5 fill-[#067647]" /> Default
                      </span>
                    )}
                    {address.isPermanent && (
                      <span className="text-[10px] font-bold bg-[#EFF8FF] text-[#175CD3] px-2 py-0.5 rounded-full">
                        Permanent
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
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {confirmDeleteId === address.id ? (
                  <>
                    <button
                      onClick={() => handleDelete(address.id)}
                      disabled={busyId === address.id}
                      className="h-8 px-3 rounded-lg text-xs font-semibold bg-[#F04438] text-white hover:bg-[#D92D20] transition-colors disabled:opacity-50"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(null)}
                      className="h-8 px-3 rounded-lg text-xs font-semibold text-[#667085] hover:text-[#344054] transition-colors"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    {!address.isDefault && (
                      <button
                        onClick={() => handleSetDefault(address.id)}
                        disabled={busyId === address.id}
                        title="Set as default"
                        className="w-8 h-8 rounded-lg hover:bg-[#F9FAFB] flex items-center justify-center transition-colors disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#98A2B3]" />
                      </button>
                    )}
                    <button
                      onClick={() => openEditModal(address)}
                      title="Edit"
                      className="w-8 h-8 rounded-lg hover:bg-[#F9FAFB] flex items-center justify-center transition-colors"
                    >
                      <Pencil className="w-4 h-4 text-[#98A2B3]" />
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId(address.id)}
                      title="Delete"
                      className="w-8 h-8 rounded-lg hover:bg-[#FFF3F2] flex items-center justify-center transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-[#F04438]" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}

          <button
            onClick={openAddModal}
            className="sm:hidden w-full h-11 border border-dashed border-[#D0D5DD] rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-[#667085] hover:border-[#08B63E] hover:text-[#08B63E] transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Address
          </button>
        </div>
      )}

      {modalOpen && (
        <AddressFormModal
          initial={editingAddress}
          onClose={() => setModalOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}