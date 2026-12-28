import type { ChargingWindow } from '../types/chargingWindow'

const UK_TIME_ZONE = 'Europe/London'
const TICK_EVERY_HOURS = 6

// The first window with the highest share wins, the same rule the backend uses for /best.
export function findBestWindow(windows: ChargingWindow[]): ChargingWindow | null {
  let best: ChargingWindow | null = null
  for (const window of windows) {
    if (best === null || window.cleanEnergyPercentage > best.cleanEnergyPercentage) best = window
  }
  return best
}

export function averageCleanEnergy(windows: ChargingWindow[]) {
  if (windows.length === 0) return 0
  return windows.reduce((sum, window) => sum + window.cleanEnergyPercentage, 0) / windows.length
}

// Start times inside the best window are highlighted on the chart.
export function startsInside(window: ChargingWindow, best: ChargingWindow) {
  const start = Date.parse(window.startsAt)
  return start >= Date.parse(best.startsAt) && start < Date.parse(best.endsAt)
}

function ukDate(instant: string) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: UK_TIME_ZONE }).format(new Date(instant))
}

function ukHour(instant: string) {
  return Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: UK_TIME_ZONE }).format(new Date(instant)))
}

// Indexes of the first window of every new UK day, where the chart draws a day line.
export function dayStartIndexes(windows: ChargingWindow[]) {
  return windows.flatMap((window, index) =>
    index > 0 && ukDate(window.startsAt) !== ukDate(windows[index - 1].startsAt) ? [index] : [])
}

// Indexes of the windows starting at 12 am, 6 am, 12 pm and 6 pm, labelled on the x axis.
export function hourTickIndexes(windows: ChargingWindow[]) {
  return windows.flatMap((window, index) =>
    new Date(window.startsAt).getUTCMinutes() === 0 && ukHour(window.startsAt) % TICK_EVERY_HOURS === 0 ? [index] : [])
}
