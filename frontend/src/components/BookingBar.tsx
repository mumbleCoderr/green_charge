import { Link } from 'react-router-dom'
import type { OccupiedReservation } from '../types/reservation'
import { futureSlots, isBooked } from '../utils/booking'
import { formatPercentage, formatShortDate, formatUkTime } from '../utils/format'
import { addHours } from '../utils/ukTime'
import Dropdown from './Dropdown'
import DurationPicker from './DurationPicker'

type BookingBarProps = {
  date: string
  startsAt: string | null
  hours: number
  occupied: OccupiedReservation[]
  bestStartsAt: string | null
  // Null when the forecast does not reach the picked time.
  cleanEnergy: number | null
  hasCharger: boolean
  hasConflict: boolean
  isLoggedIn: boolean
  isSubmitting: boolean
  error: string | null
  now: number
  onStartChange: (startsAt: string) => void
  onHoursChange: (hours: number) => void
  onReserve: () => void
  onChooseCharger: () => void
}

function BookingBar(props: BookingBarProps) {
  const { date, startsAt, hours, occupied, bestStartsAt, cleanEnergy, hasCharger, hasConflict, isLoggedIn, isSubmitting, error, now } = props
  const startOptions = futureSlots(date, now).map((slot) => {
    const booked = isBooked(slot, occupied)
    return { value: slot, label: formatUkTime(slot), disabled: booked, hint: booked ? 'Booked' : slot === bestStartsAt ? 'Best' : undefined }
  })
  const range = startsAt ? `${formatUkTime(startsAt)} – ${formatUkTime(addHours(startsAt, hours))}` : ''

  function renderAction() {
    if (!hasCharger) {
      return (
        <button type="button" onClick={props.onChooseCharger} className="btn btn-signal btn-lg h-16 w-full text-lg">
          Choose a charger first
        </button>
      )
    }
    if (!isLoggedIn) {
      return (
        <Link to="/login" className="btn btn-signal btn-lg h-16 w-full text-lg">
          Log in to reserve
        </Link>
      )
    }
    return (
      <button
        type="button"
        disabled={!startsAt || hasConflict || isSubmitting}
        onClick={props.onReserve}
        className="btn btn-signal btn-lg h-16 w-full text-lg"
      >
        {isSubmitting ? 'Reserving…' : startsAt ? `Reserve ${range}` : 'No free times left'}
      </button>
    )
  }

  return (
    <article className="panel grid items-end gap-x-5 gap-y-3 p-6 sm:px-7 lg:grid-cols-[240px_1fr] xl:grid-cols-[240px_1fr_auto_minmax(260px,320px)]">
      <div>
        <span className="mb-2 block text-sm text-[var(--text-2)]">Start time · {formatShortDate(date)}</span>
        <Dropdown label="Start time" value={startsAt} options={startOptions} onChange={props.onStartChange} size="lg" />
      </div>
      <div>
        <span className="mb-2 block text-sm text-[var(--text-2)]">How long will you charge?</span>
        <DurationPicker value={hours} onChange={props.onHoursChange} />
      </div>
      <div className="lg:col-start-1 xl:col-start-auto">
        <span className="block text-sm text-[var(--text-2)]">Clean energy</span>
        <p className="big-num mt-1.5 text-[40px] leading-[50px] text-signal">{cleanEnergy === null ? '–' : formatPercentage(cleanEnergy)}</p>
      </div>
      <div>{renderAction()}</div>

      {hasCharger && hasConflict && (
        <p role="alert" className="col-span-full text-sm font-medium text-danger">
          This time overlaps a booking. Pick another start time.
        </p>
      )}
      {error && (
        <p role="alert" className="col-span-full text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </article>
  )
}

export default BookingBar
