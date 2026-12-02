import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { FirmwareCodeEditor, tokenizeFirmware } from './FirmwareCodeEditor'

describe('FirmwareCodeEditor', () => {
  it('highlights Arduino keywords, calls, numbers, strings and comments', () => {
    expect(tokenizeFirmware('void loop() { // demo\n delay(500); Serial.println("ok"); }')).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'void', kind: 'keyword' }),
        expect.objectContaining({ text: 'delay', kind: 'function' }),
        expect.objectContaining({ text: '500', kind: 'number' }),
        expect.objectContaining({ text: '"ok"', kind: 'string' }),
        expect.objectContaining({ text: '// demo', kind: 'comment' }),
      ]),
    )
  })

  it('keeps an editable labeled textarea and line-number gutter', () => {
    const markup = renderToStaticMarkup(
      <FirmwareCodeEditor code="void setup() {}" onChange={() => {}} />,
    )
    expect(markup).toContain('aria-label="Código fuente C++ de firmware"')
    expect(markup).toContain('cf-code-editor__gutter')
    expect(markup).toContain('is-keyword')
  })
})
