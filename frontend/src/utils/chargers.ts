import type { Charger } from '../types/charger'

export const ALL_CITIES = 'All'

// Cities in the order their first station comes from the server.
export function citiesOf(chargers: Charger[]) {
  return [...new Set(chargers.map((charger) => charger.city))]
}

export function chargersIn(chargers: Charger[], city: string) {
  return city === ALL_CITIES ? chargers : chargers.filter((charger) => charger.city === city)
}

// The station list shows every city as its own group, even when only one city is picked.
export function groupByCity(chargers: Charger[]) {
  return citiesOf(chargers).map((city) => ({ city, chargers: chargersIn(chargers, city) }))
}
