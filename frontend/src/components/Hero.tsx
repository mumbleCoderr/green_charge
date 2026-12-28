import { Link } from 'react-router-dom'
import type { DailyGenerationMix } from '../types/generationMix'
import { findCleanestDay } from '../utils/generationMix'
import { scrollToSection } from '../utils/scroll'

type HeroProps = {
  days: DailyGenerationMix[]
}

function weekday(date: string) {
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: 'UTC' }).format(new Date(date))
}

function Percentage({ value }: { value: number }) {
  return (
    <>
      {value.toFixed(1)}
      <small className="ml-0.5 text-xl xl:text-[28px]">%</small>
    </>
  )
}

function Hero({ days }: HeroProps) {
  const today = days[0]?.cleanEnergyPercentage ?? null
  const cleanestDate = findCleanestDay(days)
  const cleanest = days.find((day) => day.date === cleanestDate)

  return (
    <section id="home" data-section="home" className="relative flex min-h-svh flex-col justify-end px-[var(--gutter)] pt-[120px] pb-[clamp(32px,5vw,64px)]">
      <h1 className="display text-[clamp(38px,8.2vw,124px)] leading-[0.86] tracking-[-0.035em]">
        <span className="block overflow-hidden pb-[0.05em]">
          <span className="block animate-rise [animation-delay:150ms]">Charge on</span>
        </span>
        <span className="block overflow-hidden pb-[0.05em]">
          <span className="block animate-rise [animation-delay:240ms]">
            the <span className="text-signal">wind.</span>
          </span>
        </span>
      </h1>
      <p className="mt-6 max-w-[470px] animate-fade-in text-lg text-[var(--text-2)] [animation-delay:500ms]">
        GreenCharge reads the UK energy forecast and finds the hours when the grid runs cleanest, so your car charges on wind and sun, not gas.
      </p>
      <div className="mt-7 flex animate-fade-in flex-wrap gap-3 [animation-delay:600ms]">
        <Link to="/#window" onClick={() => scrollToSection('window')} className="btn btn-signal btn-lg">
          Find my charging window
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
            <path d="M2 8h12M9 3l5 5-5 5" />
          </svg>
        </Link>
        <Link to="/#mix" onClick={() => scrollToSection('mix')} className="btn btn-glass btn-lg">
          See the energy mix
        </Link>
      </div>

      {today !== null && cleanest?.cleanEnergyPercentage != null && (
        <dl className="mt-7 flex animate-fade-in [animation-delay:750ms] xl:absolute xl:right-[var(--gutter)] xl:bottom-[clamp(32px,5vw,64px)] xl:mt-0">
          <div>
            <dt className="text-sm font-medium text-[var(--text-2)]">Clean energy today</dt>
            <dd className="big-num mt-2.5 text-[44px] xl:text-[64px]">
              <Percentage value={today} />
            </dd>
          </div>
          <div className="ml-8 border-l border-[var(--line-strong)] pl-8">
            <dt className="text-sm font-medium text-[var(--text-2)]">Cleanest day, {weekday(cleanest.date)}</dt>
            <dd className="big-num mt-2.5 text-[44px] text-signal xl:text-[64px]">
              <Percentage value={cleanest.cleanEnergyPercentage} />
            </dd>
          </div>
        </dl>
      )}
    </section>
  )
}

export default Hero
