import { describe, expect, it } from 'vitest'
import { chargers } from '../test/chargerData'
import { ALL_CITIES, chargersIn, citiesOf, groupByCity } from './chargers'

describe('citiesOf', () => {
  it('lists every city once, in the order of the stations', () => {
    expect(citiesOf(chargers)).toEqual(['London', 'Liverpool', 'Manchester'])
  })
})

describe('chargersIn', () => {
  it('keeps only the stations of the picked city', () => {
    expect(chargersIn(chargers, 'London').map((charger) => charger.code)).toEqual(['GC-LON-01', 'GC-LON-02'])
  })

  it('keeps every station for all cities', () => {
    expect(chargersIn(chargers, ALL_CITIES)).toHaveLength(4)
  })
})

describe('groupByCity', () => {
  it('groups the stations by city', () => {
    expect(groupByCity(chargers).map((group) => [group.city, group.chargers.length])).toEqual([
      ['London', 2],
      ['Liverpool', 1],
      ['Manchester', 1],
    ])
  })
})
