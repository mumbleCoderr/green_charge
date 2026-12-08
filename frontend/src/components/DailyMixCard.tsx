import { Cell, Pie, PieChart, Tooltip } from 'recharts'
import type { DailyGenerationMix } from '../types/generationMix'
import { formatPercentage, formatShortDate, formatUkTime } from '../utils/format'
import { fuelDetails } from '../utils/fuels'

type DailyMixCardProps = {
  day: DailyGenerationMix
  label: string
  isCleanest: boolean
}

function DailyMixCard({ day, label, isCleanest }: DailyMixCardProps) {
  const fuels = day.dailyFuelGenerations
    .filter((fuel) => fuel.percentage > 0)
    .sort((a, b) => b.percentage - a.percentage)
  const cleanEnergy = day.cleanEnergyPercentage
  const hasData = cleanEnergy !== null && fuels.length > 0

  return (
    <article
      className={`flex flex-col rounded-xl border bg-white p-5 shadow-sm ${
        isCleanest ? 'border-brand-600 ring-2 ring-brand-100' : 'border-cream-dark'
      }`}
    >
      <header className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-gray-900">{label}</h2>
          <p className="text-sm text-gray-500">{formatShortDate(day.date)}</p>
        </div>
        {isCleanest && (
          <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-800">Cleanest day</span>
        )}
      </header>

      {hasData ? (
        <>
          <div className="relative mx-auto my-5 h-60 w-60">
            <PieChart width={240} height={240}>
              <Pie
                data={fuels}
                dataKey="percentage"
                nameKey="fuelName"
                innerRadius={80}
                outerRadius={115}
                paddingAngle={1}
                stroke="none"
              >
                {fuels.map((fuel) => (
                  <Cell key={fuel.fuelName} fill={fuelDetails(fuel.fuelName).color} />
                ))}
              </Pie>
              <Tooltip formatter={(value, name) => [formatPercentage(Number(value)), fuelDetails(String(name)).label]} />
            </PieChart>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-brand-700">{formatPercentage(cleanEnergy)}</span>
              <span className="text-sm text-gray-500">clean energy</span>
            </div>
          </div>

          <ul className="space-y-1.5 text-sm">
            {fuels.map((fuel) => (
              <li key={fuel.fuelName} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-gray-700">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: fuelDetails(fuel.fuelName).color }}
                  />
                  {fuelDetails(fuel.fuelName).label}
                </span>
                <span className="tabular-nums text-gray-900">{formatPercentage(fuel.percentage)}</span>
              </li>
            ))}
          </ul>

          {!day.isFullDay && day.endsAt && (
            <p className="mt-4 text-xs text-gray-500">
              Partial day – forecast available until {formatUkTime(day.endsAt)}
            </p>
          )}
        </>
      ) : (
        <p className="my-auto py-12 text-center text-sm text-gray-500">No forecast data yet</p>
      )}
    </article>
  )
}

export default DailyMixCard
