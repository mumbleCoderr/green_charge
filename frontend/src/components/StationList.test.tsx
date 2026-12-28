import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { chargers } from '../test/chargerData'
import StationList from './StationList'

function renderList(selectedId: string | null = null) {
  const handlers = { onSelect: vi.fn(), onHover: vi.fn(), onBook: vi.fn() }
  render(<StationList chargers={chargers} selectedId={selectedId} slideFrom={null} {...handlers} />)
  return handlers
}

describe('StationList', () => {
  it('groups the stations by city with their number', () => {
    renderList()

    expect(screen.getAllByRole('heading', { level: 4 }).map((heading) => heading.textContent)).toEqual([
      'London2 stations',
      'Liverpool1 stations',
      'Manchester1 stations',
    ])
    expect(within(screen.getAllByRole('list')[0]).getAllByRole('listitem')).toHaveLength(2)
  })

  it('marks the picked station', () => {
    renderList('id-GC-LIV-01')

    expect(screen.getByRole('button', { pressed: true })).toHaveTextContent('GC-LIV-01')
  })

  it('picks a station, reports hovering it and books it', async () => {
    const { onSelect, onHover, onBook } = renderList()

    await userEvent.click(screen.getByRole('button', { name: /GC-LON-02/, pressed: false }))
    expect(onSelect).toHaveBeenCalledWith(chargers[1])
    expect(onHover).toHaveBeenCalledWith('id-GC-LON-02')

    await userEvent.click(screen.getByRole('button', { name: 'Book GC-MAN-01' }))
    expect(onBook).toHaveBeenCalledWith(chargers[3])
  })
})
