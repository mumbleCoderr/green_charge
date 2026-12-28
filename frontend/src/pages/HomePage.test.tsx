import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getChargingWindows } from '../api/chargingWindows'
import { getGenerationMix } from '../api/generationMix'
import { lateEveningWindows } from '../test/chargingWindowData'
import { threeDays } from '../test/generationMixData'
import HomePage from './HomePage'

vi.mock('../api/generationMix', () => ({ getGenerationMix: vi.fn() }))
vi.mock('../api/chargingWindows', () => ({ getChargingWindows: vi.fn() }))
const mockedGetGenerationMix = vi.mocked(getGenerationMix)
const mockedGetChargingWindows = vi.mocked(getChargingWindows)

describe('HomePage', () => {
  beforeEach(() => {
    mockedGetChargingWindows.mockResolvedValue(lateEveningWindows)
  })

  it('loads the forecast once and shows it in the hero and the energy mix', async () => {
    mockedGetGenerationMix.mockResolvedValue({ dailyGenerationMixes: threeDays })

    render(
      <MemoryRouter>
        <HomePage onSectionChange={vi.fn()} />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Cleanest day, Thursday')).toBeInTheDocument()
    expect(within(document.getElementById('mix')!).getAllByRole('article')).toHaveLength(3)
    expect(mockedGetGenerationMix).toHaveBeenCalledOnce()
  })

  it('shows the charging window section below the energy mix', async () => {
    mockedGetGenerationMix.mockResolvedValue({ dailyGenerationMixes: threeDays })

    render(
      <MemoryRouter>
        <HomePage onSectionChange={vi.fn()} />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Best time to charge')).toBeInTheDocument()
    expect(document.querySelector('#mix ~ #window')).not.toBeNull()
  })
})
