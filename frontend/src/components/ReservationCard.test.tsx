import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { NOW, myReservations } from '../test/reservationData'
import ReservationCard from './ReservationCard'

const [later, tonight, done, cancelled] = myReservations

describe('ReservationCard', () => {
  it('shows the day, the time, when it starts and the station', () => {
    render(<ReservationCard reservation={tonight} now={NOW} onCancel={vi.fn()} />)

    expect(screen.getByText('8')).toBeInTheDocument()
    expect(screen.getByText('Tue')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '8 pm – 10 pm' })).toBeInTheDocument()
    expect(screen.getByText('Starts in 4 h')).toBeInTheDocument()
    expect(screen.getByText('1 London Road, London')).toBeInTheDocument()
  })

  it('asks to cancel an upcoming reservation', async () => {
    const onCancel = vi.fn()
    render(<ReservationCard reservation={later} now={NOW} onCancel={onCancel} />)

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onCancel).toHaveBeenCalledWith(later)
  })

  it('cannot cancel completed or cancelled reservations', () => {
    render(
      <>
        <ReservationCard reservation={done} now={NOW} onCancel={vi.fn()} />
        <ReservationCard reservation={cancelled} now={NOW} onCancel={vi.fn()} />
      </>,
    )

    expect(screen.getByText('Completed')).toBeInTheDocument()
    expect(screen.getByText('Cancelled')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cancel' })).not.toBeInTheDocument()
  })
})
