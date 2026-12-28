import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { getGenerationMix } from '../api/generationMix'
import { threeDays } from '../test/generationMixData'
import HomePage from './HomePage'

vi.mock('../api/generationMix', () => ({ getGenerationMix: vi.fn() }))
const mockedGetGenerationMix = vi.mocked(getGenerationMix)

describe('HomePage', () => {
  it('loads the forecast once and shows it in the hero and the energy mix', async () => {
    mockedGetGenerationMix.mockResolvedValue({ dailyGenerationMixes: threeDays })

    render(
      <MemoryRouter>
        <HomePage onSectionChange={vi.fn()} />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Cleanest day, Thursday')).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)
    expect(mockedGetGenerationMix).toHaveBeenCalledOnce()
  })
})
