import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { MicrocontrollerPowerButton } from './MicrocontrollerPowerButton'

describe('MicrocontrollerPowerButton', () => {
  it('no aparece sin un microcontrolador en el entorno', () => {
    expect(renderToStaticMarkup(<MicrocontrollerPowerButton onLocate={vi.fn()} />)).toBe('')
    expect(
      renderToStaticMarkup(
        <MicrocontrollerPowerButton
          status={{ name: 'Arduino UNO', count: 0 }}
          onLocate={vi.fn()}
        />,
      ),
    ).toBe('')
  })

  it('muestra alimentación permanente y localiza la placa', () => {
    const markup = renderToStaticMarkup(
      <MicrocontrollerPowerButton status={{ name: 'Arduino UNO', count: 1 }} onLocate={vi.fn()} />,
    )
    expect(markup).toContain('cf-mcu-power-btn')
    expect(markup).toContain('Alimentado')
    expect(markup).toContain('alimentado permanentemente')
  })
})
