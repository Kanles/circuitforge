import { createEmptyProject, type Project } from '@circuitforge/netlist'
import { createRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { CATALOG } from '@/lib/fixtures/components'
import { EditorCatalogDrawer } from './EditorCatalogDrawer'

function buildProjectWithResistor(): Project {
  const base = createEmptyProject('cat-test', 'Catalog Test')
  return {
    ...base,
    components: [
      {
        id: 'R1',
        typeId: 'resistor',
        position: { x: 0, y: 0, rotation: 0 },
        params: { resistance: 1000 },
        pins: [
          { pinId: 'a', type: 'passive', netId: null },
          { pinId: 'b', type: 'passive', netId: null },
        ],
      },
    ],
  }
}

describe('EditorCatalogDrawer', () => {
  it('renderiza filas arrastrables, contador de instancias y estados de selección/colocación', () => {
    const html = renderToStaticMarkup(
      <EditorCatalogDrawer
        catalogOpen
        onClose={vi.fn()}
        catalogRef={createRef<HTMLElement>()}
        query=""
        onQueryChange={vi.fn()}
        category="all"
        onCategoryChange={vi.fn()}
        catalog={CATALOG.slice(0, 4)}
        onSelectCatalogPart={vi.fn()}
        onStartPlacement={vi.fn()}
        inspectedTypeId="resistor"
        placingTypeId="capacitor"
        windowWidth={1440}
        project={buildProjectWithResistor()}
      />,
    )

    expect(html).toContain('draggable="true"')
    expect(html).toContain('cf-catalog-row is-selected')
    expect(html).toContain('cf-catalog-row is-placing')
    expect(html).toContain('×1')
    expect(html).toContain('Colocar Resistencia en el lienzo')
  })
})
