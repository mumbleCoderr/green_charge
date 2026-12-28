import type { Charger } from '../types/charger'
import Dropdown from './Dropdown'

type ChargerPickProps = {
  chargers: Charger[]
  charger: Charger | null
  onChange: (charger: Charger) => void
  onPickOnMap: () => void
}

const ARROW = (
  <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
    <path d="M2 8h12M9 3l5 5-5 5" />
  </svg>
)

// The station being booked, with a list to switch it; without one, a big button leads to the map.
function ChargerPick({ chargers, charger, onChange, onPickOnMap }: ChargerPickProps) {
  return (
    <article
      className={`panel flex flex-wrap items-center justify-between gap-5 border-[1.5px] border-[rgb(200_255_77/0.55)] bg-[linear-gradient(90deg,rgb(200_255_77/0.12),rgb(6_28_17/0.8)_55%)] p-6 sm:py-5 sm:pr-5 sm:pl-7 ${
        charger ? '' : 'border-dashed'
      }`}
    >
      <div>
        <p className="text-sm text-[var(--text-2)]">Charging at</p>
        <h3 className="display mt-1 text-[30px]">{charger ? charger.name : 'No charger yet'}</h3>
        <p className="mt-2.5 text-[var(--text-2)]">
          {charger ? (
            <>
              <span className="mr-2 font-display font-black text-signal [font-stretch:112%]">{charger.code}</span>
              {charger.address}, {charger.city}
            </>
          ) : (
            `Choose one of ${chargers.length} stations to see its free times.`
          )}
        </p>
      </div>

      {charger ? (
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <Dropdown
            label="Charger"
            value={charger.chargerId}
            options={chargers.map((item) => ({ value: item.chargerId, label: item.name, hint: item.code, group: item.city }))}
            onChange={(chargerId) => onChange(chargers.find((item) => item.chargerId === chargerId)!)}
            className="w-full sm:w-80"
          />
          <button type="button" onClick={onPickOnMap} className="btn btn-glass btn-lg">
            Pick on the map
          </button>
        </div>
      ) : (
        <button type="button" onClick={onPickOnMap} className="btn btn-signal btn-lg h-16 w-full px-6 sm:w-auto sm:px-[34px] sm:text-lg">
          Choose a charger on the map
          {ARROW}
        </button>
      )}
    </article>
  )
}

export default ChargerPick
