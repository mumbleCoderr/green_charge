import { apiFetch } from './client'
import type { GenerationMixResponse } from '../types/generationMix'

export function getGenerationMix() {
  return apiFetch<GenerationMixResponse>('/api/generation-mix')
}
