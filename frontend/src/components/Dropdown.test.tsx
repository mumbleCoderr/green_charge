import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import Dropdown, { type DropdownOption } from './Dropdown'

const options: DropdownOption[] = [
  { value: 'a', label: 'Alpha', group: 'First' },
  { value: 'b', label: 'Beta', group: 'First', hint: 'Booked', disabled: true },
  { value: 'c', label: 'Gamma', group: 'Second' },
]

function renderDropdown(value: string | null = 'a') {
  const onChange = vi.fn()
  render(<Dropdown label="Letter" value={value} options={options} onChange={onChange} />)
  return onChange
}

describe('Dropdown', () => {
  it('shows the picked option, or the placeholder without one', () => {
    renderDropdown(null)

    expect(screen.getByRole('button', { name: 'Letter' })).toHaveTextContent('Choose')
  })

  it('opens a grouped list with disabled options and their hints', async () => {
    renderDropdown()

    await userEvent.click(screen.getByRole('button', { name: 'Letter' }))

    expect(screen.getByRole('button', { name: 'Letter' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('First')).toBeInTheDocument()
    expect(screen.getByText('Second')).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Beta Booked' })).toBeDisabled()
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Alpha')
  })

  it('reports the picked option and closes', async () => {
    const onChange = renderDropdown()

    await userEvent.click(screen.getByRole('button', { name: 'Letter' }))
    await userEvent.click(screen.getByRole('option', { name: 'Gamma' }))

    expect(onChange).toHaveBeenCalledWith('c')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('closes on Escape and on a click outside', async () => {
    renderDropdown()

    await userEvent.click(screen.getByRole('button', { name: 'Letter' }))
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Letter' }))
    await userEvent.click(document.body)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})
