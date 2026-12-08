import { describe, expect, it } from 'vitest'
import type { DailyGenerationMix } from '../types/generationMix'
import { dayLabel, findCleanestDay } from './generationMix'

function day(date: string, cleanEnergyPercentage: number | null): DailyGenerationMix {
  return { date, dailyFuelGenerations: [], cleanEnergyPercentage, isFullDay: true, endsAt: null }
}

describe('findCleanestDay', () => {
  it('returns the day with the highest clean energy percentage', () => {
    const days = [day('2026-12-08', 49.9), day('2026-12-09', 72.6), day('2026-12-10', 63.5)]

    expect(findCleanestDay(days)).toBe('2026-12-09')
  })

  it('skips days without data', () => {
    const days = [day('2026-12-08', 20), day('2026-12-09', null)]

    expect(findCleanestDay(days)).toBe('2026-12-08')
  })

  it('keeps the earlier day when two days are equally clean', () => {
    const days = [day('2026-12-08', 50), day('2026-12-09', 50)]

    expect(findCleanestDay(days)).toBe('2026-12-08')
  })

  it('returns null when no day has data', () => {
    expect(findCleanestDay([day('2026-12-08', null)])).toBeNull()
    expect(findCleanestDay([])).toBeNull()
  })
})

describe('dayLabel', () => {
  it('names the first two days Today and Tomorrow', () => {
    expect(dayLabel(0, '2026-12-08')).toBe('Today')
    expect(dayLabel(1, '2026-12-09')).toBe('Tomorrow')
  })

  it('uses the weekday name for later days', () => {
    expect(dayLabel(2, '2026-12-10')).toBe('Thursday')
  })
})
