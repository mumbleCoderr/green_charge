import { act, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Toast from './Toast'

describe('Toast', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows the message and hides it after a moment', () => {
    vi.useFakeTimers()
    const onHide = vi.fn()
    render(<Toast message="Reservation confirmed" onHide={onHide} />)

    expect(screen.getByRole('status')).toHaveTextContent('Reservation confirmed')
    act(() => vi.advanceTimersByTime(2600))
    expect(onHide).toHaveBeenCalledOnce()
  })

  it('renders nothing without a message', () => {
    render(<Toast message={null} onHide={vi.fn()} />)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
