import type { Charger } from '../types/charger'

export function charger(code: string, city: string, latitude: number, longitude: number): Charger {
  return {
    chargerId: `id-${code}`,
    name: `${city} Charging Station`,
    code,
    address: `1 ${city} Road`,
    city,
    latitude,
    longitude,
  }
}

export const chargers = [
  charger('GC-LON-01', 'London', 51.511013, -0.121981),
  charger('GC-LON-02', 'London', 51.506428, -0.123844),
  charger('GC-LIV-01', 'Liverpool', 53.408741, -2.997917),
  charger('GC-MAN-01', 'Manchester', 53.476134, -2.246626),
]
