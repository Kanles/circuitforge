import { connectPins, createEmptyProject, type Project } from '@circuitforge/netlist'
import { describe, expect, it } from 'vitest'
import { generateFirmwareDefines } from './firmwareBridge'

describe('generateFirmwareDefines', () => {
  it('returns an informative comment when no MCU is present', () => {
    const empty = createEmptyProject('no-mcu', 'Sin MCU')
    expect(generateFirmwareDefines(empty)).toContain('No hay microcontroladores')
  })

  it('generates #define lines for connected MCU pins', () => {
    let p: Project = {
      ...createEmptyProject('mcu-1', 'Arduino LED'),
      components: [
        {
          id: 'U1',
          typeId: 'arduino_uno',
          position: { x: 0, y: 0, rotation: 0 },
          params: {},
          pins: [
            { pinId: 'D13', type: 'digital', netId: null },
            { pinId: 'GND', type: 'gnd', netId: null },
          ],
        },
        {
          id: 'D1',
          typeId: 'led',
          position: { x: 100, y: 0, rotation: 0 },
          params: {},
          pins: [
            { pinId: 'anode', type: 'passive', netId: null },
            { pinId: 'cathode', type: 'passive', netId: null },
          ],
        },
      ],
    }
    p = connectPins(p, { componentId: 'U1', pinId: 'D13' }, { componentId: 'D1', pinId: 'anode' })
    const header = generateFirmwareDefines(p)
    expect(header).toContain('#define PIN_U1_D13 13 // -> D1.anode')
  })
})
