import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/client'
import { cancelReservation } from '../api/reservations'
import { NOW, myReservations } from '../test/reservationData'
import ReservationsSection from './ReservationsSection'

vi.mock('../api/reservations', () => ({ cancelReservation: vi.fn() }))
const mockedCancel = vi.mocked(cancelReservation)

function renderSection(props: Partial<Parameters<typeof ReservationsSection>[0]> = {}) {
  const onChange = vi.fn()
  render(<ReservationsSection reservations={myReservations} isLoading={false} error={null} onChange={onChange} {...props} />)
  return onChange
}

const shownTimes = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)

describe('ReservationsSection', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the upcoming reservations first and the past ones on the other tab', async () => {
    renderSection()

    expect(shownTimes()).toEqual(['8 pm – 10 pm', '2 am – 5 am'])

    await userEvent.click(screen.getByRole('radio', { name: 'Past & cancelled' }))

    expect(shownTimes()).toEqual(['10 am – 11 am', '9 am – 11 am'])
  })

  it('cancels a reservation after confirming and reloads the list', async () => {
    mockedCancel.mockResolvedValue(myReservations[1])
    const onChange = renderSection()

    await userEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0])
    expect(screen.getByRole('dialog')).toHaveTextContent('Your slot at GC-LON-01 on Tuesday 8 Dec, 8 pm – 10 pm will be released')
    await userEvent.click(screen.getByRole('button', { name: 'Cancel reservation' }))

    expect(mockedCancel).toHaveBeenCalledWith('tonight')
    expect(await screen.findByRole('status')).toHaveTextContent('Reservation cancelled')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(onChange).toHaveBeenCalledOnce()
  })

  it('keeps the reservation when you change your mind', async () => {
    renderSection()

    await userEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0])
    await userEvent.click(screen.getByRole('button', { name: 'Keep it' }))

    expect(mockedCancel).not.toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows why a cancellation failed', async () => {
    mockedCancel.mockRejectedValue(new ApiError(409, 'Reservation that has already started cannot be cancelled'))
    renderSection()

    await userEvent.click(screen.getAllByRole('button', { name: 'Cancel' })[0])
    await userEvent.click(screen.getByRole('button', { name: 'Cancel reservation' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Reservation that has already started cannot be cancelled')
  })

  it('invites to book when there is nothing to show', () => {
    renderSection({ reservations: [] })

    expect(screen.getByRole('heading', { name: 'Nothing here yet' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Find a charger' })).toBeInTheDocument()
  })

  it('shows placeholders while loading', () => {
    renderSection({ reservations: [], isLoading: true })

    expect(screen.getByText('Loading reservations…')).toBeInTheDocument()
  })
})
