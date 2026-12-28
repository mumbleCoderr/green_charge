import { useEffect, useState } from 'react'
import { getChargers } from '../api/chargers'
import type { Charger } from '../types/charger'

// Loads the stations once; the chargers and booking sections share the result.
export function useChargers() {
  const [chargers, setChargers] = useState<Charger[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getChargers()
      .then(setChargers)
      .catch((e: Error) => setError(e.message))
      .finally(() => setIsLoading(false))
  }, [])

  return { chargers, isLoading, error }
}
