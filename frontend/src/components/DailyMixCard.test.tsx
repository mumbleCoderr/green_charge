import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { DailyGenerationMix } from '../types/generationMix'
import DailyMixCard from './DailyMixCard'

const fullDay: DailyGenerationMix = {
  date: '2026-12-08',
  dailyFuelGenerations: [
    { fuelName: 'gas', percentage: 20 },
    { fuelName: 'wind', percentage: 55.5 },
    { fuelName: 'coal', percentage: 0 },
    { fuelName: 'nuclear', percentage: 24.5 },
  ],
  cleanEnergyPercentage: 80,
  isFullDay: true,
  endsAt: '2026-12-09T00:00:00Z',
}

describe('DailyMixCard', () => {
  it('shows the day, its date and the clean energy share', () => {
    render(<DailyMixCard day={fullDay} label="Today" isCleanest={false} />)

    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument()
    expect(screen.getByText('Tue 8 Dec')).toBeInTheDocument()
    expect(screen.getByText('80.0%')).toBeInTheDocument()
  })

  it('lists fuels from the largest share and hides fuels with 0%', () => {
    render(<DailyMixCard day={fullDay} label="Today" isCleanest={false} />)

    const rows = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(rows.map((row) => row.textContent)).toEqual(['Wind55.5%', 'Nuclear24.5%', 'Gas20.0%'])
  })

  it('shows the badge only on the cleanest day', () => {
    const { rerender } = render(<DailyMixCard day={fullDay} label="Today" isCleanest={false} />)
    expect(screen.queryByText('Cleanest day')).not.toBeInTheDocument()

    rerender(<DailyMixCard day={fullDay} label="Today" isCleanest />)
    expect(screen.getByText('Cleanest day')).toBeInTheDocument()
  })

  it('does not show the partial day note for a full day', () => {
    render(<DailyMixCard day={fullDay} label="Today" isCleanest={false} />)

    expect(screen.queryByText(/Partial day/)).not.toBeInTheDocument()
  })

  it('shows a message instead of the chart when there is no data', () => {
    const emptyDay = { ...fullDay, dailyFuelGenerations: [], cleanEnergyPercentage: null, isFullDay: false, endsAt: null }

    render(<DailyMixCard day={emptyDay} label="Thursday" isCleanest={false} />)

    expect(screen.getByText('No forecast data yet')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })
})
