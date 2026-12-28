import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import BookingBar from './BookingBar'

const now = Date.parse('2026-12-08T16:10:00Z')

function renderBar(props: Partial<Parameters<typeof BookingBar>[0]> = {}) {
  const handlers = { onStartChange: vi.fn(), onHoursChange: vi.fn(), onReserve: vi.fn(), onChooseCharger: vi.fn() }
  render(
    <MemoryRouter>
      <BookingBar
        date="2026-12-08"
        startsAt="2026-12-08T17:00:00.000Z"
        hours={3}
        occupied={[{ startsAt: '2026-12-08T20:00:00Z', endsAt: '2026-12-08T21:00:00Z' }]}
        bestStartsAt="2026-12-08T22:00:00.000Z"
        cleanEnergy={64.04}
        hasCharger
        hasConflict={false}
        isLoggedIn
        isSubmitting={false}
        error={null}
        now={now}
        {...handlers}
        {...props}
      />
    </MemoryRouter>,
  )
  return handlers
}

describe('BookingBar', () => {
  it('offers only future start times and marks the booked and the best ones', async () => {
    const { onStartChange } = renderBar()

    expect(screen.getByText('Start time · Tue 8 Dec')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Start time' }))

    expect(screen.getAllByRole('option')[0]).toHaveTextContent('4:30 pm')
    expect(screen.getByRole('option', { name: '8 pm Booked' })).toBeDisabled()
    expect(screen.getByRole('option', { name: '10 pm Best' })).toBeEnabled()

    await userEvent.click(screen.getByRole('option', { name: '6 pm' }))
    expect(onStartChange).toHaveBeenCalledWith('2026-12-08T18:00:00.000Z')
  })

  it('shows the clean energy share and reserves the picked time', async () => {
    const { onReserve } = renderBar()

    expect(screen.getByText('64.0%')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Reserve 5 pm – 8 pm' }))
    expect(onReserve).toHaveBeenCalledOnce()
  })

  it('blocks a time that overlaps a booking', () => {
    renderBar({ hasConflict: true })

    expect(screen.getByRole('button', { name: /^Reserve/ })).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveTextContent('This time overlaps a booking')
  })

  it('asks for a charger first', async () => {
    const { onChooseCharger } = renderBar({ hasCharger: false })

    await userEvent.click(screen.getByRole('button', { name: 'Choose a charger first' }))
    expect(onChooseCharger).toHaveBeenCalledOnce()
  })

  it('links a guest to the login page', () => {
    renderBar({ isLoggedIn: false })

    expect(screen.getByRole('link', { name: 'Log in to reserve' })).toHaveAttribute('href', '/login')
  })

  it('shows a dash outside the forecast and the error from the server', () => {
    renderBar({ cleanEnergy: null, error: 'Charger GC-LON-01 is already reserved at this time' })

    expect(screen.getByText('–')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('already reserved')
  })
})
