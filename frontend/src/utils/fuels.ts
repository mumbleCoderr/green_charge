type FuelDetails = {
  label: string
  color: string
  isClean: boolean
}

// Clean sources are the ones the backend counts as clean energy: biomass, nuclear, hydro, wind and solar.
const FUELS: Record<string, FuelDetails> = {
  wind: { label: 'Wind', color: '#1c9a57', isClean: true },
  nuclear: { label: 'Nuclear', color: '#8fd19e', isClean: true },
  biomass: { label: 'Biomass', color: '#5b8f3a', isClean: true },
  hydro: { label: 'Hydro', color: '#2bb3b1', isClean: true },
  solar: { label: 'Solar', color: '#f2b630', isClean: true },
  gas: { label: 'Gas', color: '#9aa39e', isClean: false },
  coal: { label: 'Coal', color: '#55605a', isClean: false },
  imports: { label: 'Imports', color: '#c7cdc9', isClean: false },
  other: { label: 'Other', color: '#6f7975', isClean: false },
}

export function fuelDetails(fuelName: string): FuelDetails {
  return FUELS[fuelName] ?? { label: fuelName, color: '#6f7975', isClean: false }
}
