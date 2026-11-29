/**
 * @circuitforge/web — Overlay Interactivo de Cableado y Asistente de Conexión (HUD Stepper).
 *
 * Proporciona feedback visual paso a paso, indicadores de atracción magnética
 * y affordances claras para la conexión de componentes en el lienzo 3D.
 */

import type { PinEndpoint } from '@circuitforge/netlist'
import { type FC, memo } from 'react'
import {
  IconArrowRight,
  IconCircuitGuide,
  IconTargetCrosshair,
  IconWarningTriangle,
} from '@/ui/TechnicalIcons'

export interface WiringGuideOverlayProps {
  pending?: { componentId: string; pinId: string } | null | undefined
  hoveredPin?: PinEndpoint | null | undefined
  onCancel?: (() => void) | undefined
  onDismissError?: (() => void) | undefined
  error?: string | null | undefined
  totalWires?: number | undefined
}

const WiringGuideOverlayComponent: FC<WiringGuideOverlayProps> = ({
  pending,
  hoveredPin,
  onCancel,
  onDismissError,
  error,
}) => {
  const errorBanner = error ? (
    <div className="nx-wiring-alert-card" role="alert">
      <span className="nx-wiring-alert-icon">
        <IconWarningTriangle size={15} />
      </span>
      <span className="nx-wiring-alert-msg">{error}</span>
      {(onDismissError || onCancel) && (
        <button
          type="button"
          className="nx-wiring-hud-cancel-btn"
          onClick={onDismissError ?? onCancel}
          title="Cerrar aviso"
        >
          Entendido
        </button>
      )}
    </div>
  ) : null

  if (pending) {
    const isTargetLocked = Boolean(
      hoveredPin &&
        (hoveredPin.componentId !== pending.componentId || hoveredPin.pinId !== pending.pinId),
    )

    return (
      <div className="nx-wiring-hud-container">
        {errorBanner}
        <div className={`nx-wiring-hud-card ${isTargetLocked ? 'target-locked' : ''}`}>
          <div className="nx-wiring-hud-header">
            <span className="nx-wiring-hud-badge" role="status">
              <span className="nx-wiring-pulse-dot" />
              <span>Modo Cableado &bull; Paso 2 de 2</span>
            </span>
            {onCancel && (
              <button
                type="button"
                className="nx-wiring-hud-cancel-btn"
                onClick={onCancel}
                title="Cancelar cableado (Escape)"
              >
                Cancelar (Esc)
              </button>
            )}
          </div>

          <div className="nx-wiring-hud-steps">
            <div className="nx-wiring-step-box origin">
              <span className="nx-wiring-step-label">Terminal de Origen</span>
              <span className="nx-wiring-step-val">
                {pending.componentId}
                <span className="nx-wiring-pin-tag">.{pending.pinId}</span>
              </span>
            </div>

            <div className="nx-wiring-step-arrow">
              <IconArrowRight size={18} />
            </div>

            <div className={`nx-wiring-step-box target ${isTargetLocked ? 'locked' : ''}`}>
              <span className="nx-wiring-step-label">Terminal de Destino</span>
              {hoveredPin ? (
                <span className="nx-wiring-step-val highlighted">
                  <IconTargetCrosshair size={13} />
                  <span>
                    {hoveredPin.componentId}
                    <span className="nx-wiring-pin-tag">.{hoveredPin.pinId}</span>
                  </span>
                </span>
              ) : (
                <span className="nx-wiring-step-placeholder">
                  Selecciona o arrastra hacia otro pin...
                </span>
              )}
            </div>
          </div>

          <div className="nx-wiring-hud-hint">
            {isTargetLocked ? (
              <span className="cf-wiring-hint-row">
                <IconTargetCrosshair size={13} />
                <span>
                  <strong>Atracción magnética activada:</strong> haz clic o suelta para unir.
                </span>
              </span>
            ) : (
              <span className="cf-wiring-hint-row">
                <IconCircuitGuide size={13} />
                <span>Mueve el cursor hacia cualquier terminal o contacto de la protoboard.</span>
              </span>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (errorBanner) {
    return <div className="nx-wiring-hud-container">{errorBanner}</div>
  }

  if (hoveredPin) {
    return (
      <div className="nx-wiring-hud-container pointer-idle">
        <div className="nx-wiring-hover-pill">
          <span className="nx-wiring-hover-dot" />
          <span>
            Terminal{' '}
            <strong>
              {hoveredPin.componentId}.{hoveredPin.pinId}
            </strong>{' '}
            &bull; Haz clic o arrastra para tender cable
          </span>
        </div>
      </div>
    )
  }

  return null
}

export const WiringGuideOverlay = memo(WiringGuideOverlayComponent)
