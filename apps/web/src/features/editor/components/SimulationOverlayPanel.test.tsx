import { createEmptyProject } from '@circuitforge/netlist'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { SimulationOverlayPanel } from './SimulationOverlayPanel'

describe('SimulationOverlayPanel', () => {
  it('renderiza diálogo accesible en estado de espera', () => {
    const html = renderToStaticMarkup(
      <SimulationOverlayPanel
        open
        onClose={vi.fn()}
        project={createEmptyProject('p1', 'Test')}
        selectedId={null}
        onLocateComponent={vi.fn()}
        onToggleSimulation={vi.fn()}
      />,
    )

    expect(html).toContain('role="dialog"')
    expect(html).toContain('aria-modal="true"')
    expect(html).toContain('Simulación DC (MNA)')
    expect(html).toContain('Simulación en espera')
  })

  it('muestra el error MNA y recomendación en la ventana flotante', () => {
    const html = renderToStaticMarkup(
      <SimulationOverlayPanel
        open
        onClose={vi.fn()}
        project={createEmptyProject('p1', 'Test')}
        selectedId={null}
        onLocateComponent={vi.fn()}
        onToggleSimulation={vi.fn()}
        snapshotOverride={{
          isRunning: true,
          isSolving: false,
          result: null,
          metrics: { mainVoltage: 0, totalCurrentA: 0, totalPowerW: 0 },
          error: 'No se encontró un nodo de tierra (GND). Añade un componente Tierra o una fuente DC.',
          durationMs: 0,
        }}
      />,
    )

    expect(html).toContain('Error MNA')
    expect(html).toContain('No se encontró un nodo de tierra (GND)')
    expect(html).toContain('Recomendación:')
  })
})
