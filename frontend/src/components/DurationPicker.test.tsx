import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import DurationPicker from './DurationPicker'

describe('DurationPicker', () => {
  it('offers one to six hours and marks the picked one', () => {
    render(<DurationPicker value={3} onChange={vi.fn()} />)

    const options = screen.getAllByRole('radio')
    expect(options.map((option) => option.getAttribute('aria-label'))).toEqual(['1 hour', '2 hours', '3 hours', '4 hours', '5 hours', '6 hours'])
    expect(options[0]).toHaveTextContent('1 h')
    expect(screen.getByRole('radio', { checked: true })).toHaveAccessibleName('3 hours')
  })

  it('reports the clicked charging time', async () => {
    const onChange = vi.fn()
    render(<DurationPicker value={3} onChange={onChange} />)

    await userEvent.click(screen.getByRole('radio', { name: '5 hours' }))

    expect(onChange).toHaveBeenCalledWith(5)
  })
})
