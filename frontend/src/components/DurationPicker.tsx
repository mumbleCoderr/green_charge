import { useLayoutEffect, useRef } from 'react'

const CHARGING_HOURS = [1, 2, 3, 4, 5, 6]

type DurationPickerProps = {
  value: number
  onChange: (hours: number) => void
}

// A row of 1-6 hour buttons with a lime thumb that slides under the picked one.
function DurationPicker({ value, onChange }: DurationPickerProps) {
  const thumbRef = useRef<HTMLSpanElement>(null)
  const buttonRefs = useRef<Record<number, HTMLButtonElement | null>>({})

  useLayoutEffect(() => {
    function moveThumb() {
      const thumb = thumbRef.current
      const button = buttonRefs.current[value]
      if (!thumb || !button) return
      thumb.style.width = `${button.offsetWidth}px`
      thumb.style.transform = `translateX(${button.offsetLeft}px)`
    }
    moveThumb()
    document.fonts?.ready.then(moveThumb)
    window.addEventListener('resize', moveThumb)
    return () => window.removeEventListener('resize', moveThumb)
  }, [value])

  return (
    <div role="radiogroup" aria-label="Charging time" className="segmented wide">
      <span ref={thumbRef} className="thumb" aria-hidden="true" />
      {CHARGING_HOURS.map((hours) => (
        <button
          key={hours}
          type="button"
          role="radio"
          aria-checked={hours === value}
          ref={(el) => {
            buttonRefs.current[hours] = el
          }}
          onClick={() => onChange(hours)}
          className={hours === value ? 'active' : ''}
        >
          {hours} {hours === 1 ? 'hour' : 'hours'}
        </button>
      ))}
    </div>
  )
}

export default DurationPicker
