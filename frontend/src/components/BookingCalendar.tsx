import type { ChargingWindow } from '../types/chargingWindow'
import type { OccupiedReservation } from '../types/reservation'
import { bookingsOn } from '../utils/booking'
import { formatUkDay, formatUkTime } from '../utils/format'
import { middayOf, ukDate } from '../utils/ukTime'
import Dropdown from './Dropdown'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const BOOKABLE_YEARS = 2

export type MonthView = { year: number; month: number }

// The charge being planned, shown as a lime chip on its day (red when it overlaps a booking).
export type PlannedCharge = {
  startsAt: string
  endsAt: string
  hasConflict: boolean
  isBest: boolean
}

type BookingCalendarProps = {
  view: MonthView
  today: string
  selectedDate: string
  planned: PlannedCharge | null
  best: ChargingWindow | null
  occupied: OccupiedReservation[]
  // Daily clean energy forecast, only for the days NESO covers.
  cleanByDate: Record<string, number>
  onPickDate: (date: string) => void
  onPickBest: () => void
  onChangeView: (view: MonthView) => void
}

const pad = (value: number) => String(value).padStart(2, '0')
const dateOf = (year: number, month: number, day: number) => `${year}-${pad(month + 1)}-${pad(day)}`
const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
const range = (startsAt: string, endsAt: string) => `${formatUkTime(startsAt)} – ${formatUkTime(endsAt)}`

function shiftMonth({ year, month }: MonthView, delta: number): MonthView {
  const date = new Date(Date.UTC(year, month + delta, 1))
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() }
}

function BookingCalendar({ view, today, selectedDate, planned, best, occupied, cleanByDate, onPickDate, onPickBest, onChangeView }: BookingCalendarProps) {
  const [todayYear, todayMonth] = today.split('-').map(Number)
  const [selectedYear, selectedMonth, selectedDay] = selectedDate.split('-').map(Number)
  // Monday-first grid: how many empty cells come before the 1st.
  const leadingBlanks = (new Date(Date.UTC(view.year, view.month, 1)).getUTCDay() + 6) % 7
  const isCurrentMonth = view.year === todayYear && view.month === todayMonth - 1
  const bestDate = best ? ukDate(best.startsAt) : null

  // Picking from the lists never lands before today.
  function pickFromLists(year: number, month: number, day: number) {
    const date = dateOf(year, month, Math.min(day, daysIn(year, month)))
    onPickDate(date < today ? today : date)
  }

  return (
    <article className="panel p-6 sm:p-7">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-x-7 gap-y-4">
        <div className="flex flex-col items-start gap-3">
          <h3 className="display text-[30px]">
            {MONTHS[view.month]} {view.year}
          </h3>
          <div className="flex flex-wrap gap-[18px] text-sm font-medium text-[var(--text-2)]">
            <span className="inline-flex items-center gap-2">
              <b className="text-signal">73%</b>Clean energy forecast
            </span>
            <span className="inline-flex items-center gap-2">
              <i className="h-3.5 w-[22px] rounded border-[1.5px] border-dashed border-signal" />
              Best window
            </span>
            <span className="inline-flex items-center gap-2">
              <i className="h-3.5 w-[22px] rounded bg-signal" />
              Your charge
            </span>
            <span className="inline-flex items-center gap-2">
              <i className="chip-booked h-3.5 w-[22px] rounded" />
              Booked
            </span>
          </div>
        </div>

        <div className="cal-tools flex flex-wrap items-center gap-2">
          <Dropdown
            label="Day"
            value={String(selectedDay)}
            options={Array.from({ length: daysIn(selectedYear, selectedMonth - 1) }, (_, index) => ({
              value: String(index + 1),
              label: String(index + 1),
              disabled: dateOf(selectedYear, selectedMonth - 1, index + 1) < today,
            }))}
            onChange={(day) => pickFromLists(selectedYear, selectedMonth - 1, Number(day))}
            className="w-[92px]"
          />
          <Dropdown
            label="Month"
            value={String(selectedMonth - 1)}
            options={MONTHS.map((name, index) => ({
              value: String(index),
              label: name,
              disabled: selectedYear === todayYear && index < todayMonth - 1,
            }))}
            onChange={(month) => pickFromLists(selectedYear, Number(month), selectedDay)}
            className="w-40"
          />
          <Dropdown
            label="Year"
            value={String(selectedYear)}
            options={Array.from({ length: BOOKABLE_YEARS }, (_, index) => ({ value: String(todayYear + index), label: String(todayYear + index) }))}
            onChange={(year) => pickFromLists(Number(year), selectedMonth - 1, selectedDay)}
            className="w-[120px]"
          />
          <button
            type="button"
            aria-label="Previous month"
            disabled={isCurrentMonth}
            onClick={() => onChangeView(shiftMonth(view, -1))}
            className="icon-btn ml-1 size-[52px] hover:enabled:border-signal hover:enabled:bg-signal hover:enabled:text-forest disabled:cursor-not-allowed disabled:opacity-35"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
              <path d="M9 2 4 7l5 5" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => onChangeView(shiftMonth(view, 1))}
            className="icon-btn size-[52px] hover:border-signal hover:bg-signal hover:text-forest"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
              <path d="m5 2 5 5-5 5" />
            </svg>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
        {WEEKDAYS.map((weekday) => (
          <div key={weekday} className="px-1 pb-1 text-sm font-semibold text-[var(--text-3)]">
            {weekday}
          </div>
        ))}
        {Array.from({ length: leadingBlanks }, (_, index) => (
          <div key={`blank-${index}`} />
        ))}

        {Array.from({ length: daysIn(view.year, view.month) }, (_, index) => {
          const date = dateOf(view.year, view.month, index + 1)
          const isPast = date < today
          const isSelected = date === selectedDate
          const showPlanned = planned && isSelected
          const showBest = best && date === bestDate && !(showPlanned && planned.isBest)
          const clean = cleanByDate[date]

          return (
            <div key={date} className={`cal-cell ${isSelected ? 'selected' : ''} ${isPast ? 'past' : ''}`}>
              <button
                type="button"
                aria-label={formatUkDay(middayOf(date))}
                aria-pressed={isSelected}
                disabled={isPast}
                onClick={() => onPickDate(date)}
                className="cal-pick"
              />
              <span className="pointer-events-none relative mb-1.5 flex items-baseline justify-between">
                <span>
                  <span className="font-display text-lg leading-none font-black tabular-nums [font-stretch:110%] sm:text-2xl">{index + 1}</span>
                  {date === today && <span className="ml-2 hidden text-sm font-semibold text-signal sm:inline">Today</span>}
                </span>
                {clean !== undefined && <span className="hidden text-[15px] font-semibold text-signal tabular-nums sm:inline">{Math.round(clean)}%</span>}
              </span>

              {!isPast && (
                <>
                  {showPlanned && (
                    <span className={`chip ${planned.hasConflict ? 'chip-conflict' : 'chip-mine'}`}>
                      {planned.hasConflict ? 'Overlaps ' : planned.isBest ? '★ ' : ''}
                      {range(planned.startsAt, planned.endsAt)}
                    </span>
                  )}
                  {showBest && (
                    <button type="button" onClick={onPickBest} className="chip chip-best">
                      Best {range(best.startsAt, best.endsAt)}
                    </button>
                  )}
                  {bookingsOn(date, occupied).map((booking) => (
                    <span key={booking.startsAt} className="chip chip-booked">
                      Booked {range(booking.startsAt, booking.endsAt)}
                    </span>
                  ))}
                </>
              )}
            </div>
          )
        })}
      </div>
    </article>
  )
}

export default BookingCalendar
