import { useRef, useState } from 'react'
import type { ChargingWindow } from '../types/chargingWindow'
import { dayStartIndexes, findBestWindow, hourTickIndexes, startsInside } from '../utils/chargingWindow'
import { formatPercentage, formatUkDay, formatUkTime } from '../utils/format'

const Y_LABELS = ['100%', '75%', '50%', '25%', '0%']
const TOOLTIP_HALF_WIDTH = 90
// On phones the bars keep this width and the chart scrolls sideways instead of squeezing them.
const MIN_PLOT_WIDTH = 'min-w-[760px] lg:min-w-0'

type ChargingWindowChartProps = {
  windows: ChargingWindow[]
  isVisible: boolean
}

type Tooltip = {
  window: ChargingWindow
  left: number
  top: number
}

// One bar per start time, as high as the share of clean energy for a charge starting then.
function ChargingWindowChart({ windows, isVisible }: ChargingWindowChartProps) {
  // The tooltip is placed against the whole chart, outside the scrolling part, so it is never cut off.
  const chartRef = useRef<HTMLDivElement>(null)
  const [tooltip, setTooltip] = useState<Tooltip | null>(null)
  const best = findBestWindow(windows)
  const position = (index: number) => `${(index / windows.length) * 100}%`

  function showTooltip(window: ChargingWindow, bar: HTMLElement) {
    const chart = chartRef.current
    if (!chart) return
    const barBox = bar.getBoundingClientRect()
    const chartBox = chart.getBoundingClientRect()
    // Kept away from the edges so the tooltip never sticks out of the panel.
    const center = barBox.left - chartBox.left + barBox.width / 2
    const left = Math.min(Math.max(center, TOOLTIP_HALF_WIDTH), chartBox.width - TOOLTIP_HALF_WIDTH)
    setTooltip({ window, left, top: barBox.top - chartBox.top })
  }

  return (
    <article className="panel p-6 sm:px-7 sm:pt-7 sm:pb-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h3 className="display text-[clamp(22px,2vw,30px)]">Clean energy by start time</h3>
        <div className="flex gap-[18px] text-sm text-[var(--text-2)]">
          <span className="inline-flex items-center gap-2">
            <i className="size-3 rounded bg-signal" />
            Best window
          </span>
          <span className="inline-flex items-center gap-2">
            <i className="size-3 rounded bg-[rgb(28_154_87/0.7)]" />
            Other start times
          </span>
        </div>
      </div>

      <div ref={chartRef} className="relative mt-6 grid h-[340px] grid-cols-[44px_minmax(0,1fr)]">
        <div className="flex flex-col justify-between pb-8 text-sm text-[var(--text-3)]" aria-hidden="true">
          {Y_LABELS.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div className="overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:thin]" onScroll={() => setTooltip(null)}>
          <div className={`grid h-full grid-rows-[1fr_32px] ${MIN_PLOT_WIDTH}`}>
            <div className="relative border-b border-[var(--line-strong)]">
              {[0, 25, 50, 75].map((top) => (
                <div key={top} className="absolute inset-x-0 border-t border-dashed border-[var(--line)]" style={{ top: `${top}%` }} />
              ))}

              <div className={`absolute inset-0 flex items-end gap-0.5 ${isVisible ? 'drawn' : ''}`} onPointerLeave={() => setTooltip(null)}>
                {windows.map((window, index) => (
                  <span
                    key={index}
                    data-testid="window-bar"
                    className={`window-bar ${best && startsInside(window, best) ? 'in-best' : ''}`}
                    style={{ height: `${window.cleanEnergyPercentage}%`, transitionDelay: `${index * 4}ms, 0ms, 0ms` }}
                    onPointerEnter={(event) => showTooltip(window, event.currentTarget)}
                  />
                ))}
              </div>

              {dayStartIndexes(windows).map((index) => (
                <div key={index} className="pointer-events-none absolute inset-y-0 border-l border-[var(--line-strong)]" style={{ left: position(index) }}>
                  <b className="absolute -top-0.5 left-2 text-sm font-medium whitespace-nowrap text-[var(--text-2)]">
                    {formatUkDay(windows[index].startsAt, 'weekday')}
                  </b>
                </div>
              ))}
            </div>

            <div className="relative text-sm text-[var(--text-3)]" aria-hidden="true">
              {hourTickIndexes(windows).map((index) => (
                <span key={index} className="absolute top-2 -translate-x-1/2 whitespace-nowrap" style={{ left: position(index) }}>
                  {formatUkTime(windows[index].startsAt)}
                </span>
              ))}
            </div>
          </div>
        </div>

        {tooltip && (
          <div role="tooltip" className="chart-tooltip" style={{ left: tooltip.left, top: tooltip.top }}>
            <strong className="block font-display text-lg font-black [font-stretch:110%]">
              {formatPercentage(tooltip.window.cleanEnergyPercentage)} clean
            </strong>
            {formatUkDay(tooltip.window.startsAt, 'short')} {formatUkTime(tooltip.window.startsAt)} – {formatUkTime(tooltip.window.endsAt)}
          </div>
        )}
      </div>
      <p className="mt-2 text-sm text-[var(--text-3)] lg:hidden">Swipe the chart to see every start time.</p>
    </article>
  )
}

export default ChargingWindowChart
