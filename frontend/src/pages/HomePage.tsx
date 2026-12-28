import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import BookingSection from '../components/BookingSection'
import ChargersSection from '../components/ChargersSection'
import ChargingWindowSection from '../components/ChargingWindowSection'
import EnergyMixSection from '../components/EnergyMixSection'
import Hero from '../components/Hero'
import { useActiveSection } from '../hooks/useActiveSection'
import { useChargers } from '../hooks/useChargers'
import { useGenerationMix } from '../hooks/useGenerationMix'
import type { Charger } from '../types/charger'
import { scrollToSection } from '../utils/scroll'

type HomePageProps = {
  onSectionChange: (section: string) => void
}

// One long page: every feature is a full-screen section, reached by scrolling or by the navbar tabs.
function HomePage({ onSectionChange }: HomePageProps) {
  const { days, isLoading, error } = useGenerationMix()
  const chargers = useChargers()
  // The picked station is shared with the booking section further down.
  const [selectedChargerId, setSelectedChargerId] = useState<string | null>(null)
  const { hash } = useLocation()
  useActiveSection(onSectionChange)

  // Coming from another page with an address like /#mix scrolls straight to that section.
  useEffect(() => {
    if (hash) scrollToSection(hash.slice(1))
  }, [hash])

  function bookCharger(charger: Charger) {
    setSelectedChargerId(charger.chargerId)
    scrollToSection('book')
  }

  return (
    <>
      <Hero days={days} />
      <EnergyMixSection days={days} isLoading={isLoading} error={error} />
      <ChargingWindowSection />
      <ChargersSection
        chargers={chargers.chargers}
        isLoading={chargers.isLoading}
        error={chargers.error}
        selectedId={selectedChargerId}
        onSelect={(charger) => setSelectedChargerId(charger.chargerId)}
        onBook={bookCharger}
      />
      <BookingSection
        chargers={chargers.chargers}
        selectedChargerId={selectedChargerId}
        days={days}
        onSelectCharger={(charger) => setSelectedChargerId(charger.chargerId)}
      />
    </>
  )
}

export default HomePage
