import type { DailyGenerationMix } from '../types/generationMix'

export function day(date: string, cleanEnergyPercentage: number | null, isFullDay: boolean, endsAt: string | null): DailyGenerationMix {
  return {
    date,
    dailyFuelGenerations: cleanEnergyPercentage === null
      ? []
      : [
          { fuelName: 'wind', percentage: cleanEnergyPercentage },
          { fuelName: 'gas', percentage: 100 - cleanEnergyPercentage },
        ],
    cleanEnergyPercentage,
    isFullDay,
    endsAt,
  }
}

export const threeDays = [
  day('2026-12-08', 49.9, true, '2026-12-09T00:00:00Z'),
  day('2026-12-09', 63.5, true, '2026-12-10T00:00:00Z'),
  day('2026-12-10', 72.6, false, '2026-12-10T13:00:00Z'),
]
