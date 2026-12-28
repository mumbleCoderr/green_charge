import { useEffect, useId, useRef, useState } from 'react'

export type DropdownOption = {
  value: string
  label: string
  // Short grey note on the right, e.g. "Booked" or a station code.
  hint?: string
  disabled?: boolean
  // Options with the same group are listed under one heading.
  group?: string
}

type DropdownProps = {
  label: string
  value: string | null
  options: DropdownOption[]
  onChange: (value: string) => void
  placeholder?: string
  size?: 'md' | 'lg'
  className?: string
}

// A pill button that opens a dark list of options; it opens upwards when there is no room below.
function Dropdown({ label, value, options, onChange, placeholder = 'Choose', size = 'md', className = '' }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [opensUp, setOpensUp] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const current = options.find((option) => option.value === value)

  useEffect(() => {
    if (!isOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    // The picked option starts in the middle of a long list.
    const selected = menuRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')
    if (selected && menuRef.current) {
      menuRef.current.scrollTop = selected.offsetTop - menuRef.current.clientHeight / 2 + selected.offsetHeight / 2
    }
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen])

  function toggle() {
    if (!isOpen && buttonRef.current) {
      const box = buttonRef.current.getBoundingClientRect()
      setOpensUp(window.innerHeight - box.bottom < 340 && box.top > 340)
    }
    setIsOpen(!isOpen)
  }

  function pick(option: DropdownOption) {
    setIsOpen(false)
    buttonRef.current?.focus()
    if (option.value !== value) onChange(option.value)
  }

  return (
    <div ref={rootRef} className={`dd ${size === 'lg' ? 'dd-lg' : ''} ${isOpen ? 'open' : ''} ${opensUp ? 'up' : ''} ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={toggle}
        className="dd-btn"
      >
        <span className="dd-label">{current?.label ?? placeholder}</span>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="m3 5 4 4 4-4" />
        </svg>
      </button>

      {isOpen && (
        <div ref={menuRef} id={menuId} role="listbox" aria-label={label} className="dd-menu">
          {options.map((option, index) => (
            <div key={option.value}>
              {option.group && option.group !== options[index - 1]?.group && <div className="dd-group">{option.group}</div>}
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                disabled={option.disabled}
                onClick={() => pick(option)}
                className="dd-opt"
              >
                <span>{option.label}</span>
                {/* The space keeps screen readers from reading "8 pmBooked" as one word. */}
                {option.hint && <> <small>{option.hint}</small></>}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dropdown
