import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import ChargingWindowSection from '../components/ChargingWindowSection'
import EnergyMixSection from '../components/EnergyMixSection'
import Hero from '../components/Hero'
import { useActiveSection } from '../hooks/useActiveSection'
import { useGenerationMix } from '../hooks/useGenerationMix'
import { scrollToSection } from '../utils/scroll'

type HomePageProps = {
  onSectionChange: (section: string) => void
}

// One long page: every feature is a full-screen section, reached by scrolling or by the navbar tabs.
function HomePage({ onSectionChange }: HomePageProps) {
  const { days, isLoading, error } = useGenerationMix()
  const { hash } = useLocation()
  useActiveSection(onSectionChange)

  // Coming from another page with an address like /#mix scrolls straight to that section.
  useEffect(() => {
    if (hash) scrollToSection(hash.slice(1))
  }, [hash])

  return (
    <>
      <Hero days={days} />
      <EnergyMixSection days={days} isLoading={isLoading} error={error} />
      <ChargingWindowSection />
    </>
  )
}

export default HomePage
