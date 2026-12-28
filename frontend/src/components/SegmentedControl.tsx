import { useLayoutEffect, useRef } from 'react'

type SegmentedControlProps<T extends string | number> = {
  label: string
  // shortLabel replaces the label on phones, where the full one does not fit.
  options: { value: T; label: string; shortLabel?: string }[]
  value: T
  onChange: (value: T) => void
  // Stretches the buttons over the whole width, like the charging time picker.
  isWide?: boolean
}

// A row of buttons with a lime thumb that slides under the picked one.
function SegmentedControl<T extends string | number>({ label, options, value, onChange, isWide = false }: SegmentedControlProps<T>) {
  const thumbRef = useRef<HTMLSpanElement>(null)
  const buttonRefs = useRef(new Map<T, HTMLButtonElement | null>())

  useLayoutEffect(() => {
    function moveThumb() {
      const thumb = thumbRef.current
      const button = buttonRefs.current.get(value)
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
    <div role="radiogroup" aria-label={label} className={`segmented ${isWide ? 'wide' : ''}`}>
      <span ref={thumbRef} className="thumb" aria-hidden="true" />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          ref={(el) => {
            buttonRefs.current.set(option.value, el)
          }}
          onClick={() => onChange(option.value)}
          aria-label={option.shortLabel ? option.label : undefined}
          className={option.value === value ? 'active' : ''}
        >
          {option.shortLabel ? (
            <>
              <span className="sm:hidden">{option.shortLabel}</span>
              <span className="hidden sm:inline">{option.label}</span>
            </>
          ) : (
            option.label
          )}
        </button>
      ))}
    </div>
  )
}

export default SegmentedControl
