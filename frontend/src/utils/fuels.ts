type FuelDetails = {
  label: string
  color: string
}

const FUELS: Record<string, FuelDetails> = {
  wind: { label: 'Wind', color: '#3f7a55' },
  nuclear: { label: 'Nuclear', color: '#6b9e74' },
  solar: { label: 'Solar', color: '#d4b04a' },
  biomass: { label: 'Biomass', color: '#93b98a' },
  hydro: { label: 'Hydro', color: '#5e9fa3' },
  gas: { label: 'Gas', color: '#9a8c7a' },
  coal: { label: 'Coal', color: '#4b4540' },
  imports: { label: 'Imports', color: '#b9ad9c' },
  other: { label: 'Other', color: '#d6cec0' },
}

export function fuelDetails(fuelName: string): FuelDetails {
  return FUELS[fuelName] ?? { label: fuelName, color: '#d6cec0' }
}
