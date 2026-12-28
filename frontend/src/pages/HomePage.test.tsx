import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getChargers } from '../api/chargers'
import { getChargingWindows } from '../api/chargingWindows'
import { getGenerationMix } from '../api/generationMix'
import { getOccupiedReservations } from '../api/reservations'
import { AuthContext } from '../auth/authContext'
import { chargers } from '../test/chargerData'
import { lateEveningWindows } from '../test/chargingWindowData'
import { threeDays } from '../test/generationMixData'
import HomePage from './HomePage'

vi.mock('../api/generationMix', () => ({ getGenerationMix: vi.fn() }))
vi.mock('../api/chargingWindows', () => ({ getChargingWindows: vi.fn() }))
vi.mock('../api/chargers', () => ({ getChargers: vi.fn() }))
vi.mock('../api/reservations', () => ({ getOccupiedReservations: vi.fn().mockResolvedValue([]), createReservation: vi.fn() }))
const mockedGetGenerationMix = vi.mocked(getGenerationMix)
const mockedGetChargingWindows = vi.mocked(getChargingWindows)
const mockedGetChargers = vi.mocked(getChargers)
const mockedGetOccupied = vi.mocked(getOccupiedReservations)

function renderHome() {
  render(
    <MemoryRouter>
      <AuthContext.Provider value={{ email: null, isLoggedIn: false, logIn: vi.fn(), logOut: vi.fn() }}>
        <HomePage onSectionChange={vi.fn()} />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

describe('HomePage', () => {
  beforeEach(() => {
    mockedGetChargingWindows.mockResolvedValue(lateEveningWindows)
    mockedGetChargers.mockResolvedValue(chargers)
    mockedGetOccupied.mockResolvedValue([])
  })

  it('loads the forecast once and shows it in the hero and the energy mix', async () => {
    mockedGetGenerationMix.mockResolvedValue({ dailyGenerationMixes: threeDays })

    renderHome()

    expect(await screen.findByText('Cleanest day, Thursday')).toBeInTheDocument()
    expect(within(document.getElementById('mix')!).getAllByRole('article')).toHaveLength(3)
    expect(mockedGetGenerationMix).toHaveBeenCalledOnce()
  })

  it('shows the charging window section below the energy mix', async () => {
    mockedGetGenerationMix.mockResolvedValue({ dailyGenerationMixes: threeDays })

    renderHome()

    expect(await screen.findByText('Best time to charge')).toBeInTheDocument()
    expect(document.querySelector('#mix ~ #window')).not.toBeNull()
  })

  it('hands the station booked in the chargers section to the booking section', async () => {
    mockedGetGenerationMix.mockResolvedValue({ dailyGenerationMixes: threeDays })

    renderHome()
    await userEvent.click(await screen.findByRole('button', { name: 'Book GC-LIV-01' }))

    expect(within(document.getElementById('chargers')!).getByRole('button', { pressed: true })).toHaveTextContent('GC-LIV-01')
    expect(within(document.getElementById('book')!).getByRole('heading', { name: 'Liverpool Charging Station' })).toBeInTheDocument()
  })
})
