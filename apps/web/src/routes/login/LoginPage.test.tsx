import { describe, expect, it } from 'vitest'
import { validateAuthFields } from './LoginPage'

describe('LoginPage validateAuthFields', () => {
  it('valida campos humanos en español para login y registro', () => {
    expect(validateAuthFields('register', 'A', 'a@b.com', '123456')).toContain('mínimo 2')
    expect(validateAuthFields('login', '', 'invalido', '123456')).toContain('correo electrónico')
    expect(validateAuthFields('login', '', 'a@b.com', '123')).toContain('6 caracteres')
    expect(validateAuthFields('login', '', 'a@b.com', '123456')).toBeNull()
    expect(validateAuthFields('register', 'Sofía', 'a@b.com', '123456')).toBeNull()
  })
})
