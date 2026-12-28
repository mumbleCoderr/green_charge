import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { chargers } from '../test/chargerData'
import ChargersMap from './ChargersMap'

function renderMap(props: Partial<Parameters<typeof ChargersMap>[0]> = {}) {
  const handlers = { onSelect: vi.fn(), onHover: vi.fn(), onBook: vi.fn() }
  render(
    <div style={{ width: 800, height: 600 }}>
      <ChargersMap chargers={chargers} visibleChargers={chargers} selectedId={null} hoveredId={null} flyTarget={null} {...handlers} {...props} />
    </div>,
  )
  return handlers
}

describe('ChargersMap', () => {
  it('puts a pin on the map for every station', () => {
    renderMap()

    expect(screen.getAllByRole('button', { name: /^GC-/ }).map((pin) => pin.getAttribute('title'))).toEqual([
      'GC-LON-01',
      'GC-LON-02',
      'GC-LIV-01',
      'GC-MAN-01',
    ])
  })

  it('marks the picked and the hovered pins', () => {
    renderMap({ selectedId: 'id-GC-LON-02', hoveredId: 'id-GC-LIV-01' })

    const pinOf = (code: string) => screen.getByTitle(code).querySelector('.pin')
    expect(pinOf('GC-LON-02')).toHaveClass('selected')
    expect(pinOf('GC-LIV-01')).toHaveClass('focus')
    expect(pinOf('GC-LON-01')).not.toHaveClass('selected')
  })

  it('picks the station of a clicked pin', async () => {
    const { onSelect } = renderMap()

    await userEvent.click(screen.getByTitle('GC-MAN-01'))

    expect(onSelect).toHaveBeenCalledWith(chargers[3])
  })
})
