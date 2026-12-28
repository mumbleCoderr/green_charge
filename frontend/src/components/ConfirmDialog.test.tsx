import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ConfirmDialog from './ConfirmDialog'

function renderDialog() {
  const handlers = { onConfirm: vi.fn(), onClose: vi.fn() }
  render(
    <ConfirmDialog title="Cancel this reservation?" confirmLabel="Cancel reservation" cancelLabel="Keep it" {...handlers}>
      Your slot will be released.
    </ConfirmDialog>,
  )
  return handlers
}

describe('ConfirmDialog', () => {
  it('asks the question with the safe choice focused', () => {
    renderDialog()

    expect(screen.getByRole('dialog', { name: 'Cancel this reservation?' })).toHaveTextContent('Your slot will be released.')
    expect(screen.getByRole('button', { name: 'Keep it' })).toHaveFocus()
  })

  it('confirms', async () => {
    const { onConfirm } = renderDialog()

    await userEvent.click(screen.getByRole('button', { name: 'Cancel reservation' }))

    expect(onConfirm).toHaveBeenCalledOnce()
  })

  it('closes with the safe button, Escape and a click outside', async () => {
    const { onClose } = renderDialog()

    await userEvent.click(screen.getByRole('button', { name: 'Keep it' }))
    await userEvent.keyboard('{Escape}')
    await userEvent.click(screen.getByRole('dialog').parentElement!)

    expect(onClose).toHaveBeenCalledTimes(3)
  })
})
