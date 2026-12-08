import { describe, expect, it } from 'vitest'
import { fuelDetails } from './fuels'

describe('fuelDetails', () => {
  it('returns the label and colour of a known fuel', () => {
    expect(fuelDetails('wind')).toEqual({ label: 'Wind', color: '#3f7a55' })
  })

  it('falls back to the raw name and a neutral colour for an unknown fuel', () => {
    expect(fuelDetails('tidal')).toEqual({ label: 'tidal', color: '#d6cec0' })
  })
})
