import { createEmptyProject, type Project, type Wire } from '@circuitforge/netlist'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { WireConfirmDialog } from './WireConfirmDialog'

function buildProject(): Project {
  const base = createEmptyProject('wire-dialog-test', 'Wire Dialog Test')
  return {
    ...base,
    components: [
      {
        id: 'R1',
        typeId: 'resistor',
        position: { x: 0, y: 0, rotation: 0 },
        params: { resistance: 1000 },
        pins: [
          { pinId: 'a', type: 'passive', netId: 'n1' },
          { pinId: 'b', type: 'passive', netId: null },
        ],
      },
      {
        id: 'U1',
        typeId: 'esp32',
        position: { x: 120, y: 0, rotation: 0 },
        params: {},
        pins: [{ pinId: 'VCC', type: 'power', netId: 'n1' }],
      },
    ],
  }
}

describe('WireConfirmDialog', () => {
  it('devuelve vacío cuando wire es null', () => {
    const html = renderToStaticMarkup(
      <WireConfirmDialog wire={null} project={buildProject()} onCancel={vi.fn()} onConfirm={vi.fn()} />,
    )
    expect(html).toBe('')
  })

  it('renderiza alertdialog con origen, destino, impacto y botones de confirmación', () => {
    const wire: Wire = {
      id: 'w1',
      from: { componentId: 'R1', pinId: 'a' },
      to: { componentId: 'U1', pinId: 'VCC' },
    }
    const html = renderToStaticMarkup(
      <WireConfirmDialog wire={wire} project={buildProject()} onCancel={vi.fn()} onConfirm={vi.fn()} />,
    )

    expect(html).toContain('role="alertdialog"')
    expect(html).toContain('aria-modal="true"')
    expect(html).toContain('¿Desconectar este cable?')
    expect(html).toContain('w1')
    expect(html).toContain('Resistencia')
    expect(html).toContain('ESP32')
    expect(html).toContain('Terminal A')
    expect(html).toContain('Alimentación')
    expect(html).toContain('Cancelar')
    expect(html).toContain('Desconectar cable')
  })
})
