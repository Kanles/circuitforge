import { type ReactNode, useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { fetchAuthSession, useAuthStore } from '@/core/authClient'

export interface AuthGuardProps {
  children: ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const location = useLocation()
  const authenticated = useAuthStore((s) => s.authenticated)
  const [status, setStatus] = useState<'checking' | 'allowed' | 'denied'>('checking')
  const [expired, setExpired] = useState(false)

  useEffect(() => {
    let cancelled = false
    setStatus('checking')
    void fetchAuthSession().then((res) => {
      if (cancelled) return
      if (res.authenticated) {
        setStatus('allowed')
      } else {
        setExpired(res.expired)
        setStatus('denied')
      }
    })
    return () => {
      cancelled = true
    }
  }, [location.pathname])

  if (status === 'checking') {
    return (
      <div className="nx-route-loading" role="status" aria-busy="true">
        Verificando tu sesión de laboratorio…
      </div>
    )
  }

  if (status === 'denied' && !authenticated) {
    const next = encodeURIComponent(`${location.pathname}${location.search}`)
    const reason = expired ? '&reason=expired' : ''
    return <Navigate to={`/login?next=${next}${reason}`} replace />
  }

  return <>{children}</>
}
