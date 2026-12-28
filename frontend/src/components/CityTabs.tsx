import { useLayoutEffect, useRef } from 'react'

type CityTabsProps = {
  tabs: { city: string; count: number }[]
  value: string
  onChange: (city: string) => void
}

// City filters with the number of stations; a lime line slides under the picked one.
function CityTabs({ tabs, value, onChange }: CityTabsProps) {
  const inkRef = useRef<HTMLSpanElement>(null)
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  useLayoutEffect(() => {
    function moveInk() {
      const ink = inkRef.current
      const tab = tabRefs.current[value]
      if (!ink || !tab) return
      ink.style.width = `${tab.offsetWidth}px`
      ink.style.transform = `translateX(${tab.offsetLeft}px)`
    }
    moveInk()
    document.fonts?.ready.then(moveInk)
    window.addEventListener('resize', moveInk)
    return () => window.removeEventListener('resize', moveInk)
  }, [value, tabs])

  return (
    <div role="tablist" aria-label="City" className="relative mt-4 flex gap-1 overflow-x-auto [scrollbar-width:none]">
      {tabs.map(({ city, count }) => {
        const isActive = city === value
        return (
          <button
            key={city}
            type="button"
            role="tab"
            aria-selected={isActive}
            ref={(el) => {
              tabRefs.current[city] = el
            }}
            onClick={() => onChange(city)}
            className={`h-11 flex-none cursor-pointer px-3.5 font-semibold transition-colors duration-200 hover:text-white ${isActive ? 'text-white' : 'text-[var(--text-3)]'}`}
          >
            {city}
            <span className={`ml-1.5 text-[13px] tabular-nums ${isActive ? 'text-signal' : 'text-[var(--text-3)]'}`}>{count}</span>
          </button>
        )
      })}
      <span
        ref={inkRef}
        aria-hidden="true"
        className="absolute bottom-0 left-0 h-0.5 rounded-full bg-signal transition-[transform,width] duration-350 ease-out-strong"
      />
    </div>
  )
}

export default CityTabs
