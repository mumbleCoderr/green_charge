import { useEffect, useState } from 'react'
import { getChargingWindows } from '../api/chargingWindows'
import type { ChargingWindow } from '../types/chargingWindow'

// Loads the windows for the picked charging time; the previous chart stays on screen until the new one arrives.
export function useChargingWindows(hours: number) {
  const [windows, setWindows] = useState<ChargingWindow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // A slow answer for an older choice must not overwrite the newer one.
    let isCurrent = true
    getChargingWindows(hours)
      .then((response) => {
        if (!isCurrent) return
        setWindows(response)
        setError(null)
      })
      .catch((e: Error) => {
        if (!isCurrent) return
        setWindows([])
        setError(e.message)
      })
      .finally(() => isCurrent && setIsLoading(false))
    return () => {
      isCurrent = false
    }
  }, [hours])

  return { windows, isLoading, error }
}
