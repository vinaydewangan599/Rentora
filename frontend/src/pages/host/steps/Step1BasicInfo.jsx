// src/pages/host/steps/Step1BasicInfo.jsx
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateFormData, nextStep } from '../../../store/slices/listingSlice'
import { Bold, Italic, List, AlignLeft, Link as LinkIcon } from 'lucide-react'
import { toast } from 'react-toastify'
import listingService from '../../../services/listingService'

// ── Condition options — static, not from backend ─────────────
const CONDITIONS = [
  { value: 'LIKE_NEW',     label: 'Like New'     },
  { value: 'EXCELLENT',    label: 'Excellent'    },
  { value: 'GOOD',         label: 'Good'         },
  { value: 'FAIR',         label: 'Fair'         },
  { value: 'NEEDS_REPAIR', label: 'Needs Repair' },
]

export default function Step1BasicInfo() {
  const dispatch  = useDispatch()
  const formData  = useSelector((s) => s.listing.formData)

  // ── Categories fetched from backend ────────────────────────
  const [categories,        setCategories]        = useState([])
  const [loadingCategories, setLoadingCategories]  = useState(true)

  useEffect(() => {
    let isMounted = true

    const fetchCategories = async () => {
      try {
        const data = await listingService.getCategories()
        if (isMounted) setCategories(data)
      } catch (err) {
        if (isMounted) toast.error('Failed to load categories. Please refresh the page.')
      } finally {
        if (isMounted) setLoadingCategories(false)
      }
    }

    fetchCategories()
    return () => { isMounted = false }
  }, [])

  const update = (field, value) => dispatch(updateFormData({ [field]: value }))

  const handleCategoryChange = (e) => {
    const cat = categories.find((c) => String(c.id) === e.target.value)
    dispatch(updateFormData({
      categoryId:   cat?.id   || '',
      categoryName: cat?.name || '',
      categoryIcon: cat?.icon || '',
    }))
  }

  // ── Validation ────────────────────────────────────────────
  const canContinue =
    formData.title.trim().length > 0 &&
    formData.categoryId &&
    formData.description.trim().length >= 10 &&
    formData.condition

  const handleContinue = () => {
    if (canContinue) dispatch(nextStep())
  }

  return (
    <div>
      {/* ── Basic Information ─────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-6 mb-5">
        <h2 className="text-lg font-bold text-[#101828] mb-5">Basic Information</h2>

        {/* Title + Category */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-[#344054] mb-1.5">
              Title <span className="text-[#F04438]">*</span>
            </label>
            <input
              type="text"
              placeholder="Enter a catchy title for your item"
              value={formData.title}
              onChange={(e) => update('title', e.target.value)}
              className="w-full h-[44px] px-3.5 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#344054] mb-1.5">
              Category <span className="text-[#F04438]">*</span>
            </label>
            <div className="relative">
              <select
                value={formData.categoryId}
                onChange={handleCategoryChange}
                disabled={loadingCategories}
                className="w-full h-[44px] pl-9 pr-4 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all appearance-none bg-white disabled:bg-[#F9FAFB] disabled:cursor-not-allowed"
              >
                <option value="">
                  {loadingCategories ? 'Loading categories...' : 'Select a category'}
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                ))}
              </select>
              {/* Grid icon */}
              <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-[#98A2B3]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
                </svg>
              </div>
              {/* Chevron */}
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-[#98A2B3]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-[#344054] mb-1.5">
            Description <span className="text-[#F04438]">*</span>
          </label>
          {/* Toolbar */}
          <div className="flex items-center gap-1 px-3 py-2 border border-b-0 border-[#D0D5DD] rounded-t-xl bg-[#F9FAFB]">
            {[
              { Icon: Bold,      title: 'Bold'           },
              { Icon: Italic,    title: 'Italic'         },
              { Icon: List,      title: 'Bullet list'    },
              { Icon: AlignLeft, title: 'Ordered list'   },
              { Icon: LinkIcon,  title: 'Link'           },
            ].map(({ Icon, title }) => (
              <button
                key={title}
                title={title}
                type="button"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#667085] hover:bg-[#EAECF0] hover:text-[#344054] transition-colors"
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            ))}
          </div>
          <div className="relative">
            <textarea
              placeholder="Describe your item, its features, condition, and anything important for renters to know..."
              value={formData.description}
              onChange={(e) => update('description', e.target.value)}
              maxLength={1000}
              rows={5}
              className="w-full px-3.5 py-3 border border-[#D0D5DD] rounded-b-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all resize-none"
            />
            <span className="absolute bottom-3 right-3 text-xs text-[#98A2B3]">
              {formData.description.length} / 1000
            </span>
          </div>
        </div>

        {/* Brand / Model / Condition */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#344054] mb-1.5">Brand</label>
            <input
              type="text"
              placeholder="Enter brand (optional)"
              value={formData.brand}
              onChange={(e) => update('brand', e.target.value)}
              className="w-full h-[44px] px-3.5 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#344054] mb-1.5">Model</label>
            <input
              type="text"
              placeholder="Enter model (optional)"
              value={formData.model}
              onChange={(e) => update('model', e.target.value)}
              className="w-full h-[44px] px-3.5 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#344054] mb-1.5">
              Condition <span className="text-[#F04438]">*</span>
            </label>
            <div className="relative">
              <select
                value={formData.condition}
                onChange={(e) => update('condition', e.target.value)}
                className="w-full h-[44px] px-3.5 pr-8 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all appearance-none bg-white"
              >
                <option value="">Select condition</option>
                {CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-[#98A2B3]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Item Details ──────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-6 mb-5">
        <h2 className="text-lg font-bold text-[#101828] mb-5">Item Details</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#344054] mb-1.5">
              What's Included
            </label>
            <textarea
              placeholder="List items, accessories, extras..."
              value={formData.whatsIncluded}
              onChange={(e) => update('whatsIncluded', e.target.value)}
              rows={3}
              className="w-full px-3.5 py-3 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all resize-none"
            />
            <p className="text-xs text-[#98A2B3] mt-1">Example: Charger, Battery, Case, Manual</p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#344054] mb-1.5">
              Item Specifications
            </label>
            <textarea
              placeholder="Add key specifications (optional)"
              value={formData.specifications}
              onChange={(e) => update('specifications', e.target.value)}
              rows={3}
              className="w-full px-3.5 py-3 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all resize-none"
            />
            <p className="text-xs text-[#98A2B3] mt-1">Example: 24MP, 4K Video, 18-55mm Lens</p>
          </div>
        </div>
      </div>

      {/* ── Save & Continue ───────────────────────────────── */}
      <div className="flex justify-start">
        <button
          onClick={handleContinue}
          disabled={!canContinue}
          className={`flex items-center gap-2 h-[44px] px-6 rounded-xl text-sm font-bold transition-all duration-200 ${
            canContinue
              ? 'bg-[#08B63E] text-white hover:bg-[#069A34] shadow-sm hover:shadow-md'
              : 'bg-[#EAECF0] text-[#98A2B3] cursor-not-allowed'
          }`}
        >
          Save & Continue
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  )
}