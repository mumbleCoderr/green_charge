import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

const rowTexts = (list: HTMLElement) => within(list).getAllByRole('listitem').map((row) => row.textContent)

describe('DailyMixCard', () => {
  it('shows the day, its date and the clean energy share', () => {
    render(<DailyMixCard day={fullDay} label="Today" isCleanest={false} />)

    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument()
    expect(screen.getByText('Tue 8 Dec')).toBeInTheDocument()
    expect(screen.getByText('80.0%', { selector: '.big-num' })).toBeInTheDocument()
    expect(screen.getByText('clean energy')).toBeInTheDocument()
  })

  it('splits fuels into clean and fossil groups, largest first, without fuels at 0%', () => {
    render(<DailyMixCard day={fullDay} label="Today" isCleanest={false} />)

    const [clean, fossil] = screen.getAllByRole('list')
    expect(rowTexts(clean)).toEqual(['Wind55.5%', 'Nuclear24.5%'])
    expect(rowTexts(fossil)).toEqual(['Gas20.0%'])
    expect(screen.getByText('Clean sources').nextSibling).toHaveTextContent('80.0%')
  })

  it('shows the hovered fuel in the middle of the chart', async () => {
    const user = userEvent.setup()
    render(<DailyMixCard day={fullDay} label="Today" isCleanest={false} />)

    const windRow = screen.getAllByRole('listitem')[0]
    await user.hover(windRow)

    expect(screen.getByText('55.5%', { selector: '.big-num' })).toBeInTheDocument()
    expect(screen.queryByText('clean energy')).not.toBeInTheDocument()

    await user.unhover(windRow)

    expect(screen.getByText('clean energy')).toBeInTheDocument()
  })

  it('shows the badge only on the cleanest day', () => {
    const { rerender } = render(<DailyMixCard day={fullDay} label="Today" isCleanest={false} />)
    expect(screen.queryByText('Cleanest day')).not.toBeInTheDocument()

    rerender(<DailyMixCard day={fullDay} label="Today" isCleanest />)
    expect(screen.getByText('Cleanest day')).toBeInTheDocument()
  })

  it('shows until when a partial day is forecast', () => {
    const partialDay = { ...fullDay, isFullDay: false, endsAt: '2026-12-08T13:00:00Z' }

    const { rerender } = render(<DailyMixCard day={fullDay} label="Today" isCleanest={false} />)
    expect(screen.queryByText(/Partial day/)).not.toBeInTheDocument()

    rerender(<DailyMixCard day={partialDay} label="Today" isCleanest={false} />)
    expect(screen.getByText('Partial day, forecast available until 1 pm')).toBeInTheDocument()
  })

  it('shows a message instead of the chart when there is no data', () => {
    const emptyDay = { ...fullDay, dailyFuelGenerations: [], cleanEnergyPercentage: null, isFullDay: false, endsAt: null }

    render(<DailyMixCard day={emptyDay} label="Thursday" isCleanest={false} />)

    expect(screen.getByText('No forecast data yet')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })
})
