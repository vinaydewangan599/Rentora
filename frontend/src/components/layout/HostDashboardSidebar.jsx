// src/components/layout/HostDashboardSidebar.jsx
import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  CalendarCheck,
  Wallet,
  Star,
  BadgeCheck,
  CalendarDays,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import hostService from '../../services/hostService'

// ── Sidebar nav items ─────────────────────────────────────────
// Note: "Host Settings" was removed from here — profile, host/business
// details, and password/email management now live at /profile, shared
// with regular USER accounts too (see ProfileSettingsPage.jsx).
const NAV_ITEMS = [
  { label: 'Dashboard Overview', to: '/hosting/dashboard', icon: LayoutDashboard },
  { label: 'My Listings',        to: '/hosting/listings',  icon: ListChecks      },
  { label: 'Add New Listing',    to: '/hosting/add',       icon: PlusCircle      },
  { label: 'Manage Bookings',    to: '/hosting/bookings',  icon: CalendarCheck   },
  { label: 'Earnings & Payouts', to: '/hosting/earnings',  icon: Wallet          },
  { label: 'Reviews & Ratings',  to: '/hosting/reviews',   icon: Star            },
]

// ── Format a createdAt timestamp as "Jun 2026" ────────────────
function formatMemberSince(dateStr) {
  if (!dateStr) return '—'
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export default function HostDashboardSidebar() {
  const { user } = useAuth()

  const [stats, setStats] = useState(null)
  const [statsLoading, setStatsLoading] = useState(true)

  useEffect(() => {
    let isMounted = true
    hostService.getDashboard()
      .then((data) => { if (isMounted) setStats(data) })
      .catch((err) => {
        console.error('Failed to fetch sidebar stats:', err)
        if (isMounted) setStats(null)
      })
      .finally(() => { if (isMounted) setStatsLoading(false) })
    return () => { isMounted = false }
  }, [])

  return (
    <aside className="w-[240px] shrink-0 bg-white border-r border-[#EAECF0] min-h-[calc(100vh-64px)] flex flex-col">

      {/* ── Title ──────────────────────────────────────────── */}
      <div className="px-6 py-5 border-b border-[#EAECF0]">
        <h2 className="text-[17px] font-bold text-[#101828]">Hosting Dashboard</h2>
      </div>

      {/* ── Nav Items ──────────────────────────────────────── */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isAdd = item.to === '/hosting/add'

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
                  isActive
                    ? isAdd
                      ? 'bg-[#F2FAF5] text-[#08B63E] font-semibold'
                      : 'bg-[#F2FAF5] text-[#08B63E] font-semibold'
                    : 'text-[#475467] hover:bg-[#F9FAFB] hover:text-[#101828]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isAdd ? (
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isActive ? 'border-[#08B63E] text-[#08B63E]' : 'border-[#98A2B3] text-[#98A2B3] group-hover:border-[#475467] group-hover:text-[#475467]'
                    }`}>
                      <PlusCircle className="w-3.5 h-3.5" />
                    </div>
                  ) : (
                    <Icon className={`w-[18px] h-[18px] shrink-0 transition-colors ${
                      isActive ? 'text-[#08B63E]' : 'text-[#98A2B3] group-hover:text-[#475467]'
                    }`} />
                  )}
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* ── Host Info Card ──────────────────────────────────── */}
      <div className="mx-3 mb-4 p-4 bg-[#F9FAFB] rounded-2xl border border-[#EAECF0]">

        {/* Avatar + name + badge */}
        <div className="flex items-center gap-3 mb-3">
          <div className="relative shrink-0">
            {user?.profilePictureUrl ? (
              <img
                src={user.profilePictureUrl}
                alt={user.fullName}
                className="w-10 h-10 rounded-full object-cover ring-2 ring-[#E6F9EE]"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#08B63E] flex items-center justify-center text-white font-bold text-sm ring-2 ring-[#E6F9EE]">
                {user?.fullName?.charAt(0)?.toUpperCase() || 'H'}
              </div>
            )}
            {/* Online dot */}
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#08B63E] rounded-full border-2 border-white" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#101828] truncate leading-tight">
              {user?.fullName || 'Host'}
            </p>
            <span className="inline-flex items-center gap-1 mt-0.5 text-[11px] font-semibold bg-[#F2FAF5] text-[#08B63E] px-2 py-0.5 rounded-full border border-[#C3EDD4]">
              <BadgeCheck className="w-3 h-3" />
              Verified Host
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="space-y-2.5">
          {/* Active Listings */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#667085]">Active Listings</span>
            <span className="text-xs font-bold text-[#101828]">
              {statsLoading ? '—' : stats?.totalListingsCount ?? '—'}
            </span>
          </div>

          {/* Active Bookings */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#667085]">Active Bookings</span>
            <span className="text-xs font-bold text-[#101828]">
              {statsLoading ? '—' : stats?.activeBookingsCount ?? '—'}
            </span>
          </div>

          {/* Member Since */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#667085]">Member Since</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#ECFDF3] text-[#067647] px-2 py-0.5 rounded-full">
              <CalendarDays className="w-3 h-3" />
              {formatMemberSince(user?.createdAt)}
            </span>
          </div>
        </div>

        {/* View Host Profile link */}
        <a
          href="/profile"
          className="mt-3 w-full text-left text-xs font-semibold text-[#08B63E] hover:text-[#069A34] transition-colors flex items-center gap-1"
        >
          View Host Profile
          <span className="text-base leading-none">→</span>
        </a>
      </div>
    </aside>
  )
}