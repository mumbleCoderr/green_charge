import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useActiveSection } from './useActiveSection'

type ObserverCallback = (entries: Partial<IntersectionObserverEntry>[]) => void

let triggerObserver: ObserverCallback = () => {}

class FakeIntersectionObserver {
  constructor(callback: ObserverCallback) {
    triggerObserver = callback
  }
  observe() {}
  disconnect() {}
}

function Sections({ onChange }: { onChange: (section: string) => void }) {
  useActiveSection(onChange)
  return (
    <>
      <section data-section="home" />
      <section data-section="mix" />
    </>
  )
}

describe('useActiveSection', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reports the section that reaches the middle of the screen', () => {
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver)
    const onChange = vi.fn()
    const { container } = render(<Sections onChange={onChange} />)
    const [home, mix] = container.querySelectorAll('section')

    triggerObserver([
      { target: home, isIntersecting: false },
      { target: mix, isIntersecting: true },
    ])

    expect(onChange).toHaveBeenCalledOnce()
    expect(onChange).toHaveBeenCalledWith('mix')
  })
})
