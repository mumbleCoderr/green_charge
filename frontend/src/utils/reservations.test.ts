import { describe, expect, it } from 'vitest'
import { NOW, myReservations, reservation } from '../test/reservationData'
import { canCancel, describeReservation, filterReservations } from './reservations'

describe('filterReservations', () => {
  it('lists the upcoming reservations soonest first', () => {
    expect(filterReservations(myReservations, 'upcoming', NOW).map((item) => item.reservationId)).toEqual(['tonight', 'later'])
  })

  it('lists past and cancelled reservations most recent first', () => {
    expect(filterReservations(myReservations, 'past', NOW).map((item) => item.reservationId)).toEqual(['cancelled', 'done'])
  })
})

describe('canCancel', () => {
  it('allows cancelling only active reservations that have not started', () => {
    expect(canCancel(myReservations[1], NOW)).toBe(true)
    expect(canCancel(reservation('now', '2026-12-08T16:00:00Z', 2), NOW)).toBe(false)
    expect(canCancel(myReservations[3], NOW)).toBe(false)
  })
})

describe('describeReservation', () => {
  it('says when an upcoming reservation starts', () => {
    expect(describeReservation(myReservations[1], NOW)).toEqual({ state: 'upcoming', text: 'Starts in 4 h' })
    expect(describeReservation(reservation('tomorrow', '2026-12-09T08:00:00Z', 1), NOW).text).toBe('Starts tomorrow')
    expect(describeReservation(myReservations[0], NOW).text).toBe('Starts in 3 days')
    expect(describeReservation(reservation('now', '2026-12-08T16:00:00Z', 2), NOW).text).toBe('Charging now')
  })

  it('marks completed and cancelled reservations', () => {
    expect(describeReservation(myReservations[2], NOW)).toEqual({ state: 'completed', text: 'Completed' })
    expect(describeReservation(myReservations[3], NOW)).toEqual({ state: 'cancelled', text: 'Cancelled' })
  })
})
