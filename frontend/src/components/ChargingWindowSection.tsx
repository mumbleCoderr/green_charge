import { useRef, useState } from 'react'
import { useChargingWindows } from '../hooks/useChargingWindows'
import { useInView } from '../hooks/useInView'
import BestWindowCard from './BestWindowCard'
import ChargingWindowChart from './ChargingWindowChart'
import DurationPicker from './DurationPicker'
import SectionHead from './SectionHead'

const DEFAULT_HOURS = 3

function ChargingWindowSection() {
  const ref = useRef<HTMLElement>(null)
  const isVisible = useInView(ref)
  const [hours, setHours] = useState(DEFAULT_HOURS)
  const { windows, isLoading, error } = useChargingWindows(hours)
  const revealClass = `transition-[opacity,translate] duration-800 ease-out-strong ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`

  return (
    <section ref={ref} id="window" data-section="window" className="min-h-svh px-[var(--gutter)] pt-[132px] pb-24">
      <SectionHead
        isVisible={isVisible}
        title={
          <>
            Find your
            <br />
            charging <span className="text-signal">window.</span>
          </>
        }
        description={
          <p>Every bar is a charging window starting at that time. The higher it is, the more of your charge comes from clean energy.</p>
        }
      />

      <div className={revealClass}>
        {isLoading && (
          <>
            <p className="sr-only">Loading charging windows…</p>
            <div className="panel h-[440px] animate-pulse" />
          </>
        )}
        {error && (
          <p role="alert" className="panel p-6 font-medium text-danger">
            {error}
          </p>
        )}
        {!isLoading && !error && <ChargingWindowChart windows={windows} isVisible={isVisible} />}
      </div>

      {/* Stays usable after an error, so a shorter charging time can still be picked. */}
      <article
        className={`panel mt-4 grid items-center gap-4 p-6 sm:px-7 xl:grid-cols-[minmax(220px,300px)_1fr] xl:gap-8 ${revealClass}`}
        style={{ transitionDelay: '80ms' }}
      >
        <div>
          <h3 className="display text-[clamp(22px,2vw,30px)]">How long will you charge?</h3>
          <p className="mt-1.5 text-sm text-[var(--text-3)]">Pick the charging time. The chart and the best window update right away.</p>
        </div>
        <DurationPicker value={hours} onChange={setHours} />
      </article>

      {!isLoading && !error && (
        <div className={revealClass} style={{ transitionDelay: '160ms' }}>
          <BestWindowCard windows={windows} />
        </div>
      )}
    </section>
  )
}

export default ChargingWindowSection
