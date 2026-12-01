import type React from 'react'
import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { sanitizeNextPath, submitAuthRequest } from '@/core/authClient'
import './LoginPage.css'

export function LoginPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login'
  const reasonExpired = searchParams.get('reason') === 'expired'
  const nextPath = sanitizeNextPath(searchParams.get('next'), '/editor')

  const [mode, setMode] = useState<'login' | 'register'>(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    setMode(initialMode)
  }, [initialMode])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setErrorMsg('')

    const cleanEmail = email.trim()
    if (mode === 'register' && name.trim().length < 2) {
      setStatus('error')
      setErrorMsg('Escribe tu nombre (mínimo 2 caracteres) para personalizar tu espacio.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setStatus('error')
      setErrorMsg('Escribe un correo electrónico válido (ejemplo: nombre@correo.com).')
      return
    }
    if (password.length < 6) {
      setStatus('error')
      setErrorMsg('Tu contraseña debe tener al menos 6 caracteres.')
      return
    }

    setStatus('loading')
    const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login'
    const payload =
      mode === 'register'
        ? { name: name.trim(), email: cleanEmail, password }
        : { email: cleanEmail, password }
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

  return (
    <section className="cf-auth-shell" aria-labelledby="auth-heading">
      <div className={`cf-auth-card cf-fade-rise${status === 'error' ? ' cf-shake' : ''}`}>
        <div className={`cf-auth-aside${mode === 'register' ? ' is-register' : ''}`}>
          <h1 id="auth-heading">
            {mode === 'login' ? 'Bienvenido de vuelta' : 'Tu primer laboratorio 3D'}
          </h1>
          <p>
            {mode === 'login'
              ? 'Inicia sesión para abrir el editor completo, simular tus circuitos y guardar tu progreso.'
              : 'Crea una cuenta gratuita para armar circuitos en protoboard, probar ideas sin riesgo y guardar proyectos.'}
          </p>
          <button
            type="button"
            className="cf-auth-switch-btn"
            onClick={() => {
              setErrorMsg('')
              setStatus('idle')
              setMode((prev) => (prev === 'login' ? 'register' : 'login'))
            }}
          >
            {mode === 'login' ? 'No tengo cuenta · Crear cuenta' : 'Ya tengo cuenta · Iniciar sesión'}
          </button>
        </div>

        <form className="cf-auth-form-wrap" onSubmit={handleSubmit} noValidate>
          <h2>{mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}</h2>
          <p className="cf-auth-sub">
            {mode === 'login'
              ? 'Accede al laboratorio de CircuitForge.'
              : 'Solo te pedimos tres datos básicos para empezar.'}
          </p>

          {reasonExpired && (
            <div className="cf-auth-alert is-info" role="status">
              Tu sesión anterior expiró por seguridad. Inicia sesión de nuevo para continuar.
            </div>
          )}

          {status === 'error' && errorMsg && (
            <div className="cf-auth-alert" role="alert">
              {errorMsg}
            </div>
          )}

          {status === 'success' && (
            <div className="cf-auth-alert is-success cf-celebrate-badge" role="status">
              Circuito cerrado correctamente — abriendo tu laboratorio…
            </div>
          )}

          {mode === 'register' && (
            <div className="cf-auth-field">
              <label htmlFor="auth-name">Nombre completo</label>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                placeholder="Ejemplo: Sofía Martínez"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="cf-auth-field">
            <label htmlFor="auth-email">Correo electrónico</label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="cf-auth-field">
            <label htmlFor="auth-password">Contraseña</label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="cf-auth-submit"
            disabled={status === 'loading' || status === 'success'}
          >
            {status === 'loading'
              ? 'Verificando acceso…'
              : status === 'success'
                ? 'Entrando al laboratorio…'
                : mode === 'login'
                  ? 'Entrar al laboratorio'
                  : 'Crear cuenta y entrar'}
          </button>

          <p className="cf-auth-demo">
            Cuenta de prueba para estudiantes: <code>estudiante@circuitforge.dev</code> /{' '}
            <code>circuit123</code>
          </p>
        </form>
      </div>
    </section>
  )
}
