// src/pages/host/EarningsPage.jsx
import { useState, useEffect } from 'react'
import {
  Wallet, CheckCircle2, Clock, ArrowUpFromLine, CalendarDays,
  Building2, HelpCircle, AlertCircle, Lock,
} from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import hostService from '../../services/hostService'

const CHART_PERIODS = [
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'Last 7 Days' },
  { key: 'month', label: 'This Month' },
  { key: 'sixmo', label: 'Last 6 Months' },
]

function formatDateTimeLabel(dateStr) {
  if (!dateStr) return null
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })
}

const STATUS_STYLES = {
  Completed:             { color: '#12B76A', bg: '#ECFDF3' },
  Pending:                { color: '#F79009', bg: '#FFFAEB' },
  'Awaiting Confirmation': { color: '#175CD3', bg: '#EFF8FF' },
  Cancelled:              { color: '#667085', bg: '#F2F4F7' },
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-[#EAECF0] rounded-xl shadow-lg px-4 py-2.5">
        <p className="text-xs text-[#667085]">{label}</p>
        <p className="text-sm font-bold text-[#101828]">
          ₹{payload[0].value.toLocaleString('en-IN')}
        </p>
      </div>
    )
  }
  return null
}

export default function EarningsPage() {
  const [activePeriod, setActivePeriod] = useState('month')
  const [earnings, setEarnings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let isMounted = true
    setLoading(true)
    hostService.getEarnings(activePeriod)
      .then((data) => { if (isMounted) setEarnings(data) })
      .catch((err) => {
        console.error('Failed to fetch earnings:', err)
        if (isMounted) setError("We couldn't load your earnings right now.")
      })
      .finally(() => { if (isMounted) setLoading(false) })
    return () => { isMounted = false }
  }, [activePeriod])

  if (loading && !earnings) {
    return (
      <div className="w-full space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="bg-[#F2F4F7] rounded-2xl h-[100px] animate-pulse" />)}
        </div>
        <div className="bg-[#F2F4F7] rounded-2xl h-[420px] animate-pulse" />
      </div>
    )
  }

  if (error || !earnings) {
    return (
      <div className="bg-white rounded-2xl border border-[#EAECF0] p-10 text-center">
        <AlertCircle className="w-8 h-8 text-[#F79009] mx-auto mb-3" />
        <p className="text-[14px] font-semibold text-[#344054]">{error || 'Something went wrong.'}</p>
      </div>
    )
  }

  const STATS = [
    {
      label: 'Total Earnings', value: `₹${earnings.totalEarnings?.toLocaleString() || 0}`,
      sub: `From ${earnings.completedBookingsCount} completed bookings`, subColor: '#667085',
      icon: Wallet, iconBg: '#EEF4FF', iconColor: '#4E80EE',
    },
    {
      label: 'Completed Earnings', value: `₹${earnings.completedEarnings?.toLocaleString() || 0}`,
      sub: `From ${earnings.completedBookingsCount} bookings`, subColor: '#667085',
      icon: CheckCircle2, iconBg: '#ECFDF3', iconColor: '#12B76A',
    },
    {
      label: 'Pending Earnings', value: `₹${earnings.pendingEarnings?.toLocaleString() || 0}`,
      sub: `From ${earnings.pendingBookingsCount} upcoming bookings`, subColor: '#667085',
      icon: Clock, iconBg: '#FFFAEB', iconColor: '#F79009',
    },
    {
      label: 'Cancelled Bookings', value: earnings.cancelledBookingsCount,
      sub: 'No earnings from these', subColor: '#667085',
      icon: ArrowUpFromLine, iconBg: '#F9F5FF', iconColor: '#7F56D9',
    },
  ]

  const chartData = earnings.chartData.map((p) => ({ date: p.label, amount: p.amount }))

  return (
    <div className="w-full space-y-6">

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] flex items-center justify-center">
              <Wallet className="w-5 h-5 text-[#4E80EE]" />
            </div>
            <h1 className="text-2xl font-bold text-[#101828]">Earnings & Payouts</h1>
          </div>
          <p className="text-sm text-[#667085] ml-12">
            Track your earnings from completed bookings and view transaction history.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {STATS.map(({ label, value, sub, subColor, icon: Icon, iconBg, iconColor }) => (
          <div key={label} className="bg-white rounded-2xl border border-[#EAECF0] p-5 flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: iconBg }}>
              <Icon className="w-5 h-5" style={{ color: iconColor }} />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#667085] font-medium truncate">{label}</p>
              <p className="text-2xl font-bold text-[#101828] leading-tight">{value}</p>
              <p className="text-xs mt-0.5" style={{ color: subColor }}>{sub}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6 items-stretch">

        <div className="bg-white rounded-2xl border border-[#EAECF0] p-6 flex flex-col min-h-[420px]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 flex-shrink-0">
            <h2 className="text-base font-semibold text-[#101828]">Earnings Overview</h2>
            <div className="flex items-center bg-[#F2F4F7] rounded-xl p-1 gap-0.5">
              {CHART_PERIODS.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setActivePeriod(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
                    activePeriod === key ? 'bg-white text-[#101828] shadow-sm' : 'text-[#667085] hover:text-[#344054]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-0">
            {chartData.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <Wallet className="w-8 h-8 text-[#D0D5DD] mb-2" />
                <p className="text-[13px] font-semibold text-[#344054]">No completed bookings in this period</p>
                <p className="text-[12px] text-[#98A2B3]">Earnings will show up here once bookings complete.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 4, right: 4, bottom: 0, left: -10 }}>
                  <defs>
                    <linearGradient id="earningsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#17B26A" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#17B26A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F2F4F7" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#98A2B3' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tickFormatter={(v) => (v >= 1000 ? `₹${v / 1000}K` : `₹${v}`)}
                    tick={{ fontSize: 11, fill: '#98A2B3' }} axisLine={false} tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone" dataKey="amount" stroke="#17B26A" strokeWidth={2.5}
                    fill="url(#earningsGrad)" dot={{ r: 4, fill: '#17B26A', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6 }} animationDuration={400}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EAECF0] p-6 flex flex-col gap-5 relative">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#101828]">Payout Wallet</h2>
            <span className="flex items-center gap-1 text-[11px] font-bold text-[#7F56D9] bg-[#F9F5FF] px-2.5 py-1 rounded-full">
              <Lock className="w-3 h-3" /> Coming Soon
            </span>
          </div>

          <p className="text-[12px] text-[#667085] -mt-2">
            Automatic payouts to your bank account aren't live yet. Your completed-booking earnings above are real —
            this panel will let you withdraw them once payouts are built.
          </p>

          <div className="bg-[#F9FAFB] rounded-xl p-4 flex items-center justify-between gap-3 opacity-60">
            <div>
              <p className="text-xs text-[#667085] mb-1">Available for Payout</p>
              <p className="text-2xl font-bold text-[#101828]">₹{earnings.pendingEarnings?.toLocaleString() || 0}</p>
            </div>
            <button disabled className="flex items-center gap-1.5 bg-white border border-[#D0D5DD] rounded-lg px-3 py-2 text-sm font-semibold text-[#98A2B3] cursor-not-allowed whitespace-nowrap shadow-sm">
              <ArrowUpFromLine className="w-4 h-4" /> Request Payout
            </button>
          </div>

          <div className="opacity-60">
            <p className="text-xs font-medium text-[#667085] mb-2">Next Payout Schedule</p>
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-[#667085]" />
              <span className="text-sm font-bold text-[#101828]">Not yet configured</span>
            </div>
          </div>

          <div className="border-t border-[#EAECF0]" />

          <div className="opacity-60">
            <p className="text-xs font-medium text-[#667085] mb-3">Payout Method</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F2F4F7] flex items-center justify-center">
                <Building2 className="w-5 h-5 text-[#667085]" />
              </div>
              <p className="text-sm text-[#98A2B3]">No bank account linked yet</p>
            </div>
          </div>

          <div className="border-t border-[#EAECF0]" />

          <div>
            <p className="text-sm font-semibold text-[#101828] mb-1">Need Help?</p>
            <p className="text-xs text-[#667085]">Questions about earnings or future payouts? Reach out to support.</p>
            <button className="mt-3 flex items-center gap-2 text-sm font-semibold text-[#16B364] hover:underline">
              <HelpCircle className="w-4 h-4" /> Contact Support
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAECF0] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAECF0]">
          <h2 className="text-base font-semibold text-[#101828]">Recent Transactions</h2>
        </div>

        {earnings.transactions.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-[13px] text-[#667085]">No bookings yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="bg-[#F9FAFB] border-b border-[#EAECF0]">
                  {['Date', 'Listing', 'Booking ID', 'Amount', 'Status'].map((h) => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-[#667085] tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {earnings.transactions.map((tx) => {
                  const style = STATUS_STYLES[tx.status] || STATUS_STYLES.Pending
                  return (
                    <tr key={tx.bookingId} className="border-b border-[#EAECF0] last:border-0 hover:bg-[#F9FAFB] transition-colors">
                      <td className="px-6 py-4 text-sm text-[#667085] whitespace-nowrap">{formatDateTimeLabel(tx.date)}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-[#101828]">{tx.listingTitle}</td>
                      <td className="px-6 py-4 text-sm text-[#667085] font-mono whitespace-nowrap">#{tx.bookingId}</td>
                      <td className="px-6 py-4 text-sm font-bold text-[#101828] whitespace-nowrap">₹{tx.amount?.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold" style={{ color: style.color, backgroundColor: style.bg }}>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: style.color }} />
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}