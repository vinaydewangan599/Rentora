// src/pages/host/HostingDashboardPage.jsx
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  PlusCircle, IndianRupee, CalendarCheck, Home, Bell,
  ArrowUpRight, Star, BookOpen, Package, AlertCircle,
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import hostService from '../../services/hostService'

function formatDateLabel(dateStr) {
  if (!dateStr) return null
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short' })
}

export default function HostingDashboardPage() {
  const { user } = useAuth()
  const firstName = user?.fullName?.split(' ')[0] || 'Host'

  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let isMounted = true
    hostService.getDashboard()
      .then((data) => { if (isMounted) setDashboard(data) })
      .catch((err) => {
        console.error('Failed to fetch dashboard:', err)
        if (isMounted) setError("We couldn't load your dashboard right now.")
      })
      .finally(() => { if (isMounted) setLoading(false) })
    return () => { isMounted = false }
  }, [])

  if (loading) {
    return (
      <div className="w-full space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="bg-[#F2F4F7] rounded-2xl h-[140px] animate-pulse" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[#F2F4F7] rounded-2xl h-[320px] animate-pulse" />
          <div className="bg-[#F2F4F7] rounded-2xl h-[320px] animate-pulse" />
        </div>
      </div>
    )
  }

  if (error || !dashboard) {
    return (
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-10 text-center">
        <AlertCircle className="w-8 h-8 text-[#F79009] mx-auto mb-3" />
        <p className="text-[14px] font-semibold text-[#344054]">{error || 'Something went wrong.'}</p>
      </div>
    )
  }

  const STAT_CARDS = [
    {
      label: 'Total Earnings', value: `₹${dashboard.totalEarningsThisMonth?.toLocaleString() || 0}`, sub: 'This Month',
      icon: IndianRupee, iconBg: 'bg-[#F2FAF5]', iconColor: 'text-[#08B63E]', link: '/hosting/earnings',
    },
    {
      label: 'Active Bookings', value: dashboard.activeBookingsCount, sub: 'Confirmed Rentals',
      icon: CalendarCheck, iconBg: 'bg-[#EFF8FF]', iconColor: 'text-[#1570EF]', link: '/hosting/bookings',
    },
    {
      label: 'Total Listings', value: dashboard.totalListingsCount, sub: 'Active Listings',
      icon: Home, iconBg: 'bg-[#F4EEFF]', iconColor: 'text-[#7839EE]', link: '/hosting/listings',
    },
    {
      label: 'Pending Requests', value: dashboard.pendingRequestsCount, sub: 'Needs Action',
      icon: Bell, iconBg: 'bg-[#FFF3F2]', iconColor: 'text-[#F04438]',
      badge: dashboard.pendingRequestsCount > 0 ? dashboard.pendingRequestsCount : null, link: '/hosting/bookings',
    },
  ]

  return (
    <div className="w-full mx-auto space-y-6">
      <div className="flex items-start justify-between w-full">
        <div>
          <h1 className="text-2xl font-bold text-[#101828]">Welcome back, {firstName}! 👋</h1>
          <p className="text-sm text-[#667085] mt-0.5">Here's what's happening with your rentals today.</p>
        </div>
        <Link
          to="/hosting/add"
          className="inline-flex items-center gap-2 h-[40px] px-4 border border-[#D0D5DD] rounded-xl text-sm font-semibold text-[#344054] bg-white hover:bg-[#F9FAFB] hover:border-[#08B63E] hover:text-[#08B63E] transition-all whitespace-nowrap"
        >
          <PlusCircle className="w-4 h-4" />
          Add New Listing
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {STAT_CARDS.map(({ label, value, sub, icon: Icon, iconBg, iconColor, badge, link }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EAECF0] p-5 flex flex-col justify-between w-full">
            <div>
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center relative`}>
                  <Icon className={`w-5 h-5 ${iconColor}`} />
                  {badge && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#F04438] rounded-full flex items-center justify-center">
                      <span className="text-[9px] font-bold text-white">{badge}</span>
                    </span>
                  )}
                </div>
              </div>
              <p className="text-2xl font-bold text-[#101828]">{value}</p>
              <p className="text-xs text-[#667085] mt-1">{sub}</p>
            </div>
            <Link to={link} className="inline-flex items-center gap-1 mt-4 text-xs font-semibold text-[#08B63E] hover:text-[#069A34] transition-colors">
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
        <div className="bg-white rounded-2xl border border-[#EAECF0] p-5 flex flex-col justify-between w-full">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-[#101828]">Your Listings</h2>
              <Link to="/hosting/listings" className="text-xs font-semibold text-[#08B63E] hover:text-[#069A34] flex items-center gap-1">
                View all listings <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>

            {dashboard.recentListings.length === 0 ? (
              <p className="text-[13px] text-[#667085] py-6 text-center">No listings yet.</p>
            ) : (
              <div className="space-y-0 w-full">
                {dashboard.recentListings.map((listing) => (
                  <div key={listing.id} className="flex items-center gap-3 py-3 border-b border-[#F2F4F7] last:border-0 w-full">
                    <div className="w-14 h-14 rounded-xl bg-[#F2F4F7] flex items-center justify-center overflow-hidden shrink-0 border border-[#EAECF0]">
                      {listing.primaryImageUrl ? (
                        <img src={listing.primaryImageUrl} alt={listing.title} className="w-full h-full object-cover" />
                      ) : (
                        <Package className="w-5 h-5 text-[#D0D5DD]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold text-[#101828] truncate">{listing.title}</p>
                        <span className="shrink-0 text-[11px] font-semibold bg-[#ECFDF3] text-[#067647] px-2 py-0.5 rounded-full border border-[#ABEFC6]">
                          {listing.isAvailable ? 'Active' : 'Paused'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-[#667085]">
                        <span className="font-semibold text-[#344054]">₹{listing.pricePerDay}/day</span>
                        <span className="flex items-center gap-0.5">
                          <Star className="w-3 h-3 text-[#F79009] fill-[#F79009]" />
                          {listing.reviewCount > 0 ? `${listing.averageRating.toFixed(1)} (${listing.reviewCount})` : 'New'}
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          {listing.bookingCount} bookings
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <Link to="/hosting/add"
            className="mt-4 w-full h-[40px] border border-dashed border-[#D0D5DD] rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-[#667085] hover:border-[#08B63E] hover:text-[#08B63E] hover:bg-[#F2FAF5] transition-all">
            <PlusCircle className="w-4 h-4" />
            Add New Listing
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAECF0] p-5 flex flex-col justify-between w-full">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-[#101828]">Upcoming Bookings</h2>
              <Link to="/hosting/bookings" className="text-xs font-semibold text-[#08B63E] hover:text-[#069A34] flex items-center gap-1">
                View all <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>

            {dashboard.upcomingBookings.length === 0 ? (
              <p className="text-[13px] text-[#667085] py-6 text-center">No upcoming bookings.</p>
            ) : (
              <div className="space-y-0 w-full">
                {dashboard.upcomingBookings.map((booking) => {
                  const [day, month] = (formatDateLabel(booking.checkInDate) || '').split(' ')
                  return (
                    <div key={booking.id} className="flex items-center gap-3 py-3 border-b border-[#F2F4F7] last:border-0 w-full">
                      <div className="w-12 shrink-0 flex flex-col items-center justify-center bg-[#F2FAF5] rounded-xl py-2 border border-[#C3EDD4]">
                        <span className="text-lg font-bold text-[#101828] leading-none">{day}</span>
                        <span className="text-[10px] font-bold text-[#08B63E] mt-0.5">{month?.toUpperCase()}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#101828] truncate">{booking.listingTitle}</p>
                        <p className="text-xs text-[#667085] mt-0.5">{booking.renterFullName}</p>
                        <p className="text-xs text-[#98A2B3] mt-0.5">
                          {formatDateLabel(booking.checkInDate)} – {formatDateLabel(booking.checkOutDate)}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-semibold bg-[#F2FAF5] text-[#08B63E] px-2.5 py-1 rounded-full border border-[#C3EDD4]">
                        ₹{booking.totalAmount?.toLocaleString()}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
          <Link to="/hosting/bookings"
            className="mt-4 w-full h-[40px] flex items-center justify-center gap-1 text-sm font-semibold text-[#344054] hover:text-[#08B63E] transition-colors">
            View all bookings <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}