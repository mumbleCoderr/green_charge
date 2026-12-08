import type { DailyGenerationMix } from '../types/generationMix'

export function findCleanestDay(days: DailyGenerationMix[]): string | null {
  let cleanestDay: DailyGenerationMix | null = null
  for (const day of days) {
    if (day.cleanEnergyPercentage === null) continue
    if (cleanestDay === null || day.cleanEnergyPercentage > (cleanestDay.cleanEnergyPercentage ?? 0)) {
      cleanestDay = day
    }
  }
  return cleanestDay?.date ?? null
}

export function dayLabel(index: number, date: string) {
  if (index === 0) return 'Today'
  if (index === 1) return 'Tomorrow'
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(new Date(date))
}
