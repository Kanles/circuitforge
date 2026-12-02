import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { RevealText } from './RevealText'

describe('RevealText', () => {
  it('keeps readable word spacing in DOM text and exposes one accessible label', () => {
    const html = renderToStaticMarkup(<RevealText text="Cada componente cuenta." immediate />)
    expect(html).toContain('aria-label="Cada componente cuenta."')
    expect(html).toContain('aria-hidden="true"')
    expect(html).toContain('Cada componente cuenta.')
  })
})
