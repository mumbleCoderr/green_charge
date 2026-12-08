import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import BackgroundStage from './BackgroundStage'

describe('BackgroundStage', () => {
  it('shows only the photo of the current scene', () => {
    const { container, rerender } = render(<BackgroundStage scene="home" />)
    const activeScenes = () => [...container.querySelectorAll('.scene.active')].map((el) => el.getAttribute('data-scene'))

    expect(activeScenes()).toEqual(['home'])

    rerender(<BackgroundStage scene="mix" />)

    expect(activeScenes()).toEqual(['mix'])
  })
})
