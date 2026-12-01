import type React from 'react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { sanitizeNextPath, submitAuthRequest } from '@/core/authClient'
import './LoginPage.css'

export function validateAuthFields(
  mode: 'login' | 'register',
  name: string,
  email: string,
  password: string,
): string | null {
  if (mode === 'register' && name.trim().length < 2) {
    return 'Escribe tu nombre (mínimo 2 caracteres) para personalizar tu espacio.'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return 'Escribe un correo electrónico válido (ejemplo: nombre@correo.com).'
  }
  if (password.length < 6) {
    return 'Tu contraseña debe tener al menos 6 caracteres.'
  }
  return null
}

function FieldIcon({ kind }: { kind: 'user' | 'mail' | 'lock' }) {
  if (kind === 'user') {
    return (
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="8" cy="5" r="3" />
        <path d="M2.5 14c.8-2.6 2.8-4 5.5-4s4.7 1.4 5.5 4" />
      </svg>
    )
  }
  if (kind === 'mail') {
    return (
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="2" y="3.5" width="12" height="9" rx="1.5" />
        <path d="m2.5 4.5 5.5 4 5.5-4" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  )
}

export function LoginPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login'
  const reasonExpired = searchParams.get('reason') === 'expired'
  const nextPath = sanitizeNextPath(searchParams.get('next'), '/editor')

  const [mode, setMode] = useState<'login' | 'register'>(initialMode)
  const [animDir, setAnimDir] = useState<'none' | 'to-register' | 'to-login'>('none')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    setMode(initialMode)
    setErrorMsg('')
    setStatus('idle')
  }, [initialMode])

  const clearFeedback = () => {
    setErrorMsg('')
    setStatus('idle')
  }

  const switchMode = () => {
    clearFeedback()
    setMode((prev) => {
      const next = prev === 'login' ? 'register' : 'login'
      setAnimDir(next === 'register' ? 'to-register' : 'to-login')
      return next
    })
  }

  const handleSubmit = async (targetMode: 'login' | 'register', event: React.FormEvent) => {
    event.preventDefault()
    clearFeedback()

    const validationError = validateAuthFields(targetMode, name, email, password)
    if (validationError) {
      setStatus('error')
      setErrorMsg(validationError)
      return
    }

    setStatus('loading')
    const endpoint = targetMode === 'register' ? '/api/auth/register' : '/api/auth/login'
    const payload =
      targetMode === 'register'
        ? { name: name.trim(), email: email.trim(), password }
        : { email: email.trim(), password }
    const result = await submitAuthRequest(endpoint, payload)

    if (!result.ok) {
      setStatus('error')
      setErrorMsg(result.message)
      return
    }

    setStatus('success')
    window.setTimeout(() => {
      navigate(nextPath, { replace: true })
    }, 320)
  }

  const curtainClass =
    animDir === 'to-register'
      ? 'anim-to-register'
      : animDir === 'to-login'
        ? 'anim-to-login'
        : ''

  return (
    <section className="cf-auth-shell" aria-labelledby="auth-heading">
      <svg className="cf-auth-pcb-bg" viewBox="0 0 1200 700" fill="none" aria-hidden="true">
        <path className="cf-circuit-trace" d="M40 120 H280 L330 170 H520" stroke="var(--cf-ember)" strokeWidth="1.5" />
        <path className="cf-circuit-trace" d="M1160 560 H920 L860 500 H680" stroke="var(--cf-copper)" strokeWidth="1.5" />
      </svg>

      <div className={`cf-auth-card cf-fade-rise${status === 'error' ? ' cf-shake' : ''}`}>
        <aside
          className={`cf-curtain-panel ${mode === 'register' ? 'is-register-side' : 'is-login-side'} ${curtainClass}`}
          onTransitionStart={(e) => {
            if (e.target === e.currentTarget) clearFeedback()
          }}
        >
          <h1 id="auth-heading">
            {mode === 'login' ? 'Hola, bienvenido' : '¡Bienvenido de nuevo!'}
          </h1>
          <p>
            {mode === 'login'
              ? '¿Aún no tienes cuenta? Regístrate gratis para simular circuitos y guardar tus proyectos.'
              : '¿Ya tienes cuenta? Inicia sesión para retomar tus proyectos guardados en el laboratorio.'}
          </p>
          <button type="button" className="cf-auth-switch-btn" onClick={switchMode}>
            {mode === 'login' ? 'Crear cuenta' : 'Iniciar sesión'}
          </button>
        </aside>

        {/* Form-box 1: Iniciar sesión */}
        <form
          className={`cf-form-box cf-form-box--login${mode === 'login' ? ' is-active' : ''}`}
          onSubmit={(e) => handleSubmit('login', e)}
          aria-hidden={mode !== 'login'}
          noValidate
        >
          <h2>Iniciar sesión</h2>
          <p className="cf-auth-sub">Accede al laboratorio de CircuitForge.</p>

          {reasonExpired && mode === 'login' && (
            <div className="cf-auth-alert is-info" role="status">
              Tu sesión anterior expiró. Inicia sesión de nuevo para continuar.
            </div>
          )}
          {mode === 'login' && status === 'error' && errorMsg && (
            <div className="cf-auth-alert" role="alert">
              {errorMsg}
            </div>
          )}
          {mode === 'login' && status === 'success' && (
            <div className="cf-auth-alert is-success cf-celebrate-badge" role="status">
              Circuito cerrado — abriendo tu laboratorio…
            </div>
          )}

          <div className="cf-float-field">
            <input
              id="login-email"
              type="email"
              placeholder=" "
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              tabIndex={mode === 'login' ? 0 : -1}
            />
            <label htmlFor="login-email">Correo electrónico</label>
            <span className="cf-float-icon">
              <FieldIcon kind="mail" />
            </span>
          </div>

          <div className="cf-float-field">
            <input
              id="login-pass"
              type="password"
              placeholder=" "
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              tabIndex={mode === 'login' ? 0 : -1}
            />
            <label htmlFor="login-pass">Contraseña</label>
            <span className="cf-float-icon">
              <FieldIcon kind="lock" />
            </span>
          </div>

          <button
            type="submit"
            className="cf-auth-submit"
            disabled={status === 'loading' || status === 'success'}
            tabIndex={mode === 'login' ? 0 : -1}
          >
            {status === 'loading' ? 'Verificando…' : 'Entrar al laboratorio'}
          </button>

          <div className="cf-auth-socials">
            <button
              type="button"
              className="cf-social-btn"
              tabIndex={mode === 'login' ? 0 : -1}
              onClick={() => setErrorMsg('Usa tu correo institucional o la cuenta demo inferior.')}
            >
              Google
            </button>
            <button
              type="button"
              className="cf-social-btn"
              tabIndex={mode === 'login' ? 0 : -1}
              onClick={() => setErrorMsg('Usa tu correo o la cuenta demo inferior.')}
            >
              GitHub
            </button>
          </div>

          <p className="cf-auth-demo">Demo: estudiante@circuitforge.dev / circuit123</p>
        </form>

        {/* Form-box 2: Crear cuenta */}
        <form
          className={`cf-form-box cf-form-box--register${mode === 'register' ? ' is-active' : ''}`}
          onSubmit={(e) => handleSubmit('register', e)}
          aria-hidden={mode !== 'register'}
          noValidate
        >
          <h2>Crear cuenta</h2>
          <p className="cf-auth-sub">Solo tres datos básicos para empezar.</p>

          {mode === 'register' && status === 'error' && errorMsg && (
            <div className="cf-auth-alert" role="alert">
              {errorMsg}
            </div>
          )}
          {mode === 'register' && status === 'success' && (
            <div className="cf-auth-alert is-success cf-celebrate-badge" role="status">
              Cuenta lista — abriendo tu laboratorio…
            </div>
          )}

          <div className="cf-float-field">
            <input
              id="reg-name"
              type="text"
              placeholder=" "
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              tabIndex={mode === 'register' ? 0 : -1}
            />
            <label htmlFor="reg-name">Nombre completo</label>
            <span className="cf-float-icon">
              <FieldIcon kind="user" />
            </span>
          </div>

          <div className="cf-float-field">
            <input
              id="reg-email"
              type="email"
              placeholder=" "
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              tabIndex={mode === 'register' ? 0 : -1}
            />
            <label htmlFor="reg-email">Correo electrónico</label>
            <span className="cf-float-icon">
              <FieldIcon kind="mail" />
            </span>
          </div>

          <div className="cf-float-field">
            <input
              id="reg-pass"
              type="password"
              placeholder=" "
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              tabIndex={mode === 'register' ? 0 : -1}
            />
            <label htmlFor="reg-pass">Contraseña (mín. 6 caracteres)</label>
            <span className="cf-float-icon">
              <FieldIcon kind="lock" />
            </span>
          </div>

          <button
            type="submit"
            className="cf-auth-submit"
            disabled={status === 'loading' || status === 'success'}
            tabIndex={mode === 'register' ? 0 : -1}
          >
            {status === 'loading' ? 'Creando cuenta…' : 'Crear cuenta y entrar'}
          </button>

          <div className="cf-auth-socials">
            <button
              type="button"
              className="cf-social-btn"
              tabIndex={mode === 'register' ? 0 : -1}
              onClick={() => setErrorMsg('Regístrate con tu correo arriba en segundos.')}
            >
              Google
            </button>
            <button
              type="button"
              className="cf-social-btn"
              tabIndex={mode === 'register' ? 0 : -1}
              onClick={() => setErrorMsg('Regístrate con tu correo arriba en segundos.')}
            >
              GitHub
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
