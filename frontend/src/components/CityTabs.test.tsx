import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import CityTabs from './CityTabs'

const tabs = [
  { city: 'All', count: 4 },
  { city: 'London', count: 2 },
  { city: 'Liverpool', count: 2 },
]

describe('CityTabs', () => {
  it('shows every city with its number of stations and marks the picked one', () => {
    render(<CityTabs tabs={tabs} value="London" onChange={vi.fn()} />)

    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual(['All4', 'London2', 'Liverpool2'])
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent('London')
  })

  it('reports the clicked city', async () => {
    const onChange = vi.fn()
    render(<CityTabs tabs={tabs} value="All" onChange={onChange} />)

    await userEvent.click(screen.getByRole('tab', { name: /Liverpool/ }))

    expect(onChange).toHaveBeenCalledWith('Liverpool')
  })
})
