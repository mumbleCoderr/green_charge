import { describe, expect, it } from 'vitest'
import { bookingsOn, firstFreeStart, futureSlots, hasConflict, isBooked } from './booking'

const occupied = [
  { startsAt: '2026-12-09T08:00:00Z', endsAt: '2026-12-09T10:00:00Z' },
  { startsAt: '2026-12-09T23:00:00Z', endsAt: '2026-12-10T01:00:00Z' },
]
const now = Date.parse('2026-12-08T16:10:00Z')

describe('hasConflict', () => {
  it('finds a charge that overlaps a booking', () => {
    expect(hasConflict('2026-12-09T06:00:00Z', 3, occupied)).toBe(true)
  })

  it('allows a charge that ends right when a booking starts', () => {
    expect(hasConflict('2026-12-09T06:00:00Z', 2, occupied)).toBe(false)
  })
})

describe('isBooked', () => {
  it('marks the half hours inside a booking', () => {
    expect(isBooked('2026-12-09T09:30:00Z', occupied)).toBe(true)
    expect(isBooked('2026-12-09T10:00:00Z', occupied)).toBe(false)
  })
})

describe('bookingsOn', () => {
  it('includes a booking that runs past midnight on both days', () => {
    expect(bookingsOn('2026-12-09', occupied)).toHaveLength(2)
    expect(bookingsOn('2026-12-10', occupied)).toEqual([occupied[1]])
    expect(bookingsOn('2026-12-11', occupied)).toEqual([])
  })
})

describe('futureSlots', () => {
  it('keeps only the start times after now', () => {
    expect(futureSlots('2026-12-08', now)[0]).toBe('2026-12-08T16:30:00.000Z')
  })
})

describe('firstFreeStart', () => {
  it('suggests the next half hour today', () => {
    expect(firstFreeStart('2026-12-08', 3, occupied, now)).toBe('2026-12-08T16:30:00.000Z')
  })

  it('suggests the first free time from 8 am on later days', () => {
    expect(firstFreeStart('2026-12-09', 1, occupied, now)).toBe('2026-12-09T10:00:00.000Z')
  })

  it('has nothing to suggest for a day that is over', () => {
    expect(firstFreeStart('2026-12-07', 1, occupied, now)).toBeNull()
  })
})
