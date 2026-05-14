import { describe, expect, it } from 'vitest'
import { parsePhone, validatePhone } from './phone'

describe('phone', () => {
  it('parsePhone trims spaces', () => {
    expect(parsePhone('  11 99999 9999  ')).toBe('11999999999')
  })

  it('validatePhone rejects short', () => {
    expect(validatePhone('123').ok).toBe(false)
  })

  it('validatePhone accepts valid', () => {
    const r = validatePhone('11999999999')
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.value).toBe('11999999999')
  })
})
