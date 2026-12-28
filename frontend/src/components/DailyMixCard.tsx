import { useEffect, useState } from 'react'
import type { DailyFuelGeneration, DailyGenerationMix } from '../types/generationMix'
import { formatPercentage, formatShortDate, formatUkTime } from '../utils/format'
import { fuelDetails } from '../utils/fuels'

const RADIUS = 120
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const GAP = 4

type DailyMixCardProps = {
  day: DailyGenerationMix
  label: string
  isCleanest: boolean
  // The ring draws itself once the card scrolls into view.
  isVisible?: boolean
}

type FuelGroupProps = {
  title: string
  fuels: DailyFuelGeneration[]
  focused: string | null
  onFocus: (fuelName: string | null) => void
}

function FuelGroup({ title, fuels, focused, onFocus }: FuelGroupProps) {
  if (fuels.length === 0) return null
  const total = fuels.reduce((sum, fuel) => sum + fuel.percentage, 0)

  return (
    <div className="mt-5 first:mt-0">
      <div className="flex justify-between border-b border-[var(--line)] pb-2.5 text-sm font-medium text-[var(--text-3)]">
        <span>{title}</span>
        <span>{formatPercentage(total)}</span>
      </div>
      <ul>
        {fuels.map((fuel) => {
          const { label, color } = fuelDetails(fuel.fuelName)
          return (
            <li
              key={fuel.fuelName}
              onPointerEnter={() => onFocus(fuel.fuelName)}
              onPointerLeave={() => onFocus(null)}
              className={`-mx-2 grid cursor-pointer grid-cols-[1fr_96px_64px] items-center gap-3.5 rounded-xl px-2 py-2.5 transition-[background-color,opacity] duration-200 hover:bg-[var(--line)] ${
                focused === fuel.fuelName ? 'bg-[var(--line)]' : ''
              } ${focused && focused !== fuel.fuelName ? 'opacity-45' : ''}`}
            >
              <span className="flex items-center gap-3 font-medium">
                <span className="size-3 shrink-0 rounded" style={{ backgroundColor: color }} />
                {label}
              </span>
              <span className="h-1.5 overflow-hidden rounded-full bg-[var(--line)]">
                <span className="block h-full rounded-full" style={{ width: `${fuel.percentage}%`, backgroundColor: color }} />
              </span>
              <span className="text-right font-medium tabular-nums">{formatPercentage(fuel.percentage)}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function DailyMixCard({ day, label, isCleanest, isVisible = true }: DailyMixCardProps) {
  const [focused, setFocused] = useState<string | null>(null)
  const [isDrawn, setIsDrawn] = useState(false)

  useEffect(() => {
    if (!isVisible) return
    const frame = requestAnimationFrame(() => setIsDrawn(true))
    return () => cancelAnimationFrame(frame)
  }, [isVisible])

  const fuels = day.dailyFuelGenerations
    .filter((fuel) => fuel.percentage > 0)
    .sort((a, b) => b.percentage - a.percentage)
  const cleanEnergy = day.cleanEnergyPercentage
  const hasData = cleanEnergy !== null && fuels.length > 0
  const focusedFuel = fuels.find((fuel) => fuel.fuelName === focused)

  // Each fuel is one arc of the ring; the offset puts it right after the previous one.
  const arc = (fuel: DailyFuelGeneration) => (fuel.percentage / 100) * CIRCUMFERENCE
  const segments = fuels.reduce<{ fuel: DailyFuelGeneration; offset: number; length: number }[]>((list, fuel) => {
    const previous = list.at(-1)
    const offset = previous ? previous.offset + arc(previous.fuel) : 0
    return [...list, { fuel, offset, length: Math.max(arc(fuel) - GAP, 0.8) }]
  }, [])

  return (
    <article
      className={`panel relative p-8 ${
        isCleanest
          ? 'border-[1.5px] border-signal bg-[linear-gradient(180deg,rgb(200_255_77/0.14),rgb(6_28_17/0.78)_45%)] shadow-[0_0_0_6px_rgb(200_255_77/0.08),0_40px_100px_-40px_rgb(200_255_77/0.45)]'
          : ''
      }`}
    >
      <h3 className={`display text-3xl [font-stretch:118%] ${isCleanest ? 'text-signal' : ''}`}>{label}</h3>
      <p className="mt-2.5 text-sm font-medium text-[var(--text-3)]">{formatShortDate(day.date)}</p>
      {isCleanest && (
        <span className="on-signal absolute -top-[17px] right-7 inline-flex h-[34px] items-center gap-2 rounded-full bg-signal px-3.5 text-sm font-semibold text-forest shadow-[0_8px_20px_-8px_rgb(0_0_0/0.5)]">
          <svg className="size-3.5" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
            <path d="M7 .8l1.8 3.9 4.2.5-3.1 2.9.8 4.2L7 10.2 3.3 12.3l.8-4.2L1 5.2l4.2-.5L7 .8z" />
          </svg>
          Cleanest day
        </span>
      )}

      {hasData ? (
        <>
          <div className="relative mx-auto my-8 aspect-square w-full max-w-[300px]">
            <svg viewBox="0 0 300 300" className="size-full -rotate-90 overflow-visible" aria-hidden="true">
              <circle r={RADIUS} cx={150} cy={150} fill="none" stroke="var(--line)" strokeWidth={46} />
              {segments.map(({ fuel, offset, length }) => (
                <circle
                  key={fuel.fuelName}
                  r={RADIUS}
                  cx={150}
                  cy={150}
                  fill="none"
                  stroke={fuelDetails(fuel.fuelName).color}
                  strokeWidth={focused === fuel.fuelName ? 58 : 46}
                  strokeDashoffset={-offset}
                  onPointerEnter={() => setFocused(fuel.fuelName)}
                  onPointerLeave={() => setFocused(null)}
                  className="cursor-pointer transition-[stroke-dasharray,stroke-width,opacity] duration-[1300ms,250ms,250ms] ease-out-strong"
                  style={{
                    strokeDasharray: `${isDrawn ? length : 0} ${CIRCUMFERENCE}`,
                    opacity: focused && focused !== fuel.fuelName ? 0.22 : 1,
                  }}
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
              <span className={`big-num text-5xl ${isCleanest ? 'text-signal' : ''}`}>
                {formatPercentage(focusedFuel ? focusedFuel.percentage : cleanEnergy)}
              </span>
              <span className="mt-2 text-sm font-medium text-[var(--text-3)]">
                {focusedFuel ? fuelDetails(focusedFuel.fuelName).label : 'clean energy'}
              </span>
            </div>
          </div>

          <FuelGroup title="Clean sources" fuels={fuels.filter((fuel) => fuelDetails(fuel.fuelName).isClean)} focused={focused} onFocus={setFocused} />
          <FuelGroup title="Fossil & imports" fuels={fuels.filter((fuel) => !fuelDetails(fuel.fuelName).isClean)} focused={focused} onFocus={setFocused} />

          {!day.isFullDay && day.endsAt && (
            <p className="mt-5 flex items-center gap-2.5 rounded-2xl bg-[var(--line)] px-3.5 py-3 text-sm font-medium text-[var(--text-2)]">
              <svg className="shrink-0" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
                <circle cx="8" cy="8" r="6.5" />
                <path d="M8 4.5V8l2.5 1.5" />
              </svg>
              Partial day, forecast available until {formatUkTime(day.endsAt)}
            </p>
          )}
        </>
      ) : (
        <p className="py-24 text-center text-[var(--text-3)]">No forecast data yet</p>
      )}
    </article>
  )
}

export default DailyMixCard
