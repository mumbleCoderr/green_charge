import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getChargingWindows } from '../api/chargingWindows'
import { ApiError } from '../api/client'
import { createReservation, getOccupiedReservations } from '../api/reservations'
import { AuthContext, type AuthContextValue } from '../auth/authContext'
import { chargers } from '../test/chargerData'
import { windowsFrom } from '../test/chargingWindowData'
import { threeDays } from '../test/generationMixData'
import BookingSection from './BookingSection'

vi.mock('../api/chargingWindows', () => ({ getChargingWindows: vi.fn() }))
vi.mock('../api/reservations', () => ({ getOccupiedReservations: vi.fn(), createReservation: vi.fn() }))
const mockedGetChargingWindows = vi.mocked(getChargingWindows)
const mockedGetOccupied = vi.mocked(getOccupiedReservations)
const mockedCreateReservation = vi.mocked(createReservation)

// Tuesday 8 Dec, 4:10 pm; the cleanest 3 hour window starts the same evening at 11:30 pm.
const NOW = new Date('2026-12-08T16:10:00Z')
const windows = windowsFrom('2026-12-08T16:30:00Z', 3, [40, 45, 50, 55, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 70, 60])

function renderSection(selectedChargerId: string | null = chargers[0].chargerId, isLoggedIn = true) {
  const auth: AuthContextValue = { email: null, isLoggedIn, logIn: vi.fn(), logOut: vi.fn() }
  const onSelectCharger = vi.fn()
  render(
    <MemoryRouter>
      <AuthContext.Provider value={auth}>
        <BookingSection chargers={chargers} selectedChargerId={selectedChargerId} days={threeDays} onSelectCharger={onSelectCharger} />
      </AuthContext.Provider>
    </MemoryRouter>,
  )
  return onSelectCharger
}

describe('BookingSection', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(NOW)
    mockedGetChargingWindows.mockResolvedValue(windows)
    mockedGetOccupied.mockResolvedValue([])
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('suggests the cleanest window for the picked charger', async () => {
    renderSection()

    expect(await screen.findByRole('button', { name: 'Reserve 11:30 pm – 2:30 am' })).toBeEnabled()
    expect(screen.getByText('80.0%')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tuesday 8 Dec', pressed: true })).toBeInTheDocument()
    expect(mockedGetOccupied).toHaveBeenCalledWith('id-GC-LON-01')
  })

  it('suggests the next free time today when the cleanest window is booked', async () => {
    mockedGetOccupied.mockResolvedValue([{ startsAt: '2026-12-08T23:00:00Z', endsAt: '2026-12-09T01:00:00Z' }])

    renderSection()

    expect(await screen.findByRole('button', { name: 'Reserve 4:30 pm – 7:30 pm' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Best 11:30 pm – 2:30 am' })).toBeInTheDocument()
  })

  it('reserves the picked time and confirms it', async () => {
    mockedCreateReservation.mockResolvedValue({} as never)
    renderSection()
    await screen.findByRole('button', { name: 'Reserve 11:30 pm – 2:30 am' })

    await userEvent.click(screen.getByRole('button', { name: 'Start time' }))
    await userEvent.click(screen.getByRole('option', { name: '6 pm' }))
    await userEvent.click(screen.getByRole('button', { name: 'Reserve 6 pm – 9 pm' }))

    expect(mockedCreateReservation).toHaveBeenCalledWith({ chargerId: 'id-GC-LON-01', startsAt: '2026-12-08T18:00:00.000Z', hours: 3 })
    expect(await screen.findByRole('status')).toHaveTextContent('Reservation confirmed')
    expect(mockedGetOccupied).toHaveBeenCalledTimes(2)
  })

  it('shows why the server refused the reservation', async () => {
    mockedCreateReservation.mockRejectedValue(new ApiError(409, 'Charger GC-LON-01 is already reserved at this time'))
    renderSection()

    await userEvent.click(await screen.findByRole('button', { name: 'Reserve 11:30 pm – 2:30 am' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Charger GC-LON-01 is already reserved at this time')
  })

  it('suggests a later day from 8 am when that day is picked', async () => {
    renderSection()
    await screen.findByRole('button', { name: 'Reserve 11:30 pm – 2:30 am' })

    await userEvent.click(screen.getByRole('button', { name: 'Friday 11 Dec' }))

    expect(screen.getByRole('button', { name: 'Reserve 8 am – 11 am' })).toBeEnabled()
    expect(within(screen.getByRole('button', { name: 'Friday 11 Dec' }).parentElement!).getByText('8 am – 11 am')).toBeInTheDocument()
    expect(screen.getByText('–')).toBeInTheDocument()
  })

  it('asks for a charger without one and switches the charger from the list', async () => {
    const onSelectCharger = renderSection(null)

    expect(screen.getByRole('button', { name: 'Choose a charger first' })).toBeInTheDocument()
    expect(mockedGetOccupied).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Choose a charger on the map' }))
    expect(onSelectCharger).not.toHaveBeenCalled()
  })

  it('asks a guest to log in', async () => {
    renderSection(chargers[0].chargerId, false)

    expect(await screen.findByRole('link', { name: 'Log in to reserve' })).toBeInTheDocument()
  })
})
