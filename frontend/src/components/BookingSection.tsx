import { useCallback, useEffect, useRef, useState } from 'react'
import { createReservation } from '../api/reservations'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { useChargingWindows } from '../hooks/useChargingWindows'
import { useInView } from '../hooks/useInView'
import { useOccupiedReservations } from '../hooks/useOccupiedReservations'
import type { Charger } from '../types/charger'
import type { DailyGenerationMix } from '../types/generationMix'
import { firstFreeStart, hasConflict } from '../utils/booking'
import { findBestWindow } from '../utils/chargingWindow'
import { scrollToSection } from '../utils/scroll'
import { addHours, ukDate } from '../utils/ukTime'
import BookingBar from './BookingBar'
import BookingCalendar, { type MonthView } from './BookingCalendar'
import ChargerPick from './ChargerPick'
import SectionHead from './SectionHead'
import Toast from './Toast'

const DEFAULT_HOURS = 3
const MINUTE = 60 * 1000

type BookingSectionProps = {
  chargers: Charger[]
  selectedChargerId: string | null
  days: DailyGenerationMix[]
  onSelectCharger: (charger: Charger) => void
}

type Choice = {
  date: string
  startsAt: string | null
}

// The API and the calendar write the same instant differently ("…:00Z" and "…:00.000Z").
const toIso = (instant: string) => new Date(instant).toISOString()
const monthOf = (date: string): MonthView => ({ year: Number(date.slice(0, 4)), month: Number(date.slice(5, 7)) - 1 })

// Past start times drop out of the lists as the clock moves on.
function useNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), MINUTE)
    return () => clearInterval(timer)
  }, [])
  return now
}

function BookingSection({ chargers, selectedChargerId, days, onSelectCharger }: BookingSectionProps) {
  const ref = useRef<HTMLElement>(null)
  const isVisible = useInView(ref)
  const { isLoggedIn } = useAuth()
  const now = useNow()
  const [hours, setHours] = useState(DEFAULT_HOURS)
  // Null until a day or time is picked by hand; until then the cleanest free window is suggested.
  const [choice, setChoice] = useState<Choice | null>(null)
  const [view, setView] = useState<MonthView | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const hideToast = useCallback(() => setToast(null), [])

  const charger = chargers.find((item) => item.chargerId === selectedChargerId) ?? null
  const { windows } = useChargingWindows(hours)
  const { occupied, reload } = useOccupiedReservations(charger?.chargerId ?? null)
  const today = ukDate(now)
  const best = findBestWindow(windows)
  const bestStartsAt = best ? toIso(best.startsAt) : null

  const suggestion: Choice = bestStartsAt && !hasConflict(bestStartsAt, hours, occupied)
    ? { date: ukDate(bestStartsAt), startsAt: bestStartsAt }
    : { date: today, startsAt: firstFreeStart(today, hours, occupied, now) }
  const { date, startsAt } = choice ?? suggestion
  const isConflict = startsAt !== null && hasConflict(startsAt, hours, occupied)
  const plannedWindow = windows.find((item) => startsAt !== null && toIso(item.startsAt) === startsAt)
  const cleanByDate = Object.fromEntries(
    days.filter((day) => day.cleanEnergyPercentage !== null).map((day) => [day.date, day.cleanEnergyPercentage as number]),
  )

  function pickDate(next: string) {
    setChoice({ date: next, startsAt: firstFreeStart(next, hours, occupied, now) })
    setView(monthOf(next))
    setError(null)
  }

  function pickBest() {
    setChoice(null)
    setView(null)
    setError(null)
  }

  async function reserve() {
    if (!charger || !startsAt) return
    setIsSubmitting(true)
    setError(null)
    try {
      await createReservation({ chargerId: charger.chargerId, startsAt, hours })
      setToast('Reservation confirmed')
      setChoice(null)
      reload()
      scrollToSection('reservations')
    } catch (e) {
      setError(e instanceof ApiError && e.status === 401 ? 'Your session has expired. Log in again to reserve.' : (e as Error).message)
      // Someone may have just taken this time, so the booked times are fetched again.
      reload()
    } finally {
      setIsSubmitting(false)
    }
  }

  const revealClass = `transition-[opacity,translate] duration-800 ease-out-strong ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`

  return (
    <section ref={ref} id="book" data-section="book" className="min-h-svh px-[var(--gutter)] pt-[132px] pb-24">
      <SectionHead
        isVisible={isVisible}
        title={
          <>
            Book your
            <br />
            <span className="text-signal">charge.</span>
          </>
        }
        description={<p>Pick a charger, a day and a start time. The dashed lime box marks the cleanest window for your charging time.</p>}
      />

      <div className={`flex flex-col gap-4 ${revealClass}`}>
        <ChargerPick chargers={chargers} charger={charger} onChange={onSelectCharger} onPickOnMap={() => scrollToSection('chargers')} />
        <BookingCalendar
          view={view ?? monthOf(date)}
          today={today}
          selectedDate={date}
          planned={startsAt ? { startsAt, endsAt: addHours(startsAt, hours), hasConflict: isConflict, isBest: startsAt === bestStartsAt } : null}
          best={best}
          occupied={occupied}
          cleanByDate={cleanByDate}
          onPickDate={pickDate}
          onPickBest={pickBest}
          onChangeView={setView}
        />
        <BookingBar
          date={date}
          startsAt={startsAt}
          hours={hours}
          occupied={occupied}
          bestStartsAt={bestStartsAt}
          cleanEnergy={plannedWindow?.cleanEnergyPercentage ?? null}
          hasCharger={charger !== null}
          hasConflict={isConflict}
          isLoggedIn={isLoggedIn}
          isSubmitting={isSubmitting}
          error={error}
          now={now}
          onStartChange={(next) => {
            setChoice({ date, startsAt: next })
            setError(null)
          }}
          onHoursChange={setHours}
          onReserve={reserve}
          onChooseCharger={() => scrollToSection('chargers')}
        />
      </div>

      <Toast message={toast} onHide={hideToast} />
    </section>
  )
}

export default BookingSection
