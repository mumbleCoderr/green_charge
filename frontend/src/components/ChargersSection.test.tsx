import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { chargers } from '../test/chargerData'
import ChargersSection from './ChargersSection'

function renderSection(props: Partial<Parameters<typeof ChargersSection>[0]> = {}) {
  const handlers = { onSelect: vi.fn(), onBook: vi.fn() }
  render(<ChargersSection chargers={chargers} isLoading={false} error={null} selectedId={null} {...handlers} {...props} />)
  return handlers
}

const listedCodes = () => screen.getAllByRole('button', { pressed: false }).map((row) => row.querySelector('.station-code')?.textContent)

describe('ChargersSection', () => {
  it('says how many stations there are in how many cities', () => {
    renderSection()

    expect(screen.getByText(/4 GreenCharge stations across 3 UK cities/)).toBeInTheDocument()
  })

  it('lists only the stations of the picked city', async () => {
    renderSection()

    await userEvent.click(screen.getByRole('tab', { name: /London/ }))

    expect(listedCodes()).toEqual(['GC-LON-01', 'GC-LON-02'])
    expect(screen.getAllByTitle(/^GC-/)).toHaveLength(4)
  })

  it('switches the list to the city of a pin clicked on the map', async () => {
    const { onSelect } = renderSection()
    await userEvent.click(screen.getByRole('tab', { name: /London/ }))

    await userEvent.click(screen.getByTitle('GC-MAN-01'))

    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('Manchester')
    expect(onSelect).toHaveBeenCalledWith(chargers[3])
  })

  it('shows placeholders while loading and the error when stations are unavailable', () => {
    const { rerender } = render(<ChargersSection chargers={[]} isLoading error={null} selectedId={null} onSelect={vi.fn()} onBook={vi.fn()} />)
    expect(screen.getByText('Loading stations…')).toBeInTheDocument()

    rerender(<ChargersSection chargers={[]} isLoading={false} error="Cannot connect to the server" selectedId={null} onSelect={vi.fn()} onBook={vi.fn()} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Cannot connect to the server')
  })
})
