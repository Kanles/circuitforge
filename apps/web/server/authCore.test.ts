import { describe, expect, it } from 'vitest'
import { handleAuthApiRequest, signSessionToken, verifySessionToken } from './authCore'

describe('authCore', () => {
  it('rechaza GET /api/auth/session sin cookie con 401', () => {
    const res = handleAuthApiRequest('GET', '/api/auth/session', '', undefined)
    expect(res.status).toBe(401)
    expect(JSON.parse(res.body)).toMatchObject({ authenticated: false, error: 'unauthenticated' })
  })

  it('registra un usuario, emite cookie HttpOnly y verifica sesión en servidor', () => {
    const reg = handleAuthApiRequest(
      'POST',
      '/api/auth/register',
      JSON.stringify({ name: 'Ana', email: 'ana@escuela.edu', password: 'secret123' }),
      undefined,
    )
    expect(reg.status).toBe(200)
    const setCookie = reg.headers['Set-Cookie'] ?? ''
    expect(setCookie).toContain('cf_session=')
    expect(setCookie).toContain('HttpOnly')

    const session = handleAuthApiRequest('GET', '/api/auth/session', '', setCookie.split(';')[0])
    expect(session.status).toBe(200)
    expect(JSON.parse(session.body)).toMatchObject({
      authenticated: true,
      user: { name: 'Ana', email: 'ana@escuela.edu' },
    })
  })

  it('detecta sesiones expiradas y devuelve error expired', () => {
    const expiredToken = signSessionToken({ id: 'u1', name: 'Ana', email: 'a@b.com' }, -1000)
    const check = verifySessionToken(expiredToken)
    expect(check).toEqual({ ok: false, expired: true })

    const res = handleAuthApiRequest(
      'GET',
      '/api/auth/session',
      '',
      `cf_session=${encodeURIComponent(expiredToken)}`,
    )
    expect(res.status).toBe(401)
    expect(JSON.parse(res.body)).toMatchObject({ authenticated: false, error: 'expired' })
  })
})
