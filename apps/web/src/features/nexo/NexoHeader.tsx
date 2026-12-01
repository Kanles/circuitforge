import { useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { fetchAuthSession, logoutSession, useAuthStore } from '@/core/authClient'

export function NexoHeader() {
  const checked = useAuthStore((s) => s.checked)
  const authenticated = useAuthStore((s) => s.authenticated)

  useEffect(() => {
    if (!checked) void fetchAuthSession()
  }, [checked])

  return (
    <header className="nx-header">
      <div className="nx-header-inner">
        <Link className="nx-brand cf-brand-lockup" to="/" aria-label="CircuitForge, inicio">
          <svg
            className="cf-isotipo"
            viewBox="0 0 28 28"
            width="24"
            height="24"
            fill="none"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="24" height="24" rx="6" stroke="currentColor" strokeWidth="1.8" />
            <path d="M8 19V9h7l4 4" stroke="var(--cf-ember)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="19" cy="13" r="2.2" fill="var(--cf-ember)" />
            <circle cx="8" cy="19" r="2" fill="var(--cf-signal)" />
          </svg>
          <span>CircuitForge</span>
        </Link>
        <nav className="nx-nav" aria-label="Navegación principal">
          <NavLink className="nx-nav-link" to="/" end>
            Inicio
          </NavLink>
          <NavLink className="nx-nav-link" to="/biblioteca">
            Biblioteca
          </NavLink>
          <NavLink className="nx-nav-link" to="/proyectos">
            Proyectos
          </NavLink>
        </nav>
        <div className="nx-header-actions">
          {authenticated ? (
            <>
              <Link className="nx-button nx-button-primary nx-header-action" to="/editor">
                Abrir el editor
              </Link>
              <button
                type="button"
                className="nx-button nx-button-ghost nx-btn-auth-ghost"
                onClick={() => void logoutSession()}
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link className="nx-button nx-button-ghost nx-btn-auth-ghost" to="/login?next=/editor">
                Iniciar sesión
              </Link>
              <Link
                className="nx-button nx-button-primary nx-btn-auth-ember"
                to="/login?mode=register&next=/editor"
              >
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
