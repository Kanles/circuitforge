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
        <Link className="nx-brand" to="/" aria-label="CircuitForge, inicio">
          CircuitForge
          <svg
            className="nx-brand-mark"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M4 20 20 4M4 4h16v16" />
          </svg>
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
                className="nx-button nx-button-primary nx-btn-auth-violet"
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
