import { useEffect } from 'react'

const TOAST_DURATION = 2600

type ToastProps = {
  message: string | null
  onHide: () => void
}

// A short white confirmation at the bottom of the screen that hides by itself.
function Toast({ message, onHide }: ToastProps) {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onHide, TOAST_DURATION)
    return () => clearTimeout(timer)
  }, [message, onHide])

  if (!message) return null
  return (
    <div role="status" className="toast">
      <i className="grid size-[26px] place-items-center rounded-full bg-signal" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="m3 8.5 3 3 7-7" />
        </svg>
      </i>
      {message}
    </div>
  )
}

export default Toast
