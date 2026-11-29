import { createEmptyProject } from '@circuitforge/netlist'
import type { Violation } from '@circuitforge/validation'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { ErcOverlayPanel } from './ErcOverlayPanel'

describe('ErcOverlayPanel', () => {
  it('renderiza el estado limpio cuando no hay violaciones ERC', () => {
    const html = renderToStaticMarkup(
      <ErcOverlayPanel
        open
        onClose={vi.fn()}
        violations={[]}
        project={createEmptyProject('p1', 'Test')}
        selectedId={null}
        onLocateComponent={vi.fn()}
      />,
    )

    expect(html).toContain('role="dialog"')
    expect(html).toContain('aria-modal="true"')
    expect(html).toContain('0 Errores')
    expect(html).toContain('0 Advertencias')
    expect(html).toContain('Circuito válido')
  })

  it('ordena errores antes que advertencias y muestra recomendaciones y enfoque', () => {
    const violations: Violation[] = [
      {
        rule: 'V-3',
        severity: 'warning',
        componentId: 'R1',
        message: 'Terminal flotante en R1.b',
      },
      {
        rule: 'V-1',
        severity: 'error',
        componentId: 'V1',
        netId: 'n_short',
        message: 'Cortocircuito directo entre VCC y GND',
      },
    ]

    const html = renderToStaticMarkup(
      <ErcOverlayPanel
        open
        onClose={vi.fn()}
        violations={violations}
        project={createEmptyProject('p1', 'Test')}
        selectedId="V1"
        onLocateComponent={vi.fn()}
      />,
    )

    expect(html).toContain('1 Error')
    expect(html).toContain('1 Advertencia')
    expect(html).toContain('Enfocar V1 en lienzo')
    expect(html).toContain('Enfocar R1 en lienzo')
    expect(html).toContain('Recomendación:')
    expect(html.indexOf('V-1')).toBeLessThan(html.indexOf('V-3'))
  })
})
