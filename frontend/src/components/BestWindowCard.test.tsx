import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { lateEveningWindows } from '../test/chargingWindowData'
import BestWindowCard from './BestWindowCard'

function renderCard(windows = lateEveningWindows) {
  return render(
    <MemoryRouter>
      <BestWindowCard windows={windows} />
    </MemoryRouter>,
  )
}

describe('BestWindowCard', () => {
  it('shows when the best window starts and ends and how clean it is', () => {
    renderCard()

    expect(screen.getByText('11:30 pm – 12:30 am')).toBeInTheDocument()
    expect(screen.getByText('Tuesday 8 Dec')).toBeInTheDocument()
    expect(screen.getByText('Clean energy').nextElementSibling).toHaveTextContent('80.0%')
  })

  it('compares it with charging now and with the forecast average', () => {
    renderCard()

    expect(screen.getByText('If you charge now').nextElementSibling).toHaveTextContent('40.0%')
    expect(screen.getByText('Forecast average').nextElementSibling).toHaveTextContent('55.3%')
  })

  it('links to the chargers section', () => {
    renderCard()

    expect(screen.getByRole('link', { name: 'Book a charger' })).toHaveAttribute('href', '/#chargers')
  })

  it('renders nothing without windows', () => {
    const { container } = renderCard([])

    expect(container).toBeEmptyDOMElement()
  })
})
