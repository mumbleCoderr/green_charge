import { apiFetch } from './client'
import type { ChargingWindow } from '../types/chargingWindow'

// Every window of the given length that fits in the forecast, one per half-hour start time.
export function getChargingWindows(hours: number) {
  return apiFetch<ChargingWindow[]>(`/api/charging-windows?hours=${hours}`)
}
