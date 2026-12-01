import type React from 'react'
import { useEffect, useState } from 'react'
import { useSimulationStore } from '@/features/simulation/useSimulationStore'
import { IconChevron, IconTelemetryPulse } from '@/ui/TechnicalIcons'
import type { CadTool } from './EditorToolRail'

export interface EditorStatusBarProps {
  activeTool: CadTool
  selectedId: string | null
  selectedLabel?: string | null
  hasPendingWire: boolean
  ercViolationsCount: number
  hasErcError: boolean
  ercOpen?: boolean
  bottomDockOpen: boolean
  onToggleBottomDock: () => void
  onToggleDiagnostics: () => void
}

export const EditorStatusBar: React.FC<EditorStatusBarProps> = ({
  activeTool,
  selectedId,
  selectedLabel,
  hasPendingWire,
  ercViolationsCount,
  hasErcError,
  ercOpen = false,
  bottomDockOpen,
  onToggleBottomDock,
  onToggleDiagnostics,
}) => {
  const isRunning = useSimulationStore((s) => s.isRunning)
  const simError = useSimulationStore((s) => s.error)
  const simResult = useSimulationStore((s) => s.result)
  const metrics = useSimulationStore((s) => s.metrics)
  const showLiveMetrics = isRunning && !simError
  const [reducedMotion, setReducedMotion] = useState(() => {
    try {
      return localStorage.getItem('circuitforge:reducedMotion') === 'true'
    } catch {
      return false
    }
  })

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = reducedMotion ? 'true' : 'false'
    try {
      localStorage.setItem('circuitforge:reducedMotion', String(reducedMotion))
    } catch {
      // ignore storage errors
    }
  }, [reducedMotion])

  let hint = 'Clic en pin para cablear · Ctrl+K paleta · F5 simular · [ / ] docks'
  if (hasPendingWire) {
    hint = 'Cable activo: haz clic en el terminal destino o pulsa Esc para cancelar'
  } else if (activeTool === 'probe') {
    hint = 'Modo Sonda: selecciona un componente o abre Telemetría (Ctrl+J) para inspeccionar V/I/P'
  } else if (selectedId) {
    hint = `${selectedLabel ?? selectedId} seleccionado · R rotar · F encuadrar · Supr eliminar`
  }

  return (
    <footer className="cf-statusbar">
      <div className="cf-status-metrics">
        <span className={`cf-status-pill${simError ? ' is-error' : isRunning ? ' is-live' : ''}`}>
          <span className="cf-status-dot" />
          {simError ? 'Error MNA' : isRunning ? 'DC ON' : simResult ? 'Pausa' : 'Detenida'}
        </span>
        <span className="cf-status-metric">
          <strong>V</strong> {(showLiveMetrics ? metrics.mainVoltage : 0).toFixed(2)} V
        </span>
        <span className="cf-status-metric">
          <strong>I</strong> {(showLiveMetrics ? metrics.totalCurrentA * 1000 : 0).toFixed(2)} mA
        </span>
        <span className="cf-status-metric">
          <strong>P</strong> {(showLiveMetrics ? metrics.totalPowerW * 1000 : 0).toFixed(2)} mW
        </span>
        <button
          type="button"
          className={`cf-status-erc${hasErcError ? ' is-error' : ercViolationsCount > 0 ? ' is-warn' : ''}${ercOpen ? ' is-open' : ''}`}
          onClick={onToggleDiagnostics}
          aria-expanded={ercOpen}
          aria-controls="erc-overlay-panel"
          aria-label={`Verificación ERC: ${ercViolationsCount === 0 ? 'sin incidencias' : `${ercViolationsCount} incidencias`}`}
        >
          ERC: {ercViolationsCount === 0 ? 'OK' : `${ercViolationsCount}`}
        </button>
      </div>

      <p className="cf-status-hint">{hint}</p>

      <div className="cf-status-metrics">
        <button
          type="button"
          className={`cf-status-erc${reducedMotion ? ' is-open' : ''}`}
          onClick={() => setReducedMotion((prev) => !prev)}
          aria-pressed={reducedMotion}
          aria-label="Reducir movimiento en la interfaz"
          title="Reducir movimiento"
        >
          {reducedMotion ? 'Movimiento: reducido' : 'Reducir movimiento'}
        </button>

        <button
          type="button"
          className={`nx-button nx-button-secondary cf-status-toggle${bottomDockOpen ? ' is-open' : ''}`}
          onClick={onToggleBottomDock}
          aria-expanded={bottomDockOpen}
          aria-controls="telemetry-tray"
          title="Alternar panel de Telemetría (Ctrl+J)"
        >
          <IconTelemetryPulse size={14} />
          <span>Telemetría</span>
          {isRunning && !bottomDockOpen && <span className="cf-status-live-dot" aria-hidden="true" />}
          <kbd className="cf-kbd">Ctrl+J</kbd>
          <IconChevron size={12} up={!bottomDockOpen} />
        </button>
      </div>
    </footer>
  )
}
