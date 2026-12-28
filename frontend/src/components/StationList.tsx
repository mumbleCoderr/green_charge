import { useEffect, useRef } from 'react'
import type { Charger } from '../types/charger'
import { groupByCity } from '../utils/chargers'

type StationListProps = {
  chargers: Charger[]
  selectedId: string | null
  // Moves with the picked city tab, so the list slides in from that side.
  slideFrom: 'left' | 'right' | null
  onSelect: (charger: Charger) => void
  onHover: (chargerId: string | null) => void
  onBook: (charger: Charger) => void
}

function StationList({ chargers, selectedId, slideFrom, onSelect, onHover, onBook }: StationListProps) {
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({})

  // A station picked on the map scrolls into view on the list.
  useEffect(() => {
    if (selectedId) rowRefs.current[selectedId]?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [selectedId])

  return (
    <div className={slideFrom ? `slide-from-${slideFrom}` : ''}>
      {groupByCity(chargers).map((group) => (
        <div key={group.city}>
          <h4 className="flex justify-between px-4 pt-5 pb-2 font-display text-lg leading-none font-black tracking-[-0.01em] text-signal [font-stretch:112%] first:pt-2">
            <span>{group.city}</span>
            <span>{group.chargers.length} stations</span>
          </h4>
          <ul>
            {group.chargers.map((charger) => {
              const isSelected = charger.chargerId === selectedId
              return (
                <li key={charger.chargerId} className="mt-1 first:mt-0">
                  <div
                    ref={(el) => {
                      rowRefs.current[charger.chargerId] = el
                    }}
                    onPointerEnter={() => onHover(charger.chargerId)}
                    onPointerLeave={() => onHover(null)}
                    className={`station ${isSelected ? 'selected' : ''}`}
                  >
                    <button type="button" aria-pressed={isSelected} onClick={() => onSelect(charger)} className="station-text">
                      <span className="station-name">
                        {charger.name} <span className="station-code">{charger.code}</span>
                      </span>
                      <span className="station-addr">{charger.address}</span>
                    </button>
                    <button type="button" aria-label={`Book ${charger.code}`} onClick={() => onBook(charger)} className="station-go">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                        <path d="M2 8h12M9 3l5 5-5 5" />
                      </svg>
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default StationList
