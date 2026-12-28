import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getChargingWindows } from '../api/chargingWindows'
import { ApiError } from '../api/client'
import { lateEveningWindows, windowsFrom } from '../test/chargingWindowData'
import ChargingWindowSection from './ChargingWindowSection'

vi.mock('../api/chargingWindows', () => ({ getChargingWindows: vi.fn() }))
const mockedGetChargingWindows = vi.mocked(getChargingWindows)

function renderSection() {
  return render(
    <MemoryRouter>
      <ChargingWindowSection />
    </MemoryRouter>,
  )
}

describe('ChargingWindowSection', () => {
  beforeEach(() => {
    mockedGetChargingWindows.mockReset()
  })

  it('loads the windows for a three hour charge by default', async () => {
    mockedGetChargingWindows.mockResolvedValue(lateEveningWindows)

    renderSection()

    expect(screen.getByText('Loading charging windows…')).toBeInTheDocument()
    expect(await screen.findByText('Best time to charge')).toBeInTheDocument()
    expect(mockedGetChargingWindows).toHaveBeenCalledWith(3)
    expect(screen.getByRole('radio', { checked: true })).toHaveAccessibleName('3 hours')
  })

  it('loads new windows when another charging time is picked', async () => {
    mockedGetChargingWindows.mockResolvedValueOnce(lateEveningWindows)
    mockedGetChargingWindows.mockResolvedValueOnce(windowsFrom('2026-12-09T03:00:00Z', 1, [30, 90]))
    renderSection()
    await screen.findByText('Best time to charge')

    await userEvent.click(screen.getByRole('radio', { name: '1 hour' }))

    expect(mockedGetChargingWindows).toHaveBeenLastCalledWith(1)
    expect(await screen.findByText('3:30 am – 4:30 am')).toBeInTheDocument()
  })

  it('shows the error but still lets you pick another charging time', async () => {
    mockedGetChargingWindows.mockRejectedValue(new ApiError(503, 'Not enough forecast data for a 3 hour window'))

    renderSection()

    expect(await screen.findByRole('alert')).toHaveTextContent('Not enough forecast data for a 3 hour window')
    expect(screen.queryByText('Best time to charge')).not.toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(6)
  })
})
