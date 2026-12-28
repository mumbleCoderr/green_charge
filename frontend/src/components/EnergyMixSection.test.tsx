import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { day, threeDays } from '../test/generationMixData'
import EnergyMixSection from './EnergyMixSection'

describe('EnergyMixSection', () => {
  it('labels the days as Today, Tomorrow and the weekday', () => {
    render(<EnergyMixSection days={threeDays} isLoading={false} error={null} />)

    const headings = screen.getAllByRole('heading', { level: 3 })
    expect(headings.map((heading) => heading.textContent)).toEqual(['Today', 'Tomorrow', 'Thursday'])
  })

  it('marks only the cleanest day and shows when its partial forecast ends', () => {
    render(<EnergyMixSection days={threeDays} isLoading={false} error={null} />)

    const cleanestCard = screen.getByText('Cleanest day').closest('article')!
    expect(within(cleanestCard).getByText('Thursday')).toBeInTheDocument()
    expect(within(cleanestCard).getByText('Partial day, forecast available until 1 pm')).toBeInTheDocument()
    expect(screen.getAllByText('Cleanest day')).toHaveLength(1)
  })

  it('shows a message for a day without forecast data', () => {
    const days = [threeDays[0], threeDays[1], day('2026-12-10', null, false, null)]

    render(<EnergyMixSection days={days} isLoading={false} error={null} />)

    expect(screen.getByText('No forecast data yet')).toBeInTheDocument()
  })

  it('shows placeholders while the forecast is loading', () => {
    render(<EnergyMixSection days={[]} isLoading error={null} />)

    expect(screen.getByText('Loading forecast…')).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('shows the error when the forecast is unavailable', () => {
    render(<EnergyMixSection days={[]} isLoading={false} error="Could not fetch generation mix from NESO service" />)

    expect(screen.getByRole('alert')).toHaveTextContent('Could not fetch generation mix from NESO service')
  })
})
