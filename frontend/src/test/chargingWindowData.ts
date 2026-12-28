import type { ChargingWindow } from '../types/chargingWindow'

const HALF_HOUR = 30 * 60 * 1000

// Windows starting every half hour from the given instant, one per percentage.
export function windowsFrom(start: string, hours: number, percentages: number[]): ChargingWindow[] {
  return percentages.map((cleanEnergyPercentage, index) => {
    const startsAt = Date.parse(start) + index * HALF_HOUR
    return {
      startsAt: new Date(startsAt).toISOString(),
      endsAt: new Date(startsAt + hours * 2 * HALF_HOUR).toISOString(),
      cleanEnergyPercentage,
    }
  })
}

// Tuesday 10 pm to Wednesday 1:30 am, best 1 hour window starts at 11:30 pm.
export const lateEveningWindows = windowsFrom('2026-12-08T22:00:00Z', 1, [40, 50, 60, 80, 70, 55, 45, 42])
