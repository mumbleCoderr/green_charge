import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { chargers } from '../test/chargerData'
import ChargerPick from './ChargerPick'

describe('ChargerPick', () => {
  it('asks for a charger and leads to the map without one', async () => {
    const onPickOnMap = vi.fn()
    render(<ChargerPick chargers={chargers} charger={null} onChange={vi.fn()} onPickOnMap={onPickOnMap} />)

    expect(screen.getByRole('heading', { name: 'No charger yet' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Choose a charger on the map' }))
    expect(onPickOnMap).toHaveBeenCalledOnce()
  })

  it('shows the picked charger and switches to another one from the list', async () => {
    const onChange = vi.fn()
    render(<ChargerPick chargers={chargers} charger={chargers[0]} onChange={onChange} onPickOnMap={vi.fn()} />)

    expect(screen.getByText('1 London Road, London')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Charger' }))
    await userEvent.click(screen.getByRole('option', { name: /GC-MAN-01/ }))

    expect(onChange).toHaveBeenCalledWith(chargers[3])
  })
})
