import { create } from 'zustand'

export interface AuthUser {
  id: string
  name: string
  email: string
}

export interface SessionCheckResult {
  authenticated: boolean
  user: AuthUser | null
  expired: boolean
  message?: string
}

interface AuthState {
  checked: boolean
  authenticated: boolean
  user: AuthUser | null
  expiredNotice: string | null
  setSession: (result: SessionCheckResult) => void
  clearSession: (expiredNotice?: string | null) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  checked: false,
  authenticated: false,
  user: null,
  expiredNotice: null,
  setSession: (result) =>
    set({
      checked: true,
      authenticated: result.authenticated,
      user: result.user,
      expiredNotice: result.expired ? (result.message ?? 'Tu sesión ha expirado.') : null,
    }),
  clearSession: (expiredNotice = null) =>
    set({
      checked: true,
      authenticated: false,
      user: null,
      expiredNotice,
    }),
}))

export function sanitizeNextPath(raw: string | null | undefined, fallback = '/editor'): string {
  if (!raw) return fallback
  const trimmed = raw.trim()
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback
  return trimmed
}

export async function fetchAuthSession(): Promise<SessionCheckResult> {
  try {
    const res = await fetch('/api/auth/session', {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    })
    const data = (await res.json()) as {
      authenticated?: boolean
      user?: AuthUser
      error?: string
      message?: string
    }
    const result: SessionCheckResult = {
      authenticated: res.ok && data.authenticated === true && Boolean(data.user),
      user: res.ok && data.user ? data.user : null,
      expired: data.error === 'expired',
      ...(data.message ? { message: data.message } : {}),
    }
    useAuthStore.getState().setSession(result)
    return result
  } catch {
    const fallback: SessionCheckResult = {
      authenticated: false,
      user: null,
      expired: false,
      message: 'No pudimos verificar tu sesión en el servidor.',
    }
    useAuthStore.getState().setSession(fallback)
    return fallback
  }
}

export async function submitAuthRequest(
  endpoint: '/api/auth/login' | '/api/auth/register',
  payload: Record<string, string>,
): Promise<{ ok: true; user: AuthUser } | { ok: false; message: string }> {
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    })
    const data = (await res.json()) as {
      authenticated?: boolean
      user?: AuthUser
      message?: string
    }
    if (!res.ok || !data.authenticated || !data.user) {
      return {
        ok: false,
        message: data.message ?? 'No se pudo completar el acceso. Intenta de nuevo.',
      }
    }
    useAuthStore.getState().setSession({
      authenticated: true,
      user: data.user,
      expired: false,
    })
    return { ok: true, user: data.user }
  } catch {
    return {
      ok: false,
      message: 'Sin conexión con el servidor de acceso. Verifica que esté activo e intenta de nuevo.',
    }
  }
}

export async function logoutSession(): Promise<void> {
  try {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
  } finally {
    useAuthStore.getState().clearSession(null)
  }
}
