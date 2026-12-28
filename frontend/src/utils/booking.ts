import type { OccupiedReservation } from '../types/reservation'
import { addDays, addHours, daySlots, ukHour, ukMidnight } from './ukTime'

const FIRST_HOUR_ON_LATER_DAYS = 8

function overlaps(startsAt: string, endsAt: string, booking: OccupiedReservation) {
  return Date.parse(startsAt) < Date.parse(booking.endsAt) && Date.parse(endsAt) > Date.parse(booking.startsAt)
}

// True when a charge of this length starting then would overlap someone else's booking.
export function hasConflict(startsAt: string, hours: number, occupied: OccupiedReservation[]) {
  const endsAt = addHours(startsAt, hours)
  return occupied.some((booking) => overlaps(startsAt, endsAt, booking))
}

export function isBooked(startsAt: string, occupied: OccupiedReservation[]) {
  return occupied.some((booking) => overlaps(startsAt, addHours(startsAt, 0.5), booking))
}

// Bookings that take up any part of a UK day.
export function bookingsOn(date: string, occupied: OccupiedReservation[]) {
  const dayStart = new Date(ukMidnight(date)).toISOString()
  const dayEnd = new Date(ukMidnight(addDays(date, 1))).toISOString()
  return occupied.filter((booking) => overlaps(dayStart, dayEnd, booking))
}

// Reservations must start after now; the backend rejects anything else.
export function futureSlots(date: string, now: number) {
  return daySlots(date).filter((slot) => Date.parse(slot) > now)
}

// Picking a day suggests its first free start: the next half hour today, 8 am on later days.
export function firstFreeStart(date: string, hours: number, occupied: OccupiedReservation[], now: number) {
  const slots = futureSlots(date, now)
  const isToday = slots.length < daySlots(date).length
  const candidates = isToday ? slots : slots.filter((slot) => ukHour(slot) >= FIRST_HOUR_ON_LATER_DAYS)
  return candidates.find((slot) => !hasConflict(slot, hours, occupied)) ?? candidates[0] ?? null
}
