import { describe, expect, it } from 'vitest'
import { EMAIL_PATTERN } from './validation'

describe('EMAIL_PATTERN', () => {
  it('accepts a normal email address', () => {
    expect(EMAIL_PATTERN.test('demo@greencharge.dev')).toBe(true)
  })

  it.each(['demo', 'demo@', 'demo@greencharge', 'de mo@greencharge.dev', '@greencharge.dev'])(
    'rejects "%s"',
    (email) => {
      expect(EMAIL_PATTERN.test(email)).toBe(false)
    },
  )
})
