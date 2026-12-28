import type { Reservation } from '../types/reservation'
import { ukDate } from './ukTime'

const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

// Upcoming means still active and not over yet; everything else is past or cancelled.
export function isUpcoming(reservation: Reservation, now: number) {
  return reservation.status === 'ACTIVE' && Date.parse(reservation.endsAt) > now
}

// The backend only cancels active reservations that have not started.
export function canCancel(reservation: Reservation, now: number) {
  return reservation.status === 'ACTIVE' && Date.parse(reservation.startsAt) > now
}

// Upcoming soonest first, past most recent first.
export function filterReservations(reservations: Reservation[], filter: 'upcoming' | 'past', now: number) {
  const upcoming = filter === 'upcoming'
  return reservations
    .filter((reservation) => isUpcoming(reservation, now) === upcoming)
    .sort((a, b) => (Date.parse(a.startsAt) - Date.parse(b.startsAt)) * (upcoming ? 1 : -1))
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY)

export type ReservationState = 'cancelled' | 'completed' | 'upcoming'

export function describeReservation(reservation: Reservation, now: number): { state: ReservationState; text: string } {
  if (reservation.status === 'CANCELLED') return { state: 'cancelled', text: 'Cancelled' }
  if (Date.parse(reservation.endsAt) <= now) return { state: 'completed', text: 'Completed' }

  const startsIn = Date.parse(reservation.startsAt) - now
  if (startsIn <= 0) return { state: 'upcoming', text: 'Charging now' }
  const days = daysBetween(ukDate(now), ukDate(reservation.startsAt))
  if (days === 0) return { state: 'upcoming', text: `Starts in ${Math.max(1, Math.round(startsIn / HOUR))} h` }
  if (days === 1) return { state: 'upcoming', text: 'Starts tomorrow' }
  return { state: 'upcoming', text: `Starts in ${days} days` }
}
