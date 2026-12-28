import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { lateEveningWindows } from '../test/chargingWindowData'
import ChargingWindowChart from './ChargingWindowChart'

describe('ChargingWindowChart', () => {
  it('draws one bar per start time, as high as its clean energy share', () => {
    render(<ChargingWindowChart windows={lateEveningWindows} isVisible />)

    const bars = screen.getAllByTestId('window-bar')
    expect(bars).toHaveLength(8)
    expect(bars[3]).toHaveStyle({ height: '80%' })
  })

  it('highlights the start times inside the best window', () => {
    render(<ChargingWindowChart windows={lateEveningWindows} isVisible />)

    const highlighted = screen.getAllByTestId('window-bar').map((bar) => bar.classList.contains('in-best'))
    expect(highlighted).toEqual([false, false, false, true, true, false, false, false])
  })

  it('marks where a new day starts and labels midnight on the time axis', () => {
    render(<ChargingWindowChart windows={lateEveningWindows} isVisible />)

    expect(screen.getByText('Wednesday')).toBeInTheDocument()
    expect(screen.getByText('12 am')).toBeInTheDocument()
  })

  it('shows the share and time of a bar while hovering it', async () => {
    render(<ChargingWindowChart windows={lateEveningWindows} isVisible />)

    await userEvent.hover(screen.getAllByTestId('window-bar')[3])

    expect(screen.getByRole('tooltip')).toHaveTextContent('80.0% clean')
    expect(screen.getByRole('tooltip')).toHaveTextContent('Tue 11:30 pm – 12:30 am')

    await userEvent.unhover(screen.getAllByTestId('window-bar')[3])

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument()
  })
})
