import { describe, expect, it } from 'vitest'
import { fuelDetails } from './fuels'

describe('fuelDetails', () => {
  it('returns the label, colour and clean flag of a known fuel', () => {
    expect(fuelDetails('wind')).toEqual({ label: 'Wind', color: '#1c9a57', isClean: true })
    expect(fuelDetails('gas')).toEqual({ label: 'Gas', color: '#9aa39e', isClean: false })
  })

  it('treats an unknown fuel as not clean and keeps its raw name', () => {
    expect(fuelDetails('tidal')).toEqual({ label: 'tidal', color: '#6f7975', isClean: false })
  })
})
