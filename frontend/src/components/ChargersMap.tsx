import { divIcon, latLngBounds, type Marker as LeafletMarker } from 'leaflet'
import { useEffect, useRef, type RefObject } from 'react'
import { MapContainer, Marker, Popup, TileLayer, ZoomControl, useMap } from 'react-leaflet'
import type { Charger } from '../types/charger'

// Esri Dark Gray tiles work without an API key.
const BASE_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
const LABEL_TILES = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
const FIT_PADDING: [number, number] = [60, 60]
const STATION_ZOOM = 15
const UK_CENTER: [number, number] = [53, -2]

export type FlyTarget = { chargerId: string }

type ChargersMapProps = {
  chargers: Charger[]
  // Only these stations are framed; the others stay on the map.
  visibleChargers: Charger[]
  selectedId: string | null
  hoveredId: string | null
  // A new object every time a station is picked on the list, so picking the same one again flies there again.
  flyTarget: FlyTarget | null
  onSelect: (charger: Charger) => void
  onHover: (chargerId: string | null) => void
  onBook: (charger: Charger) => void
}

// One shared icon; the picked and hovered pins only get extra classes, so their grow animation can run.
const PIN_ICON = divIcon({ className: '', html: '<div class="pin"></div>', iconSize: [18, 18], iconAnchor: [9, 9] })

function boundsOf(chargers: Charger[]) {
  return latLngBounds(chargers.map((charger) => [charger.latitude, charger.longitude]))
}

// Framed on the stations from the start; the whole UK only when there are none to frame.
function startView(chargers: Charger[]) {
  return chargers.length > 0
    ? { bounds: boundsOf(chargers), boundsOptions: { padding: FIT_PADDING } }
    : { center: UK_CENTER, zoom: 6 }
}

type CameraProps = {
  chargers: Charger[]
  visibleChargers: Charger[]
  flyTarget: FlyTarget | null
  markers: RefObject<Record<string, LeafletMarker | null>>
}

// Moves the map: frames the picked city, and flies to a station picked on the list and opens its popup.
function Camera({ chargers, visibleChargers, flyTarget, markers }: CameraProps) {
  const map = useMap()
  const isFirstFrame = useRef(true)

  // The map starts framed on every station, so only later city changes move it.
  useEffect(() => {
    if (isFirstFrame.current) {
      isFirstFrame.current = false
      return
    }
    if (visibleChargers.length > 0) {
      map.flyToBounds(boundsOf(visibleChargers), { padding: FIT_PADDING, duration: 0.8, maxZoom: 13 })
    }
  }, [map, visibleChargers])

  useEffect(() => {
    const charger = chargers.find((item) => item.chargerId === flyTarget?.chargerId)
    if (!charger) return
    map.flyTo([charger.latitude, charger.longitude], STATION_ZOOM, { duration: 0.8 })
    map.once('moveend', () => markers.current[charger.chargerId]?.openPopup())
  }, [map, chargers, flyTarget, markers])

  return null
}

function ChargersMap({ chargers, visibleChargers, selectedId, hoveredId, flyTarget, onSelect, onHover, onBook }: ChargersMapProps) {
  const markers = useRef<Record<string, LeafletMarker | null>>({})

  function paintPin(chargerId: string, marker: LeafletMarker | null | undefined) {
    const pin = marker?.getElement()?.querySelector('.pin')
    pin?.classList.toggle('selected', chargerId === selectedId)
    pin?.classList.toggle('focus', chargerId === hoveredId)
  }

  useEffect(() => {
    for (const [chargerId, marker] of Object.entries(markers.current)) paintPin(chargerId, marker)
  })

  return (
    <MapContainer zoomControl={false} className="size-full" {...startView(visibleChargers)}>
      <TileLayer url={BASE_TILES} attribution="Tiles © Esri" maxZoom={16} />
      <TileLayer url={LABEL_TILES} maxZoom={16} />
      <ZoomControl position="bottomright" />
      <Camera chargers={chargers} visibleChargers={visibleChargers} flyTarget={flyTarget} markers={markers} />

      {chargers.map((charger) => (
        <Marker
          key={charger.chargerId}
          position={[charger.latitude, charger.longitude]}
          icon={PIN_ICON}
          title={charger.code}
          ref={(marker) => {
            markers.current[charger.chargerId] = marker
          }}
          eventHandlers={{
            click: () => onSelect(charger),
            mouseover: () => onHover(charger.chargerId),
            mouseout: () => onHover(null),
            // Markers reach the map after the first render, so a station picked earlier is painted here.
            add: (event) => paintPin(charger.chargerId, event.target),
          }}
        >
          <Popup className="gc-popup" maxWidth={324} minWidth={280}>
            <h4 className="display pr-5 text-[22px] [font-stretch:118%]">{charger.name}</h4>
            <p className="mt-3 mb-[18px] text-[var(--text-2)]">
              <span className="font-display font-black text-signal">{charger.code}</span>
              <br />
              {charger.address}, {charger.city}
            </p>
            <button type="button" onClick={() => onBook(charger)} className="btn btn-signal w-full">
              Book this charger
            </button>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

export default ChargersMap
