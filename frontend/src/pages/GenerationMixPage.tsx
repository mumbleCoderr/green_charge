import { useEffect, useState } from 'react'
import { getGenerationMix } from '../api/generationMix'
import DailyMixCard from '../components/DailyMixCard'
import type { DailyGenerationMix } from '../types/generationMix'
import { dayLabel, findCleanestDay } from '../utils/generationMix'

function GenerationMixPage() {
  const [days, setDays] = useState<DailyGenerationMix[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getGenerationMix()
      .then((response) => setDays(response.dailyGenerationMixes))
      .catch((e: Error) => setError(e.message))
      .finally(() => setIsLoading(false))
  }, [])

  const cleanestDay = findCleanestDay(days)

  return (
    <section>
      <h1 className="text-2xl font-bold text-brand-700 sm:text-3xl">UK energy mix</h1>
      <p className="mt-1 text-gray-600">
        Average share of each energy source today, tomorrow and the day after. Clean energy includes biomass, nuclear,
        hydro, wind and solar.
      </p>

      {isLoading && <p className="mt-8 text-gray-500">Loading forecast...</p>}

      {error && <p className="mt-8 rounded-md border border-red-200 bg-red-50 p-4 text-red-700">{error}</p>}

      {!isLoading && !error && (
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {days.map((day, index) => (
            <DailyMixCard
              key={day.date}
              day={day}
              label={dayLabel(index, day.date)}
              isCleanest={day.date === cleanestDay}
            />
          ))}
        </div>
      )}
    </section>
  )
}

export default GenerationMixPage
