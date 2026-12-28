import { useCallback, useEffect, useState } from 'react'
import { getMyReservations } from '../api/reservations'
import type { Reservation } from '../types/reservation'

// The logged in driver's reservations; version goes up after every reload so other sections can refresh too.
export function useMyReservations(isLoggedIn: boolean) {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!isLoggedIn) return
    let isCurrent = true
    getMyReservations()
      .then((response) => {
        if (!isCurrent) return
        setReservations(response)
        setError(null)
      })
      .catch((e: Error) => isCurrent && setError(e.message))
      .finally(() => isCurrent && setIsLoading(false))
    return () => {
      isCurrent = false
    }
  }, [isLoggedIn, version])

  const reload = useCallback(() => setVersion((value) => value + 1), [])

  return { reservations: isLoggedIn ? reservations : [], isLoading, error, reload, version }
}
