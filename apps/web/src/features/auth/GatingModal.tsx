import type React from 'react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import '@/features/editor/components/ErcOverlayPanel.css'

export interface GatingModalProps {
  open: boolean
  actionLabel: string
  nextPath: string
  onClose: () => void
}

export const GatingModal: React.FC<GatingModalProps> = ({
  open,
  actionLabel,
  nextPath,
  onClose,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [open])

  if (!open) return null

  const encodedNext = encodeURIComponent(nextPath)

  return (
    <div
      className="cf-erc-backdrop"
      style={{ alignItems: 'center', justifyContent: 'center' }}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <section
        className="cf-erc-panel cf-fade-rise"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gating-modal-title"
        aria-describedby="gating-modal-desc"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault()
            onClose()
          }
        }}
      >
        <header className="cf-erc-header">
          <div>
            <h2 id="gating-modal-title">Guarda tus circuitos y simula sin límites</h2>
            <p id="gating-modal-desc">
              Para <strong>{actionLabel}</strong> necesitas una cuenta gratuita de CircuitForge.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="nx-button nx-button-ghost cf-btn--icon"
            style={{ color: 'var(--cf-text-strong)' }}
            aria-label="Cerrar ventana"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className="cf-erc-body" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <p style={{ margin: 0, fontSize: '13px', lineHeight: 1.55, color: 'var(--cf-text-secondary)' }}>
            En la portada puedes girar e inspeccionar la placa 3D libremente. Al crear tu cuenta
            podrás conectar cables, simular voltajes en tiempo real y guardar tus proyectos.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '4px' }}>
            <Link
              className="nx-button nx-button-primary nx-btn-auth-ember"
              to={`/login?mode=register&next=${encodedNext}`}
            >
              Crear cuenta gratis
            </Link>
            <Link className="nx-button nx-button-secondary" to={`/login?next=${encodedNext}`}>
              Ya tengo cuenta (Iniciar sesión)
            </Link>
            <button
              type="button"
              className="nx-button nx-button-ghost"
              style={{ color: 'var(--cf-text-strong)' }}
              onClick={onClose}
            >
              Seguir explorando
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
