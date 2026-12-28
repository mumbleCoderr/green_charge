import type { Reservation, ReservationStatus } from '../types/reservation'
import { chargers } from './chargerData'

export function reservation(id: string, startsAt: string, hours: number, status: ReservationStatus = 'ACTIVE', charger = chargers[0]): Reservation {
  return {
    reservationId: id,
    charger,
    startsAt,
    endsAt: new Date(Date.parse(startsAt) + hours * 60 * 60 * 1000).toISOString(),
    status,
    createdAt: '2026-12-01T10:00:00Z',
  }
}

// Seen on Tuesday 8 Dec at 4:10 pm.
export const NOW = Date.parse('2026-12-08T16:10:00Z')

export const myReservations = [
  reservation('later', '2026-12-11T02:00:00Z', 3, 'ACTIVE', chargers[2]),
  reservation('tonight', '2026-12-08T20:00:00Z', 2),
  reservation('done', '2026-12-07T09:00:00Z', 2, 'ACTIVE', chargers[3]),
  reservation('cancelled', '2026-12-09T10:00:00Z', 1, 'CANCELLED'),
]
