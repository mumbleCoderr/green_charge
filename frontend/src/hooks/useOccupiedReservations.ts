import { useCallback, useEffect, useState } from 'react'
import { getOccupiedReservations } from '../api/reservations'
import type { OccupiedReservation } from '../types/reservation'

type Loaded = {
  chargerId: string
  occupied: OccupiedReservation[]
}

// Booked times of the picked charger; reload() or a new refreshKey fetches them again.
export function useOccupiedReservations(chargerId: string | null, refreshKey = 0) {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!chargerId) return
    // A slow answer for a previously picked charger must not overwrite the current one.
    let isCurrent = true
    getOccupiedReservations(chargerId)
      .then((occupied) => isCurrent && setLoaded({ chargerId, occupied }))
      .catch(() => isCurrent && setLoaded({ chargerId, occupied: [] }))
    return () => {
      isCurrent = false
    }
  }, [chargerId, version, refreshKey])

  const reload = useCallback(() => setVersion((value) => value + 1), [])

  // Bookings of the previous charger are never shown while the new ones load.
  const occupied = loaded && loaded.chargerId === chargerId ? loaded.occupied : []
  return { occupied, reload }
}
