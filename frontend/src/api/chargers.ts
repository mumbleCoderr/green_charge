import { apiFetch } from './client'
import type { Charger } from '../types/charger'

export function getChargers() {
  return apiFetch<Charger[]>('/api/chargers')
}
