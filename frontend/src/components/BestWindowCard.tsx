import { Link } from 'react-router-dom'
import type { ChargingWindow } from '../types/chargingWindow'
import { averageCleanEnergy, findBestWindow } from '../utils/chargingWindow'
import { formatPercentage, formatUkDay, formatUkTime } from '../utils/format'
import { scrollToSection } from '../utils/scroll'

type BestWindowCardProps = {
  windows: ChargingWindow[]
}

// The cleanest start time for the picked charging time, compared with charging right away and with the average.
function BestWindowCard({ windows }: BestWindowCardProps) {
  const best = findBestWindow(windows)
  if (!best) return null
  // The forecast starts at the next half hour, so the first window is the closest to "now".
  const now = windows[0]

  return (
    <article className="panel mt-4 grid grid-cols-[minmax(0,1fr)] items-center gap-5 border-[1.5px] border-signal bg-[linear-gradient(90deg,rgb(200_255_77/0.16),rgb(6_28_17/0.8)_60%)] p-6 shadow-[0_40px_100px_-40px_rgb(200_255_77/0.4)] sm:grid-cols-[1fr_auto] sm:gap-10 sm:px-8 sm:py-7 xl:grid-cols-[auto_auto_1fr_minmax(280px,360px)]">
      <div>
        <span className="on-signal inline-flex h-[34px] items-center gap-2 rounded-full bg-signal px-3.5 text-sm font-semibold whitespace-nowrap text-forest">
          <svg className="size-3.5" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
            <path d="M7 .8l1.8 3.9 4.2.5-3.1 2.9.8 4.2L7 10.2 3.3 12.3l.8-4.2L1 5.2l4.2-.5L7 .8z" />
          </svg>
          Best time to charge
        </span>
        <p className="big-num mt-3.5 text-[clamp(30px,9vw,40px)] sm:text-[clamp(36px,3.6vw,54px)] sm:whitespace-nowrap">
          {formatUkTime(best.startsAt)} – {formatUkTime(best.endsAt)}
        </p>
        <p className="mt-2 text-lg text-[var(--text-2)]">{formatUkDay(best.startsAt)}</p>
      </div>

      <div className="flex gap-7 sm:col-span-full sm:row-start-2 xl:col-span-1 xl:row-start-auto xl:border-x xl:border-[var(--line-strong)] xl:px-8">
        <div>
          <p className="text-sm text-[var(--text-3)]">If you charge now</p>
          <p className="big-num mt-2 text-3xl">{formatPercentage(now.cleanEnergyPercentage)}</p>
        </div>
        <div>
          <p className="text-sm text-[var(--text-3)]">Forecast average</p>
          <p className="big-num mt-2 text-3xl">{formatPercentage(averageCleanEnergy(windows))}</p>
        </div>
      </div>

      <div className="sm:justify-self-end">
        <p className="text-sm text-[var(--text-2)]">Clean energy</p>
        <p className="big-num text-[64px] text-signal sm:text-[80px]">
          {best.cleanEnergyPercentage.toFixed(1)}
          <small className="text-[34px]">%</small>
        </p>
      </div>

      <Link
        to="/#chargers"
        onClick={() => scrollToSection('chargers')}
        className="btn btn-signal btn-lg h-16 w-full text-lg sm:col-span-full xl:col-span-1"
      >
        Book a charger
        <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M2 8h12M9 3l5 5-5 5" />
        </svg>
      </Link>
    </article>
  )
}

export default BestWindowCard
