import type { Project, Wire } from '@circuitforge/netlist'
import { resolveWireColor, WIRE_COLOR_PRESETS } from '@/features/nexo/wireConnections'

export interface WireBarHUDProps {
  wireId: string
  wire: Wire | undefined
  project: Project | null
  onSelectColor: (wireId: string, color: string) => void
  onDisconnect: (wireId: string) => void
}

export function WireBarHUD({
  wireId,
  wire,
  project,
  onSelectColor,
  onDisconnect,
}: WireBarHUDProps) {
  const activeColor = wire && project ? resolveWireColor(wire, project) : undefined

  return (
    <section className="cf-wire-bar" aria-label="Cable seleccionado">
      <span>Cable {wireId}</span>
      <fieldset className="cf-wire-swatches" aria-label="Color del cable">
        {WIRE_COLOR_PRESETS.map((preset) => {
          const isActive = activeColor === preset.hex
          return (
            <button
              key={preset.hex}
              type="button"
              className={`cf-wire-swatch${isActive ? ' is-active' : ''}`}
              style={{ background: preset.hex }}
              title={`Color ${preset.label}`}
              aria-label={`Color ${preset.label}`}
              aria-pressed={isActive}
              onClick={() => onSelectColor(wireId, preset.hex)}
            />
          )
        })}
      </fieldset>
      <button
        type="button"
        className="nx-button nx-button-destructive cf-btn--compact"
        onClick={() => onDisconnect(wireId)}
      >
        Desconectar cable
      </button>
    </section>
  )
}
