import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import { getGenerationMix } from '../api/generationMix'
import type { DailyGenerationMix } from '../types/generationMix'
import GenerationMixPage from './GenerationMixPage'

vi.mock('../api/generationMix', () => ({ getGenerationMix: vi.fn() }))
const mockedGetGenerationMix = vi.mocked(getGenerationMix)

function day(date: string, cleanEnergyPercentage: number | null, isFullDay: boolean, endsAt: string | null): DailyGenerationMix {
  return {
    date,
    dailyFuelGenerations: cleanEnergyPercentage === null
      ? []
      : [
          { fuelName: 'wind', percentage: cleanEnergyPercentage },
          { fuelName: 'gas', percentage: 100 - cleanEnergyPercentage },
        ],
    cleanEnergyPercentage,
    isFullDay,
    endsAt,
  }
}

describe('GenerationMixPage', () => {
  it('marks the cleanest day and shows when a partial day forecast ends', async () => {
    mockedGetGenerationMix.mockResolvedValue({
      dailyGenerationMixes: [
        day('2026-12-08', 49.9, true, '2026-12-09T00:00:00Z'),
        day('2026-12-09', 63.5, true, '2026-12-10T00:00:00Z'),
        day('2026-12-10', 72.6, false, '2026-12-10T13:00:00Z'),
      ],
    })

    render(<GenerationMixPage />)

    const cleanestCard = (await screen.findByText('Cleanest day')).closest('article')!
    expect(within(cleanestCard).getByText('Thursday')).toBeInTheDocument()
    expect(within(cleanestCard).getByText('Partial day – forecast available until 1 pm')).toBeInTheDocument()
    expect(screen.getAllByText('Cleanest day')).toHaveLength(1)
  })

  it('shows a message for a day without forecast data', async () => {
    mockedGetGenerationMix.mockResolvedValue({
      dailyGenerationMixes: [
        day('2026-12-08', 49.9, true, '2026-12-09T00:00:00Z'),
        day('2026-12-09', 63.5, true, '2026-12-10T00:00:00Z'),
        day('2026-12-10', null, false, null),
      ],
    })

    render(<GenerationMixPage />)

    expect(await screen.findByText('No forecast data yet')).toBeInTheDocument()
  })

  it('shows a loading message while the forecast is being fetched', () => {
    mockedGetGenerationMix.mockReturnValue(new Promise(() => {}))

    render(<GenerationMixPage />)

    expect(screen.getByText('Loading forecast...')).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('labels the three days as Today, Tomorrow and the weekday', async () => {
    mockedGetGenerationMix.mockResolvedValue({
      dailyGenerationMixes: [
        day('2026-12-08', 49.9, true, '2026-12-09T00:00:00Z'),
        day('2026-12-09', 63.5, true, '2026-12-10T00:00:00Z'),
        day('2026-12-10', 72.6, false, '2026-12-10T13:00:00Z'),
      ],
    })

    render(<GenerationMixPage />)

    const headings = await screen.findAllByRole('heading', { level: 2 })
    expect(headings.map((heading) => heading.textContent)).toEqual(['Today', 'Tomorrow', 'Thursday'])
    expect(screen.queryByText('Loading forecast...')).not.toBeInTheDocument()
  })

  it('shows the error message when the forecast is unavailable', async () => {
    mockedGetGenerationMix.mockRejectedValue(new ApiError(503, 'Could not fetch generation mix from NESO service'))

    render(<GenerationMixPage />)

    expect(await screen.findByText('Could not fetch generation mix from NESO service')).toBeInTheDocument()
  })
})
