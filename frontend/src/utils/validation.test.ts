import { describe, expect, it } from 'vitest'
import { EMAIL_PATTERN, validateLogin, validateRegister } from './validation'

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

describe('validateLogin', () => {
  it('accepts a valid form', () => {
    expect(validateLogin({ email: 'jan@test.com', password: 'secret' })).toEqual({})
  })

  it('reports every invalid field', () => {
    expect(validateLogin({ email: 'jan', password: '' })).toEqual({
      email: 'Enter a valid email address',
      password: 'Enter your password',
    })
  })
})

describe('validateRegister', () => {
  const valid = { firstName: 'Jan', lastName: 'Kowalski', email: 'jan@test.com', password: 'password123' }

  it('accepts a valid form', () => {
    expect(validateRegister(valid)).toEqual({})
  })

  it('reports blank names, a bad email and a short password', () => {
    expect(validateRegister({ firstName: '  ', lastName: '', email: 'jan@test', password: 'short' })).toEqual({
      firstName: 'Enter your first name',
      lastName: 'Enter your last name',
      email: 'Enter a valid email address',
      password: 'Use at least 8 characters',
    })
  })

  it('refuses a password longer than 72 characters', () => {
    expect(validateRegister({ ...valid, password: 'a'.repeat(73) }).password).toBe('Use at most 72 characters')
  })
})
