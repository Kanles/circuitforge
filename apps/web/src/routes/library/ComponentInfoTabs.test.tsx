import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { CATALOG, CATALOG_INDEX } from '@/lib/fixtures/components'
import { ComponentInfoTabs, hasReferenceContent } from './ComponentInfoTabs'

describe('ComponentInfoTabs', () => {
  it('renders accessible, component-specific information tabs', () => {
    const led = CATALOG_INDEX.get('led')
    expect(led).toBeDefined()
    if (!led) return
    const markup = renderToStaticMarkup(<ComponentInfoTabs component={led} />)
    expect(markup).toContain('role="tablist"')
    expect(markup).toContain('role="tabpanel"')
    expect(markup).toContain('Diodo emisor de luz.')
    expect(markup).toContain('aria-selected="true"')
  })

  it('has a reference example for every catalog passive component', () => {
    const passives = CATALOG.filter((component) => component.category === 'passive')
    expect(passives.length).toBeGreaterThan(0)
    expect(passives.every((component) => hasReferenceContent(component.typeId))).toBe(true)
  })
})
