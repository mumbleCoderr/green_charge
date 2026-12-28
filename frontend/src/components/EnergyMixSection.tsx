import { useRef } from 'react'
import { useInView } from '../hooks/useInView'
import type { DailyGenerationMix } from '../types/generationMix'
import { dayLabel, findCleanestDay } from '../utils/generationMix'
import DailyMixCard from './DailyMixCard'
import SectionHead from './SectionHead'

type EnergyMixSectionProps = {
  days: DailyGenerationMix[]
  isLoading: boolean
  error: string | null
}

function EnergyMixSection({ days, isLoading, error }: EnergyMixSectionProps) {
  const ref = useRef<HTMLElement>(null)
  const isVisible = useInView(ref)
  const cleanestDay = findCleanestDay(days)

  return (
    <section ref={ref} id="mix" data-section="mix" className="min-h-svh px-[var(--gutter)] pt-[132px] pb-24">
      <SectionHead
        isVisible={isVisible}
        title={
          <>
            Where your
            <br />
            power comes <span className="text-signal">from.</span>
          </>
        }
        description={
          <>
            <p>The average share of each energy source today, tomorrow and the day after. Hover the chart to see each source.</p>
            <p className="mt-3 text-sm font-medium text-[var(--text-3)]">Source: NESO · UK local time</p>
          </>
        }
      />

      {isLoading && (
        <div className="mx-auto grid max-w-[640px] gap-4 xl:max-w-none xl:grid-cols-3">
          <p className="sr-only">Loading forecast…</p>
          {[0, 1, 2].map((index) => (
            <div key={index} className="panel h-[640px] animate-pulse" />
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="panel max-w-xl p-6 font-medium text-danger">
          {error}
        </p>
      )}

      {!isLoading && !error && (
        <div className="mx-auto grid max-w-[640px] gap-4 xl:max-w-none xl:grid-cols-3">
          {days.map((day, index) => (
            <div
              key={day.date}
              className={`transition-[opacity,translate] duration-800 ease-out-strong ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`}
              style={{ transitionDelay: `${index * 80}ms` }}
            >
              <DailyMixCard day={day} label={dayLabel(index, day.date)} isCleanest={day.date === cleanestDay} isVisible={isVisible} />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default EnergyMixSection
