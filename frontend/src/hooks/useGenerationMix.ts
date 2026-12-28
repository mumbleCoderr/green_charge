import { useEffect, useState } from 'react'
import { getGenerationMix } from '../api/generationMix'
import type { DailyGenerationMix } from '../types/generationMix'

// Loads the three-day mix once; the hero and the energy mix section share the result.
export function useGenerationMix() {
  const [days, setDays] = useState<DailyGenerationMix[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getGenerationMix()
      .then((response) => setDays(response.dailyGenerationMixes))
      .catch((e: Error) => setError(e.message))
      .finally(() => setIsLoading(false))
  }, [])

  return { days, isLoading, error }
}
