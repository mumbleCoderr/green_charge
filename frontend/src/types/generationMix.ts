export type DailyFuelGeneration = {
  fuelName: string
  percentage: number
}

export type DailyGenerationMix = {
  date: string
  dailyFuelGenerations: DailyFuelGeneration[]
  cleanEnergyPercentage: number | null
  isFullDay: boolean
  endsAt: string | null
}

export type GenerationMixResponse = {
  dailyGenerationMixes: DailyGenerationMix[]
}
