import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { threeDays } from '../test/generationMixData'
import Hero from './Hero'

function renderHero(days = threeDays) {
  render(
    <MemoryRouter>
      <Hero days={days} />
    </MemoryRouter>,
  )
}

describe('Hero', () => {
  it('shows today and the cleanest day with their clean energy share', () => {
    renderHero()

    expect(screen.getByText('Clean energy today').nextSibling).toHaveTextContent('49.9%')
    expect(screen.getByText('Cleanest day, Thursday').nextSibling).toHaveTextContent('72.6%')
  })

  it('hides the numbers until the forecast has loaded', () => {
    renderHero([])

    expect(screen.queryByText('Clean energy today')).not.toBeInTheDocument()
  })

  it('links to the charging window and the energy mix', () => {
    renderHero()

    expect(screen.getByRole('link', { name: 'Find my charging window' })).toHaveAttribute('href', '/#window')
    expect(screen.getByRole('link', { name: 'See the energy mix' })).toHaveAttribute('href', '/#mix')
  })
})
