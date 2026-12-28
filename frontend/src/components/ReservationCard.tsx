import type { Reservation } from '../types/reservation'
import { formatUkDay, formatUkTime } from '../utils/format'
import { canCancel, describeReservation } from '../utils/reservations'
import { ukDate } from '../utils/ukTime'

type ReservationCardProps = {
  reservation: Reservation
  now: number
  onCancel: (reservation: Reservation) => void
}

const ICONS = {
  upcoming: (
    <>
      <circle cx="8" cy="8" r="6.5" />
      <path d="M8 4.5V8l2.5 1.5" />
    </>
  ),
  completed: <path d="m3 8.5 3 3 7-7" />,
  cancelled: <path d="m4 4 8 8M12 4l-8 8" />,
}

function ReservationCard({ reservation, now, onCancel }: ReservationCardProps) {
  const { charger, startsAt, endsAt } = reservation
  const { state, text } = describeReservation(reservation, now)
  const isCancelled = state === 'cancelled'

  return (
    <article className="panel grid grid-cols-[72px_1fr] items-center gap-x-4 gap-y-3 py-5 pr-6 pl-5 sm:grid-cols-[96px_minmax(200px,260px)_1fr_150px] sm:gap-7">
      <div className={`grid size-[72px] place-content-center rounded-[20px] bg-[var(--line)] text-center sm:size-24 ${isCancelled ? 'opacity-50' : ''}`}>
        <span className="big-num text-[32px] sm:text-[40px]">{Number(ukDate(startsAt).slice(8))}</span>
        <small className="text-sm font-semibold text-[var(--text-2)]">{formatUkDay(startsAt, 'short')}</small>
      </div>

      <div>
        <h3
          className={`font-display text-[26px] leading-[1.1] font-black tracking-[-0.02em] whitespace-nowrap [font-stretch:112%] ${
            isCancelled ? 'text-[var(--text-3)] line-through decoration-2' : ''
          }`}
        >
          {formatUkTime(startsAt)} – {formatUkTime(endsAt)}
        </h3>
        <p
          className={`mt-2 flex items-center gap-2 text-[15px] font-medium ${
            state === 'upcoming' ? 'text-signal' : isCancelled ? 'text-danger' : 'text-[var(--text-2)]'
          }`}
        >
          <svg className="flex-none" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden="true">
            {ICONS[state]}
          </svg>
          {text}
        </p>
      </div>

      <div className={`col-start-2 min-w-0 text-lg leading-[1.35] sm:col-start-auto ${isCancelled ? 'opacity-50' : ''}`}>
        <p className="font-semibold">
          {charger.name} <span className="station-code">{charger.code}</span>
        </p>
        <p className="station-addr">
          {charger.address}, {charger.city}
        </p>
      </div>

      {canCancel(reservation, now) && (
        <button
          type="button"
          onClick={() => onCancel(reservation)}
          className="btn col-start-2 justify-self-start border border-[rgb(255_138_122/0.5)] text-danger hover:border-danger hover:bg-danger hover:text-deep sm:col-start-auto sm:w-full sm:justify-self-end"
        >
          Cancel
        </button>
      )}
    </article>
  )
}

export default ReservationCard
