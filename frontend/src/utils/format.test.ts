import { describe, expect, it } from 'vitest'
import { formatPercentage, formatShortDate, formatUkTime } from './format'

describe('formatPercentage', () => {
  it('rounds to one decimal place', () => {
    expect(formatPercentage(63.456)).toBe('63.5%')
    expect(formatPercentage(0)).toBe('0.0%')
    expect(formatPercentage(100)).toBe('100.0%')
  })
})

describe('formatShortDate', () => {
  it('formats a date without shifting it to another day', () => {
    expect(formatShortDate('2026-12-08')).toBe('Tue 8 Dec')
  })
})

describe('formatUkTime', () => {
  it('shows full hours without minutes', () => {
    expect(formatUkTime('2026-12-10T13:00:00Z')).toBe('1 pm')
  })

  it('shows minutes when the time is not a full hour', () => {
    expect(formatUkTime('2026-12-10T13:30:00Z')).toBe('1:30 pm')
  })

  it('uses British Summer Time in summer', () => {
    expect(formatUkTime('2026-07-10T12:00:00Z')).toBe('1 pm')
  })

  it('shows midnight as 12 am', () => {
    expect(formatUkTime('2026-12-10T00:00:00Z')).toBe('12 am')
  })
})
