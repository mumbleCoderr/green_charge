import { useEffect, useId, useRef, type ReactNode } from 'react'

type ConfirmDialogProps = {
  title: string
  children: ReactNode
  confirmLabel: string
  cancelLabel: string
  isBusy?: boolean
  onConfirm: () => void
  onClose: () => void
}

// A centred question over a blurred page; Escape, a click outside or the safe button closes it.
function ConfirmDialog({ title, children, confirmLabel, cancelLabel, isBusy = false, onConfirm, onClose }: ConfirmDialogProps) {
  const titleId = useId()
  const safeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    // Focus starts on the safe choice, so Enter never cancels by accident.
    const previousFocus = document.activeElement as HTMLElement | null
    safeButtonRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      previousFocus?.focus?.()
    }
  }, [onClose])

  return (
    <div
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="fixed inset-0 z-50 grid animate-fade-in place-items-center bg-[rgb(2_12_7/0.6)] p-4 backdrop-blur-[6px]"
    >
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="w-[min(480px,100%)] rounded-[28px] border border-[var(--line-strong)] bg-[#0a2116] p-10">
        <h3 id={titleId} className="display text-[28px] leading-[1.05]">
          {title}
        </h3>
        <div className="mt-5 text-[17px] leading-[1.6] text-[var(--text-2)]">{children}</div>
        <div className="mt-9 flex flex-wrap justify-end gap-3">
          <button ref={safeButtonRef} type="button" onClick={onClose} className="btn btn-ghost">
            {cancelLabel}
          </button>
          <button type="button" disabled={isBusy} onClick={onConfirm} className="btn bg-danger text-deep hover:enabled:bg-[#ffa496]">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
