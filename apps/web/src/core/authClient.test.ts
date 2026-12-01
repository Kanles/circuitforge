import { describe, expect, it } from 'vitest'
import { sanitizeNextPath } from './authClient'

describe('sanitizeNextPath', () => {
  it('permite rutas internas relativas válidas', () => {
    expect(sanitizeNextPath('/editor')).toBe('/editor')
    expect(sanitizeNextPath('/editor?tpl=led-resistor-5v')).toBe('/editor?tpl=led-resistor-5v')
    expect(sanitizeNextPath('/lab/nuevo')).toBe('/lab/nuevo')
  })

  it('bloquea open redirects y valores vacíos', () => {
    expect(sanitizeNextPath(null)).toBe('/editor')
    expect(sanitizeNextPath('')).toBe('/editor')
    expect(sanitizeNextPath('https://evil.com')).toBe('/editor')
    expect(sanitizeNextPath('//evil.com')).toBe('/editor')
  })
})
