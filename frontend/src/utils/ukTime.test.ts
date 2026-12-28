import { describe, expect, it } from 'vitest'
import { addDays, addHours, daySlots, middayOf, ukDate, ukMidnight } from './ukTime'

describe('ukDate', () => {
  it('gives the UK date of an instant', () => {
    expect(ukDate('2026-12-08T23:30:00Z')).toBe('2026-12-08')
    expect(ukDate('2026-07-08T23:30:00Z')).toBe('2026-07-09')
  })
})

describe('addDays', () => {
  it('moves across months and years', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
  })
})

describe('ukMidnight', () => {
  it('is midnight UTC in winter and an hour earlier in summer', () => {
    expect(new Date(ukMidnight('2026-12-08')).toISOString()).toBe('2026-12-08T00:00:00.000Z')
    expect(new Date(ukMidnight('2026-07-09')).toISOString()).toBe('2026-07-08T23:00:00.000Z')
  })
})

describe('daySlots', () => {
  it('has a start time every half hour of the day', () => {
    const slots = daySlots('2026-12-08')
    expect(slots).toHaveLength(48)
    expect(slots[0]).toBe('2026-12-08T00:00:00.000Z')
    expect(slots[47]).toBe('2026-12-08T23:30:00.000Z')
  })

  it('has fewer start times when the clocks go forward and more when they go back', () => {
    expect(daySlots('2026-03-29')).toHaveLength(46)
    expect(daySlots('2026-10-25')).toHaveLength(50)
  })
})

describe('middayOf and addHours', () => {
  it('finds UK midday and adds hours to an instant', () => {
    expect(middayOf('2026-07-09')).toBe('2026-07-09T11:00:00.000Z')
    expect(addHours('2026-12-08T22:00:00.000Z', 3)).toBe('2026-12-09T01:00:00.000Z')
  })
})
