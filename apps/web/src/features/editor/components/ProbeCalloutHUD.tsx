import type { Component } from '@circuitforge/netlist'
import type React from 'react'
import { formatComponentName, formatPinLabel } from '@/features/nexo/spanishLabels'
import { useSimulationStore } from '@/features/simulation/useSimulationStore'

export interface ProbeCalloutHUDProps {
  component: Component | null
  active: boolean
}

export const ProbeCalloutHUD: React.FC<ProbeCalloutHUDProps> = ({ component, active }) => {
  const isRunning = useSimulationStore((s) => s.isRunning)
  const result = useSimulationStore((s) => s.result)

  if (!active || !component) return null

  const currentA =
    result?.ok && result.currents[component.id] !== undefined
      ? result.currents[component.id]
      : result?.ok && result.currents[`${component.id}_vd`] !== undefined
        ? result.currents[`${component.id}_vd`]
        : undefined
  const powerW = result?.ok ? result.power[component.id] : undefined

  const compName = formatComponentName(component)

  return (
    <aside className="cf-probe-hud" aria-label={`Sonda en ${compName}`}>
      <div className="cf-probe-head">
        <span className={`cf-probe-dot${isRunning ? ' cf-dot-halo' : ''}`} />
        <strong>Sonda: {compName}</strong>
        <span>{isRunning ? 'En vivo' : 'Pausa'}</span>
      </div>
      {!result?.ok ? (
        <p className="cf-probe-empty">Pulsa F5 (Simular DC) para medir tensiones y corrientes.</p>
      ) : (
        <div className="cf-probe-body">
          {currentA !== undefined && (
            <div className="cf-probe-row">
              <span>Corriente</span>
              <strong>{(currentA * 1000).toFixed(2)} mA</strong>
            </div>
          )}
          {powerW !== undefined && (
            <div className="cf-probe-row">
              <span>Potencia</span>
              <strong>{(Math.abs(powerW) * 1000).toFixed(2)} mW</strong>
            </div>
          )}
          {component.pins.map((pin) => {
            const v = pin.netId ? result.voltages[pin.netId] : undefined
            return (
              <div key={pin.pinId} className="cf-probe-row">
                <span>
                  {formatPinLabel(pin.pinId)}
                  {pin.netId ? '' : ' (Sin conectar)'}
                </span>
                <strong>{v !== undefined ? `${v.toFixed(3)} V` : '—'}</strong>
              </div>
            )
          })}
        </div>
      )}
    </aside>
  )
}
