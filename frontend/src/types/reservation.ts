import type { Charger } from './charger'

export type ReservationStatus = 'ACTIVE' | 'CANCELLED'

// A booked time on a charger, without who booked it.
export type OccupiedReservation = {
  startsAt: string
  endsAt: string
}

export type Reservation = {
  reservationId: string
  charger: Charger
  startsAt: string
  endsAt: string
  status: ReservationStatus
  createdAt: string
}

export type CreateReservationRequest = {
  chargerId: string
  startsAt: string
  hours: number
}
