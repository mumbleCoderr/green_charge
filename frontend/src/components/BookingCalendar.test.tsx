import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import BookingCalendar from './BookingCalendar'

const best = { startsAt: '2026-12-10T02:00:00Z', endsAt: '2026-12-10T05:00:00Z', cleanEnergyPercentage: 80 }

function renderCalendar(props: Partial<Parameters<typeof BookingCalendar>[0]> = {}) {
  const handlers = { onPickDate: vi.fn(), onPickBest: vi.fn(), onChangeView: vi.fn() }
  render(
    <BookingCalendar
      view={{ year: 2026, month: 11 }}
      today="2026-12-08"
      selectedDate="2026-12-09"
      planned={{ startsAt: '2026-12-09T08:00:00.000Z', endsAt: '2026-12-09T11:00:00.000Z', hasConflict: false, isBest: false }}
      best={best}
      occupied={[{ startsAt: '2026-12-11T14:00:00Z', endsAt: '2026-12-11T16:00:00Z' }]}
      cleanByDate={{ '2026-12-08': 49.9, '2026-12-09': 63.5 }}
      {...handlers}
      {...props}
    />,
  )
  return handlers
}

const cellOf = (name: string) => screen.getByRole('button', { name }).parentElement!

describe('BookingCalendar', () => {
  it('shows the month starting on the right weekday, with past days disabled', () => {
    renderCalendar()

    expect(screen.getByRole('heading', { name: 'December 2026' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tuesday 1 Dec' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Tuesday 8 Dec' })).toBeEnabled()
    expect(within(cellOf('Tuesday 8 Dec')).getByText('Today')).toBeInTheDocument()
    expect(within(cellOf('Tuesday 8 Dec')).getByText('50%')).toBeInTheDocument()
  })

  it('marks your charge, the best window and the booked times on their days', () => {
    renderCalendar()

    expect(screen.getByRole('button', { name: 'Wednesday 9 Dec', pressed: true })).toBeInTheDocument()
    expect(within(cellOf('Wednesday 9 Dec')).getByText('8 am – 11 am')).toHaveClass('chip-mine')
    expect(within(cellOf('Thursday 10 Dec')).getByRole('button', { name: 'Best 2 am – 5 am' })).toBeInTheDocument()
    expect(within(cellOf('Friday 11 Dec')).getByText('Booked 2 pm – 4 pm')).toBeInTheDocument()
  })

  it('shows a charge that overlaps a booking in red', () => {
    renderCalendar({ planned: { startsAt: '2026-12-09T08:00:00.000Z', endsAt: '2026-12-09T11:00:00.000Z', hasConflict: true, isBest: false } })

    expect(within(cellOf('Wednesday 9 Dec')).getByText('Overlaps 8 am – 11 am')).toHaveClass('chip-conflict')
  })

  it('picks a day, the best window and another month', async () => {
    const { onPickDate, onPickBest, onChangeView } = renderCalendar()

    await userEvent.click(screen.getByRole('button', { name: 'Saturday 12 Dec' }))
    expect(onPickDate).toHaveBeenCalledWith('2026-12-12')

    await userEvent.click(screen.getByRole('button', { name: 'Best 2 am – 5 am' }))
    expect(onPickBest).toHaveBeenCalledOnce()

    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }))
    expect(onChangeView).toHaveBeenCalledWith({ year: 2027, month: 0 })
  })

  it('picks a date from the lists, never before today', async () => {
    const { onPickDate } = renderCalendar({ selectedDate: '2026-12-20' })

    await userEvent.click(screen.getByRole('button', { name: 'Year' }))
    await userEvent.click(screen.getByRole('option', { name: '2027' }))
    expect(onPickDate).toHaveBeenLastCalledWith('2027-12-20')

    await userEvent.click(screen.getByRole('button', { name: 'Day' }))
    expect(screen.getByRole('option', { name: '7' })).toBeDisabled()
    await userEvent.click(screen.getByRole('option', { name: '31' }))
    expect(onPickDate).toHaveBeenLastCalledWith('2026-12-31')
  })
})
