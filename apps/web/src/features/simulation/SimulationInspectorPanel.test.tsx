import { createEmptyProject } from '@circuitforge/netlist'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SimulationInspectorPanel } from './SimulationInspectorPanel'
import { useSimulationStore } from './useSimulationStore'

describe('SimulationInspectorPanel', () => {
  it('muestra estado detenido sin duplicar botón primario de simulación', () => {
    useSimulationStore.getState().reset()
    const project = createEmptyProject('p1', 'Test')
    const component = {
      id: 'R1',
      typeId: 'resistor',
      position: { x: 0, y: 0, rotation: 0 as const },
      params: { resistance: 1000 },
      pins: [
        { pinId: 'a', type: 'passive' as const, netId: null },
        { pinId: 'b', type: 'passive' as const, netId: null },
      ],
    }

    const html = renderToStaticMarkup(
      <SimulationInspectorPanel component={component} project={project} />,
    )

    expect(html).toContain('Estado de simulación')
    expect(html).toContain('Detenida')
    expect(html).toContain('Simular DC')
    expect(html).not.toContain('Iniciar simulación')
    expect(html).not.toContain('⚠️')
  })
})
