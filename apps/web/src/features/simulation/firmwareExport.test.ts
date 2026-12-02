import { createEmptyProject, getDefaultParameters } from '@circuitforge/netlist'
import { describe, expect, it } from 'vitest'
import { generateFirmwareSketch } from './firmwareExport'

describe('generateFirmwareSketch', () => {
  it('includes a compilable sketch shell and inventory from the real project', () => {
    const project = createEmptyProject('export-test', 'Sensor')
    project.components.push({
      id: 'R1',
      typeId: 'resistor',
      position: { x: 0, y: 0, rotation: 0 },
      pins: [
        { pinId: 'a', type: 'passive', netId: 'N1' },
        { pinId: 'b', type: 'passive', netId: null },
      ],
      params: getDefaultParameters('resistor'),
    })
    const generated = generateFirmwareSketch(project, '')
    expect(generated).toContain('R1 (resistor): a=N1, b=sin conectar')
    expect(generated).toContain('void setup()')
    expect(generated).toContain('void loop()')
  })

  it('preserves the user sketch and adds derived connection definitions', () => {
    const project = createEmptyProject('export-mcu', 'Board')
    const generated = generateFirmwareSketch(project, 'void setup() {}\nvoid loop() {}')
    expect(generated).toContain('void setup() {}')
    expect(generated).toContain('No hay microcontroladores')
  })
})
