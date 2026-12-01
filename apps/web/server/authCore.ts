import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface AuthResponse {
  status: number
  headers: Record<string, string>
  body: string
}

interface StoredUser extends AuthUser {
  passwordHash: string
}

interface SessionPayload {
  sub: string
  name: string
  email: string
  exp: number
}

const COOKIE_NAME = 'cf_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 12 // 12 horas
const SECRET =
  process.env.AUTH_SECRET || process.env.SESSION_SECRET || 'circuitforge-dev-local-secret-key'

const usersByEmail = new Map<string, StoredUser>()

function hashPassword(password: string, salt?: string): string {
  const usedSalt = salt ?? randomBytes(16).toString('hex')
  const derived = scryptSync(password, usedSalt, 32).toString('hex')
  return `${usedSalt}:${derived}`
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHex] = stored.split(':')
  if (!salt || !expectedHex) return false
  const derived = scryptSync(password, salt, 32)
  const expected = Buffer.from(expectedHex, 'hex')
  return derived.length === expected.length && timingSafeEqual(derived, expected)
}

// Cuenta demo para pruebas rápidas en entorno local
usersByEmail.set('estudiante@circuitforge.dev', {
  id: 'usr-demo',
  name: 'Estudiante Demo',
  email: 'estudiante@circuitforge.dev',
  passwordHash: hashPassword('circuit123', 'demo-salt-01'),
})

export function signSessionToken(user: AuthUser, ttlMs = SESSION_TTL_MS): string {
  const payload: SessionPayload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    exp: Date.now() + ttlMs,
  }
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = createHmac('sha256', SECRET).update(encoded).digest('base64url')
  return `${encoded}.${sig}`
}

export function verifySessionToken(
  token: string,
): { ok: true; user: AuthUser } | { ok: false; expired: boolean } {
  const parts = token.split('.')
  if (parts.length !== 2) return { ok: false, expired: false }
  const [encoded, sig] = parts
  if (!encoded || !sig) return { ok: false, expired: false }

  const expectedSig = createHmac('sha256', SECRET).update(encoded).digest('base64url')
  const sigBuf = Buffer.from(sig)
  const expBuf = Buffer.from(expectedSig)
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return { ok: false, expired: false }
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload
    if (!parsed.sub || !parsed.email || typeof parsed.exp !== 'number') {
      return { ok: false, expired: false }
    }
    if (Date.now() > parsed.exp) {
      return { ok: false, expired: true }
    }
    return { ok: true, user: { id: parsed.sub, name: parsed.name, email: parsed.email } }
  } catch {
    return { ok: false, expired: false }
  }
}

export function extractCookieToken(cookieHeader: string | undefined): string | null {
  if (!cookieHeader) return null
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const key = part.slice(0, idx).trim()
    if (key === COOKIE_NAME) {
      return decodeURIComponent(part.slice(idx + 1).trim())
    }
  }
  return null
}

function jsonResponse(
  status: number,
  data: unknown,
  extraHeaders: Record<string, string> = {},
): AuthResponse {
  return {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
    body: JSON.stringify(data),
  }
}

function sessionCookieHeader(token: string, maxAgeSeconds: number): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : ''
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure}`
}

function parseBody(raw: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(raw || '{}')
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function handleAuthApiRequest(
  method: string,
  pathname: string,
  rawBody: string,
  cookieHeader: string | undefined,
): AuthResponse {
  const action = pathname.replace(/^\/api\/auth\/?/, '').split('?')[0] ?? ''

  if (method === 'GET' && action === 'session') {
    const token = extractCookieToken(cookieHeader)
    if (!token) {
      return jsonResponse(401, {
        authenticated: false,
        error: 'unauthenticated',
        message: 'Inicia sesión para entrar al laboratorio completo.',
      })
    }
    const verified = verifySessionToken(token)
    if (!verified.ok) {
      return jsonResponse(
        401,
        {
          authenticated: false,
          error: verified.expired ? 'expired' : 'invalid',
          message: verified.expired
            ? 'Tu sesión ha expirado. Inicia sesión de nuevo para continuar.'
            : 'Sesión no válida. Inicia sesión para continuar.',
        },
        { 'Set-Cookie': sessionCookieHeader('', 0) },
      )
    }
    return jsonResponse(200, { authenticated: true, user: verified.user })
  }

  if (method === 'POST' && action === 'register') {
    const body = parseBody(rawBody)
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (name.length < 2) {
      return jsonResponse(400, {
        error: 'validation',
        message: 'Escribe tu nombre (mínimo 2 caracteres).',
      })
    }
    if (!EMAIL_RE.test(email)) {
      return jsonResponse(400, {
        error: 'validation',
        message: 'Escribe un correo electrónico válido (ejemplo: nombre@correo.com).',
      })
    }
    if (password.length < 6) {
      return jsonResponse(400, {
        error: 'validation',
        message: 'La contraseña debe tener al menos 6 caracteres.',
      })
    }
    if (usersByEmail.has(email)) {
      return jsonResponse(409, {
        error: 'exists',
        message: 'Ya existe una cuenta con ese correo. Prueba iniciar sesión.',
      })
    }

    const user: StoredUser = {
      id: `usr-${randomBytes(6).toString('hex')}`,
      name,
      email,
      passwordHash: hashPassword(password),
    }
    usersByEmail.set(email, user)
    const token = signSessionToken(user)
    return jsonResponse(
      200,
      { authenticated: true, user: { id: user.id, name: user.name, email: user.email } },
      { 'Set-Cookie': sessionCookieHeader(token, Math.floor(SESSION_TTL_MS / 1000)) },
    )
  }

  if (method === 'POST' && action === 'login') {
    const body = parseBody(rawBody)
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!EMAIL_RE.test(email) || !password) {
      return jsonResponse(400, {
        error: 'validation',
        message: 'Escribe tu correo y contraseña para continuar.',
      })
    }
    const user = usersByEmail.get(email)
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return jsonResponse(401, {
        error: 'credentials',
        message: 'El correo o la contraseña no coinciden. Revisa los datos e intenta de nuevo.',
      })
    }
    const token = signSessionToken(user)
    return jsonResponse(
      200,
      { authenticated: true, user: { id: user.id, name: user.name, email: user.email } },
      { 'Set-Cookie': sessionCookieHeader(token, Math.floor(SESSION_TTL_MS / 1000)) },
    )
  }

  if (method === 'POST' && action === 'logout') {
    return jsonResponse(
      200,
      { authenticated: false },
      { 'Set-Cookie': sessionCookieHeader('', 0) },
    )
  }

  return jsonResponse(404, { error: 'not_found', message: 'Ruta de autenticación no encontrada.' })
}
