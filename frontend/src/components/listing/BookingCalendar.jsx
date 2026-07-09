// src/components/listing/BookingCalendar.jsx
import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

// ── Local-date helpers ────────────────────────────────────────────
// Deliberately NOT using toISOString() anywhere here — that converts
// to UTC first, which can silently shift a date by a day depending on
// the user's timezone. Everything below stays in local calendar time,
// matching how the backend's LocalDate (no time component) works.
function toISODate(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function getCalendarDays(monthDate) {
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const firstDay = new Date(year, month, 1)
  const startWeekday = firstDay.getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const days = []
  for (let i = 0; i < startWeekday; i++) days.push(null)
  for (let d = 1; d <= daysInMonth; d++) days.push(new Date(year, month, d))
  return days
}

/**
 * @param checkInDate/checkOutDate  'YYYY-MM-DD' strings or ''
 * @param unavailableDates          array of 'YYYY-MM-DD' strings — every
 *                                  date currently held by a PENDING/CONFIRMED
 *                                  booking (from listing.unavailableDates)
 * @param onChange                  ({ checkInDate, checkOutDate, error? }) => void
 */
export default function BookingCalendar({
  checkInDate,
  checkOutDate,
  unavailableDates = [],
  advanceNotice = 0,
  minRentalDuration = 1,
  maxRentalDuration = 30,
  onChange,
}) {
  const today = startOfDay(new Date())
  const minSelectableDate = new Date(today)
  minSelectableDate.setDate(minSelectableDate.getDate() + advanceNotice)

  const [viewMonth, setViewMonth] = useState(() => {
    const base = checkInDate ? parseISODate(checkInDate) : minSelectableDate
    return new Date(base.getFullYear(), base.getMonth(), 1)
  })

  const unavailableSet = useMemo(() => new Set(unavailableDates), [unavailableDates])
  const days = useMemo(() => getCalendarDays(viewMonth), [viewMonth])

  const canGoPrev = () => {
    const prevMonthEnd = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 0)
    return prevMonthEnd >= today
  }
  const goPrevMonth = () => canGoPrev() && setViewMonth((v) => new Date(v.getFullYear(), v.getMonth() - 1, 1))
  const goNextMonth = () => setViewMonth((v) => new Date(v.getFullYear(), v.getMonth() + 1, 1))

  const isDisabled = (date) => {
    const d = startOfDay(date)
    if (d < minSelectableDate) return true
    return unavailableSet.has(toISODate(d))
  }

  // Same exclusive-end semantics as the backend's overlap check —
  // checkout day itself is never marked unavailable (same-day
  // turnover is allowed), so only days strictly between start and end
  // are checked.
  const rangeCrossesBlocked = (startIso, endIso) => {
    let cursor = parseISODate(startIso)
    const end = parseISODate(endIso)
    while (cursor < end) {
      if (unavailableSet.has(toISODate(cursor))) return true
      cursor.setDate(cursor.getDate() + 1)
    }
    return false
  }

  const handleDayClick = (date) => {
    if (!date || isDisabled(date)) return
    const iso = toISODate(date)

    // No check-in yet, or a full range was already picked — start fresh.
    if (!checkInDate || (checkInDate && checkOutDate)) {
      onChange({ checkInDate: iso, checkOutDate: '' })
      return
    }

    // Clicking on/before the existing check-in restarts the selection.
    if (iso <= checkInDate) {
      onChange({ checkInDate: iso, checkOutDate: '' })
      return
    }

    if (rangeCrossesBlocked(checkInDate, iso)) {
      onChange({ checkInDate: iso, checkOutDate: '', error: 'Unavailable for your selected dates' })
      return
    }

    const nights = Math.round((parseISODate(iso) - parseISODate(checkInDate)) / 86400000)
    if (nights < minRentalDuration) {
      onChange({ checkInDate, checkOutDate: '', error: `Minimum rental duration is ${minRentalDuration} day(s)` })
      return
    }
    if (nights > maxRentalDuration) {
      onChange({ checkInDate, checkOutDate: '', error: `Maximum rental duration is ${maxRentalDuration} day(s)` })
      return
    }

    onChange({ checkInDate, checkOutDate: iso })
  }

  const monthLabel = viewMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="border border-[#EAECF0] rounded-xl p-3">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={goPrevMonth}
          disabled={!canGoPrev()}
          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[#F9FAFB] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-[#344054]" />
        </button>
        <span className="text-[13px] font-bold text-[#101828]">{monthLabel}</span>
        <button
          type="button"
          onClick={goNextMonth}
          className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-[#F9FAFB] transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-[#344054]" />
        </button>
      </div>

      {/* Weekday labels */}
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAY_LABELS.map((w, i) => (
          <span key={i} className="text-center text-[10px] font-semibold text-[#98A2B3] py-1">{w}</span>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-y-1">
        {days.map((date, i) => {
          if (!date) return <div key={`blank-${i}`} />
          const iso = toISODate(date)
          const disabled = isDisabled(date)
          const isCheckIn = iso === checkInDate
          const isCheckOut = iso === checkOutDate
          const inRange = checkInDate && checkOutDate && iso > checkInDate && iso < checkOutDate

          return (
            <button
              type="button"
              key={iso}
              onClick={() => handleDayClick(date)}
              disabled={disabled}
              title={disabled ? 'Unavailable' : undefined}
              className={`h-8 text-[12px] font-medium rounded-lg transition-colors flex items-center justify-center
                ${disabled ? 'text-[#D0D5DD] line-through cursor-not-allowed' : 'text-[#344054] hover:bg-[#F2FAF5] cursor-pointer'}
                ${(isCheckIn || isCheckOut) ? '!bg-[#08B63E] !text-white font-bold' : ''}
                ${inRange ? 'bg-[#F2FAF5] text-[#08B63E]' : ''}
              `}
            >
              {date.getDate()}
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-[#F2F4F7]">
        <span className="flex items-center gap-1.5 text-[10px] text-[#667085]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#08B63E]" /> Selected
        </span>
        <span className="flex items-center gap-1.5 text-[10px] text-[#667085]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#D0D5DD]" /> Unavailable
        </span>
      </div>
    </div>
  )
}