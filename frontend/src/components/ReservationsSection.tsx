import { useCallback, useRef, useState } from 'react'
import { cancelReservation } from '../api/reservations'
import { useInView } from '../hooks/useInView'
import { useNow } from '../hooks/useNow'
import type { Reservation } from '../types/reservation'
import { formatUkDay, formatUkTime } from '../utils/format'
import { filterReservations } from '../utils/reservations'
import { scrollToSection } from '../utils/scroll'
import ConfirmDialog from './ConfirmDialog'
import ReservationCard from './ReservationCard'
import SectionHead from './SectionHead'
import SegmentedControl from './SegmentedControl'
import Toast from './Toast'

type Filter = 'upcoming' | 'past'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past & cancelled' },
]

type ReservationsSectionProps = {
  reservations: Reservation[]
  isLoading: boolean
  error: string | null
  // Called after a cancellation, so the list and the booking calendar load again.
  onChange: () => void
}

function ReservationsSection({ reservations, isLoading, error, onChange }: ReservationsSectionProps) {
  const ref = useRef<HTMLElement>(null)
  const isVisible = useInView(ref)
  const now = useNow()
  const [filter, setFilter] = useState<Filter>('upcoming')
  const [pending, setPending] = useState<Reservation | null>(null)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const hideToast = useCallback(() => setToast(null), [])
  const closeDialog = useCallback(() => setPending(null), [])
  const shown = filterReservations(reservations, filter, now)

  async function confirmCancel() {
    if (!pending) return
    setIsCancelling(true)
    setCancelError(null)
    try {
      await cancelReservation(pending.reservationId)
      setToast('Reservation cancelled')
    } catch (e) {
      setCancelError((e as Error).message)
    } finally {
      setIsCancelling(false)
      setPending(null)
      onChange()
    }
  }

  return (
    <section ref={ref} id="reservations" data-section="reservations" className="min-h-svh px-[var(--gutter)] pt-[132px] pb-24">
      <SectionHead
        isVisible={isVisible}
        title={
          <>
            My
            <br />
            <span className="text-signal">reservations.</span>
          </>
        }
        description={<p>Your upcoming charges and past bookings. You can cancel an active reservation any time before it starts.</p>}
      />

      <div
        className={`transition-[opacity,translate] duration-800 ease-out-strong ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <SegmentedControl label="Show" options={FILTERS} value={filter} onChange={setFilter} />
          <button type="button" onClick={() => scrollToSection('chargers')} className="btn btn-signal">
            New reservation
          </button>
        </div>

        {(error || cancelError) && (
          <p role="alert" className="panel mb-3 p-6 font-medium text-danger">
            {cancelError ?? error}
          </p>
        )}

        {isLoading ? (
          <div className="flex flex-col gap-3">
            <p className="sr-only">Loading reservations…</p>
            {[0, 1].map((index) => (
              <div key={index} className="panel h-[136px] animate-pulse" />
            ))}
          </div>
        ) : shown.length > 0 ? (
          <div className="flex flex-col gap-3">
            {shown.map((reservation) => (
              <ReservationCard key={reservation.reservationId} reservation={reservation} now={now} onCancel={setPending} />
            ))}
          </div>
        ) : (
          !error && (
            <div className="panel p-10 text-center sm:p-14">
              <h3 className="display text-[26px]">Nothing here yet</h3>
              <p className="mt-2.5 text-[var(--text-2)]">Book a charger at the cleanest hour and it will show up here.</p>
              <button type="button" onClick={() => scrollToSection('chargers')} className="btn btn-signal mt-5">
                Find a charger
              </button>
            </div>
          )
        )}
      </div>

      {pending && (
        <ConfirmDialog
          title="Cancel this reservation?"
          confirmLabel="Cancel reservation"
          cancelLabel="Keep it"
          isBusy={isCancelling}
          onConfirm={confirmCancel}
          onClose={closeDialog}
        >
          Your slot at {pending.charger.code} on {formatUkDay(pending.startsAt)}, {formatUkTime(pending.startsAt)} – {formatUkTime(pending.endsAt)} will
          be released for other drivers.
        </ConfirmDialog>
      )}
      <Toast message={toast} onHide={hideToast} />
    </section>
  )
}

export default ReservationsSection
