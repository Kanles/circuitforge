import { connectPins, createEmptyProject, type Project } from '@circuitforge/netlist'
import { describe, expect, it } from 'vitest'
import { exportBomCsv, exportSpiceNetlist } from './spiceExport'

function sampleProject(): Project {
  let p = createEmptyProject('exp-1', 'Test\n.OP\nInjected')
  p = {
    ...p,
    components: [
      {
        id: 'V1',
        typeId: 'dc_source',
        position: { x: 0, y: 0, rotation: 0 },
        params: { voltage: 5 },
        pins: [
          { pinId: 'positive', type: 'power', netId: null },
          { pinId: 'negative', type: 'gnd', netId: null },
        ],
      },
      {
        id: 'R1',
        typeId: 'resistor',
        position: { x: 100, y: 0, rotation: 0 },
        params: { resistance: 220 },
        pins: [
          { pinId: 'a', type: 'passive', netId: null },
          { pinId: 'b', type: 'passive', netId: null },
        ],
      },
      {
        id: 'R2',
        typeId: 'resistor',
        position: { x: 180, y: 0, rotation: 0 },
        params: { resistance: 220 },
        pins: [
          { pinId: 'a', type: 'passive', netId: null },
          { pinId: 'b', type: 'passive', netId: null },
        ],
      },
      {
        id: 'DZ1',
        typeId: 'diode_zener',
        position: { x: 260, y: 0, rotation: 0 },
        params: {},
        pins: [
          { pinId: 'anode', type: 'passive', netId: null },
          { pinId: 'cathode', type: 'passive', netId: null },
        ],
      },
    ],
  }
  p = connectPins(p, { componentId: 'V1', pinId: 'positive' }, { componentId: 'R1', pinId: 'a' })
  p = connectPins(p, { componentId: 'R1', pinId: 'b' }, { componentId: 'R2', pinId: 'a' })
  p = connectPins(p, { componentId: 'R2', pinId: 'b' }, { componentId: 'DZ1', pinId: 'cathode' })
  p = connectPins(p, { componentId: 'DZ1', pinId: 'anode' }, { componentId: 'V1', pinId: 'negative' })
  return p
}

describe('spiceExport & exportBomCsv', () => {
  it('sanitizes title newlines and exports zener diodes', () => {
    const res = exportSpiceNetlist(sampleProject())
    expect(res.netlist).toContain('* Title: Test .OP Injected')
    expect(res.netlist).toContain('D_DZ1')
    expect(res.netlist).toContain('.MODEL DMOD_ZENER')
  })

  it('groups identical components into BOM CSV rows', () => {
    const csv = exportBomCsv(sampleProject())
    expect(csv).toContain('Cantidad,Referencias,Componente,Tipo,Parametros')
    expect(csv).toContain('2,R1 R2,Resistencia,resistor,resistance=220')
  })
})
