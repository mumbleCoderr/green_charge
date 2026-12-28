import { apiFetch } from './client'
import type { CreateReservationRequest, OccupiedReservation, Reservation } from '../types/reservation'

export function getOccupiedReservations(chargerId: string) {
  return apiFetch<OccupiedReservation[]>(`/api/chargers/${chargerId}/reservations`)
}

export function createReservation(request: CreateReservationRequest) {
  return apiFetch<Reservation>('/api/reservations', { method: 'POST', body: JSON.stringify(request) })
}
