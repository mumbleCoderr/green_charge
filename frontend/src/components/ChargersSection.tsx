import { useMemo, useRef, useState } from 'react'
import { useInView } from '../hooks/useInView'
import type { Charger } from '../types/charger'
import { ALL_CITIES, chargersIn, citiesOf } from '../utils/chargers'
import ChargersMap, { type FlyTarget } from './ChargersMap'
import CityTabs from './CityTabs'
import SectionHead from './SectionHead'
import StationList from './StationList'

type ChargersSectionProps = {
  chargers: Charger[]
  isLoading: boolean
  error: string | null
  selectedId: string | null
  onSelect: (charger: Charger) => void
  onBook: (charger: Charger) => void
}

function ChargersSection({ chargers, isLoading, error, selectedId, onSelect, onBook }: ChargersSectionProps) {
  const ref = useRef<HTMLElement>(null)
  const isVisible = useInView(ref)
  const [city, setCity] = useState(ALL_CITIES)
  const [slideFrom, setSlideFrom] = useState<'left' | 'right' | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [flyTarget, setFlyTarget] = useState<FlyTarget | null>(null)

  const cityTabs = useMemo(() => [ALL_CITIES, ...citiesOf(chargers)], [chargers])
  const visibleChargers = useMemo(() => chargersIn(chargers, city), [chargers, city])

  function changeCity(next: string) {
    if (next === city) return
    setSlideFrom(cityTabs.indexOf(next) > cityTabs.indexOf(city) ? 'right' : 'left')
    setCity(next)
  }

  function selectFromList(charger: Charger) {
    onSelect(charger)
    setFlyTarget({ chargerId: charger.chargerId })
  }

  // A pin from another city switches the list to that city, so the picked station is on it.
  function selectFromMap(charger: Charger) {
    if (city !== ALL_CITIES) changeCity(charger.city)
    onSelect(charger)
  }

  return (
    <section ref={ref} id="chargers" data-section="chargers" className="min-h-svh px-[var(--gutter)] pt-[132px] pb-24">
      <SectionHead
        isVisible={isVisible}
        title={
          <>
            Charge near
            <br />
            <span className="text-signal">you.</span>
          </>
        }
        description={
          <p>
            {chargers.length > 0 ? `${chargers.length} GreenCharge stations across ${citiesOf(chargers).length} UK cities. ` : ''}
            Pick one to see when it is free and book your slot.
          </p>
        }
      />

      {isLoading && (
        <>
          <p className="sr-only">Loading stations…</p>
          <div className="panel h-[640px] animate-pulse" />
        </>
      )}

      {error && (
        <p role="alert" className="panel max-w-xl p-6 font-medium text-danger">
          {error}
        </p>
      )}

      {!isLoading && !error && (
        <div
          className={`grid grid-rows-[340px_520px] gap-4 transition-[opacity,translate] duration-800 ease-out-strong xl:h-[min(720px,calc(100svh-220px))] xl:min-h-[560px] xl:grid-cols-[minmax(360px,460px)_1fr] xl:grid-rows-1 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          <div className="panel flex flex-col overflow-hidden">
            <div className="border-b border-[var(--line)] px-5 pt-5">
              <h3 className="display text-[clamp(22px,2vw,30px)]">Stations</h3>
              <CityTabs
                tabs={cityTabs.map((tab) => ({ city: tab, count: chargersIn(chargers, tab).length }))}
                value={city}
                onChange={changeCity}
              />
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-3 pt-2 pb-3 [scrollbar-color:var(--line-strong)_transparent] [scrollbar-width:thin]">
              <StationList
                key={city}
                chargers={visibleChargers}
                selectedId={selectedId}
                slideFrom={slideFrom}
                onSelect={selectFromList}
                onHover={setHoveredId}
                onBook={onBook}
              />
            </div>
          </div>

          <div className="-order-1 overflow-hidden rounded-[28px] border border-[var(--line)] bg-[#0d1f16] xl:order-none">
            <ChargersMap
              chargers={chargers}
              visibleChargers={visibleChargers}
              selectedId={selectedId}
              hoveredId={hoveredId}
              flyTarget={flyTarget}
              onSelect={selectFromMap}
              onHover={setHoveredId}
              onBook={onBook}
            />
          </div>
        </div>
      )}
    </section>
  )
}

export default ChargersSection
