// src/pages/host/MyListingsPage.jsx
import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  PlusCircle, Search, Filter, ChevronDown, ChevronLeft, ChevronRight,
  ListChecks, CheckCircle2, PauseCircle, Eye, CalendarCheck, MoreVertical,
  Loader2, AlertCircle,
} from 'lucide-react'
import { toast } from 'react-toastify'
import listingService from '../../services/listingService'

const PAGE_SIZE = 5

export default function MyListingsPage() {
  const navigate = useNavigate()

  // ── API state ──────────────────────────────────────────────
  const [listings,  setListings]  = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState(null)

  // ── Filter / pagination state ────────────────────────────
  const [search,         setSearch]         = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All Categories')
  const [statusFilter,   setStatusFilter]   = useState('All Status')
  const [sortBy,         setSortBy]         = useState('Newest')
  const [currentPage,    setCurrentPage]    = useState(1)
  const [openMenuId,     setOpenMenuId]     = useState(null)
  const [actionLoadingId,setActionLoadingId]= useState(null) // listing id currently being toggled/deleted

  // ── Close the action menu when clicking anywhere outside it ──
  const menuRef = useRef(null)
  useEffect(() => {
    if (!openMenuId) return
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenuId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [openMenuId])

  // ── Fetch listings from backend ──────────────────────────
  const fetchListings = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const data = await listingService.getMyListings()
      setListings(data)
    } catch (err) {
      setLoadError(err?.response?.data?.message || 'Failed to load your listings.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchListings()
  }, [fetchListings])

  // ── Derive status label from backend isAvailable/isActive ──
  // isActive=false  -> Deleted (shouldn't appear, backend excludes from active set normally,
  //                    but my-listings returns all, so guard just in case)
  // isAvailable=false -> Inactive (paused by host)
  // isAvailable=true  -> Active
  const getStatusLabel = (listing) => {
    if (!listing.isActive)    return 'Deleted'
    if (!listing.isAvailable) return 'Inactive'
    return 'Active'
  }

  // ── Normalize listing into the shape this page's UI expects ─
  const normalized = useMemo(() => {
    return listings
      .filter((l) => l.isActive) // hide soft-deleted listings entirely
      .map((l) => ({
        id:           l.id,
        title:        l.title,
        addedOn:      l.createdAt
          ? new Date(l.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
          : '—',
        category:     l.categoryName,
        categoryIcon: l.categoryIcon,
        price:        l.pricePerDay,
        bookings:     l.bookingCount ?? 0, // Phase 3 will populate real counts
        views:        l.viewCount ?? 0,    // Phase 3 will populate real counts
        status:       getStatusLabel(l),
        image:        l.primaryImageUrl || l.images?.[0]?.imageUrl || '',
      }))
  }, [listings])

  // ── Stat values derived from normalized data ─────────────
  const totalListings    = normalized.length
  const activeListings   = normalized.filter((l) => l.status === 'Active').length
  const inactiveListings = normalized.filter((l) => l.status === 'Inactive').length
  const totalViews       = normalized.reduce((sum, l) => sum + l.views, 0)
  const totalBookings    = normalized.reduce((sum, l) => sum + l.bookings, 0)

  const STAT_CARDS = [
    { label: 'Total Listings',    value: totalListings,                 sub: 'Active Items',  icon: ListChecks,    iconBg: 'bg-[#F2FAF5]', iconColor: 'text-[#08B63E]' },
    { label: 'Active Listings',   value: activeListings,                sub: 'Currently Live', icon: CheckCircle2,  iconBg: 'bg-[#ECFDF3]', iconColor: 'text-[#08B63E]' },
    { label: 'Inactive Listings', value: inactiveListings,              sub: 'Not Live',       icon: PauseCircle,   iconBg: 'bg-[#FFFAEB]', iconColor: 'text-[#F79009]' },
    { label: 'Total Views',       value: totalViews.toLocaleString(),   sub: 'This Month',     icon: Eye,           iconBg: 'bg-[#EFF8FF]', iconColor: 'text-[#1570EF]' },
    { label: 'Total Bookings',    value: totalBookings,                 sub: 'All Time',       icon: CalendarCheck, iconBg: 'bg-[#F4EEFF]', iconColor: 'text-[#7839EE]' },
  ]

  // ── Filtering + sorting ──────────────────────────────────
  const filteredListings = useMemo(() => {
    let result = [...normalized]

    if (search.trim()) {
      result = result.filter((l) =>
        l.title.toLowerCase().includes(search.trim().toLowerCase())
      )
    }
    if (categoryFilter !== 'All Categories') {
      result = result.filter((l) => l.category === categoryFilter)
    }
    if (statusFilter !== 'All Status') {
      result = result.filter((l) => l.status === statusFilter)
    }

    if (sortBy === 'Newest') {
      result.sort((a, b) => b.id - a.id)
    } else if (sortBy === 'Price: High to Low') {
      result.sort((a, b) => b.price - a.price)
    } else if (sortBy === 'Price: Low to High') {
      result.sort((a, b) => a.price - b.price)
    } else if (sortBy === 'Most Bookings') {
      result.sort((a, b) => b.bookings - a.bookings)
    }

    return result
  }, [normalized, search, categoryFilter, statusFilter, sortBy])

  // ── Pagination ────────────────────────────────────────────
  const totalPages   = Math.max(1, Math.ceil(filteredListings.length / PAGE_SIZE))
  const paginated    = filteredListings.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  const categories = ['All Categories', ...new Set(normalized.map((l) => l.category).filter(Boolean))]

  // ── Actions: toggle availability (Pause/Activate) ─────────
  const handleToggleAvailability = async (listingId) => {
    setOpenMenuId(null)
    setActionLoadingId(listingId)
    try {
      const updated = await listingService.toggleAvailability(listingId)
      setListings((prev) => prev.map((l) => l.id === listingId ? updated : l))
      toast.success(updated.isAvailable ? 'Listing activated.' : 'Listing paused.')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update listing status.')
    } finally {
      setActionLoadingId(null)
    }
  }

  // ── Actions: delete (soft delete) ─────────────────────────
  const handleDelete = async (listingId) => {
    setOpenMenuId(null)
    if (!window.confirm('Are you sure you want to delete this listing? This cannot be undone.')) return

    setActionLoadingId(listingId)
    try {
      await listingService.deleteListing(listingId)
      setListings((prev) => prev.filter((l) => l.id !== listingId))
      toast.success('Listing deleted successfully.')
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to delete listing.')
    } finally {
      setActionLoadingId(null)
    }
  }

  // ── Loading state ──────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="w-full flex items-center justify-center py-24">
        <Loader2 className="w-6 h-6 text-[#08B63E] animate-spin" />
      </div>
    )
  }

  // ── Error state ────────────────────────────────────────────
  if (loadError) {
    return (
      <div className="w-full flex flex-col items-center justify-center py-24 gap-3">
        <AlertCircle className="w-8 h-8 text-[#F04438]" />
        <p className="text-sm text-[#667085]">{loadError}</p>
        <button
          onClick={fetchListings}
          className="h-[40px] px-4 bg-[#08B63E] text-white text-sm font-semibold rounded-xl hover:bg-[#069A34] transition-colors"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="w-full mx-auto space-y-6">

      {/* ── Header ─────────────────────────────────────── */}
      <div className="flex items-center justify-between w-full">
        <div>
          <h1 className="text-2xl font-bold text-[#101828]">My Listings</h1>
          <p className="text-sm text-[#667085] mt-0.5">
            Manage all your listed items, edit details, and track performance.
          </p>
        </div>
        <Link
          to="/hosting/add"
          className="inline-flex items-center gap-2 h-[44px] px-5 bg-[#08B63E] text-white text-sm font-bold rounded-xl hover:bg-[#069A34] transition-colors whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          Add New Listing
        </Link>
      </div>

      {/* ── Stat Cards ─────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {STAT_CARDS.map(({ label, value, sub, icon: Icon, iconBg, iconColor }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EAECF0] p-5 flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
              <Icon className={`w-5 h-5 ${iconColor}`} />
            </div>
            <div>
              <p className="text-xs text-[#667085]">{label}</p>
              <p className="text-xl font-bold text-[#101828] leading-tight">{value}</p>
              <p className="text-[11px] text-[#98A2B3]">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Filter Row ─────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#98A2B3]" />
          <input
            type="text"
            placeholder="Search listings by name"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1) }}
            className="w-full h-[44px] pl-10 pr-3.5 border border-[#D0D5DD] rounded-xl text-sm text-[#101828] placeholder-[#98A2B3] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all bg-white"
          />
        </div>

        {/* Category dropdown */}
        <SelectDropdown
          value={categoryFilter}
          onChange={(v) => { setCategoryFilter(v); setCurrentPage(1) }}
          options={categories}
        />

        {/* Status dropdown */}
        <SelectDropdown
          value={statusFilter}
          onChange={(v) => { setStatusFilter(v); setCurrentPage(1) }}
          options={['All Status', 'Active', 'Inactive']}
        />

        {/* Sort dropdown */}
        <SelectDropdown
          value={`Sort by: ${sortBy}`}
          onChange={(v) => setSortBy(v.replace('Sort by: ', ''))}
          options={['Sort by: Newest', 'Sort by: Price: High to Low', 'Sort by: Price: Low to High', 'Sort by: Most Bookings']}
        />

        {/* Filters button */}
        <button className="flex items-center gap-2 h-[44px] px-4 border border-[#D0D5DD] rounded-xl text-sm font-semibold text-[#344054] bg-white hover:bg-[#F9FAFB] transition-colors whitespace-nowrap">
          <Filter className="w-4 h-4" />
          Filters
        </button>
      </div>

      {/* ── Table ──────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-[#EAECF0] overflow-visible">
        <div className="grid grid-cols-[2.5fr_1.2fr_0.8fr_0.7fr_0.7fr_0.9fr_1fr] gap-2 px-6 py-3 bg-[#F9FAFB] border-b border-[#EAECF0] rounded-t-2xl">
          <span className="text-xs font-semibold text-[#667085]">Listing</span>
          <span className="text-xs font-semibold text-[#667085]">Category</span>
          <span className="text-xs font-semibold text-[#667085]">Price</span>
          <span className="text-xs font-semibold text-[#667085]">Bookings</span>
          <span className="text-xs font-semibold text-[#667085]">Views</span>
          <span className="text-xs font-semibold text-[#667085]">Status</span>
          <span className="text-xs font-semibold text-[#667085]">Actions</span>
        </div>

        {/* Empty state */}
        {paginated.length === 0 && (
          <div className="px-6 py-12 text-center text-sm text-[#667085]">
            {normalized.length === 0
              ? <>You haven't created any listings yet. <Link to="/hosting/add" className="text-[#08B63E] font-semibold hover:underline">Add your first listing</Link>.</>
              : 'No listings match your filters.'}
          </div>
        )}

        {/* Table rows */}
        {paginated.map((listing) => (
          <div
            key={listing.id}
            className="grid grid-cols-[2.5fr_1.2fr_0.8fr_0.7fr_0.7fr_0.9fr_1fr] gap-2 px-6 py-4 border-b border-[#F2F4F7] last:border-0 last:rounded-b-2xl items-center hover:bg-[#F9FAFB]/50 transition-colors"
          >
            {/* Listing image + title */}
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={listing.image}
                alt={listing.title}
                className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[#EAECF0] bg-[#F2F4F7]"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#101828] truncate">{listing.title}</p>
                <p className="text-xs text-[#98A2B3] mt-0.5">Added on {listing.addedOn}</p>
              </div>
            </div>

            {/* Category */}
            <div className="flex items-center gap-1.5 text-sm text-[#475467]">
              <span>{listing.categoryIcon}</span>
              <span className="truncate">{listing.category}</span>
            </div>

            {/* Price */}
            <div className="text-sm text-[#101828]">
              ₹{Number(listing.price).toLocaleString('en-IN')} <span className="text-[#98A2B3]">/ day</span>
            </div>

            {/* Bookings */}
            <div className="text-sm text-[#101828]">{listing.bookings}</div>

            {/* Views */}
            <div className="text-sm text-[#101828]">{listing.views}</div>

            {/* Status */}
            <div>
              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                listing.status === 'Active'
                  ? 'bg-[#ECFDF3] text-[#067647]'
                  : 'bg-[#FFFAEB] text-[#B54708]'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${
                  listing.status === 'Active' ? 'bg-[#08B63E]' : 'bg-[#F79009]'
                }`} />
                {listing.status}
              </span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate(`/hosting/listings/${listing.id}/edit`)}
                className="h-[34px] px-3.5 border border-[#D0D5DD] rounded-lg text-xs font-semibold text-[#344054] hover:bg-[#F9FAFB] hover:border-[#08B63E] hover:text-[#08B63E] transition-colors"
              >
                Edit
              </button>
              <div className="relative" ref={openMenuId === listing.id ? menuRef : null}>
                <button
                  onClick={() => setOpenMenuId(openMenuId === listing.id ? null : listing.id)}
                  disabled={actionLoadingId === listing.id}
                  className="w-[34px] h-[34px] rounded-lg flex items-center justify-center hover:bg-[#F9FAFB] transition-colors disabled:opacity-50"
                >
                  {actionLoadingId === listing.id
                    ? <Loader2 className="w-4 h-4 text-[#98A2B3] animate-spin" />
                    : <MoreVertical className="w-4 h-4 text-[#98A2B3]" />}
                </button>
                {openMenuId === listing.id && (
                  <div className="absolute right-0 top-9 w-44 bg-white rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.10)] border border-[#EAECF0] py-1 z-50">
                    <button
                      onClick={() => { setOpenMenuId(null); navigate(`/hosting/listings/${listing.id}/view`) }}
                      className="w-full text-left px-4 py-2 text-sm text-[#344054] hover:bg-[#F9FAFB] transition-colors"
                    >
                      View Listing
                    </button>
                    <button
                      onClick={() => handleToggleAvailability(listing.id)}
                      className="w-full text-left px-4 py-2 text-sm text-[#344054] hover:bg-[#F9FAFB] transition-colors"
                    >
                      {listing.status === 'Active' ? 'Pause Listing' : 'Activate Listing'}
                    </button>
                    <button
                      onClick={() => handleDelete(listing.id)}
                      className="w-full text-left px-4 py-2 text-sm text-[#F04438] hover:bg-[#FFF3F2] transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Pagination ─────────────────────────────────── */}
      {filteredListings.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-[#667085]">
            Showing {paginated.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1} to{' '}
            {Math.min(currentPage * PAGE_SIZE, filteredListings.length)} of {filteredListings.length} listings
          </p>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="w-9 h-9 rounded-lg border border-[#D0D5DD] flex items-center justify-center text-[#667085] hover:bg-[#F9FAFB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }).map((_, i) => {
              const page = i + 1
              return (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors ${
                    currentPage === page
                      ? 'bg-[#08B63E] text-white'
                      : 'border border-[#D0D5DD] text-[#344054] hover:bg-[#F9FAFB]'
                  }`}
                >
                  {page}
                </button>
              )
            })}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="w-9 h-9 rounded-lg border border-[#D0D5DD] flex items-center justify-center text-[#667085] hover:bg-[#F9FAFB] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Reusable select dropdown ─────────────────────────────────
function SelectDropdown({ value, onChange, options }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-[44px] pl-3.5 pr-9 border border-[#D0D5DD] rounded-xl text-sm text-[#344054] focus:outline-none focus:border-[#08B63E] focus:ring-2 focus:ring-[#08B63E]/20 transition-all appearance-none bg-white cursor-pointer min-w-[150px]"
      >
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#98A2B3] pointer-events-none" />
    </div>
  )
}