import { useEffect } from 'react'

// Reports which [data-section] crosses the middle of the screen while the page scrolls.
export function useActiveSection(onChange: (section: string) => void) {
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const section = (entry.target as HTMLElement).dataset.section
        if (entry.isIntersecting && section) onChange(section)
      })
    }, { rootMargin: '-50% 0px -50% 0px' })
    document.querySelectorAll('[data-section]').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [onChange])
}
