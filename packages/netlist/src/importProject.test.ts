import { describe, expect, it } from 'vitest'
import { parseAndNormalizeProject } from './importProject.js'
import { createEmptyProject, SCHEMA_VERSION } from './netlist.js'

describe('parseAndNormalizeProject', () => {
  it('acepta y normaliza un proyecto válido con componentes y cables', () => {
    const base = createEmptyProject('proj-1', 'Divisor')
    base.components.push(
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
      {
        id: 'R2',
        typeId: 'resistor',
        position: { x: 4, y: 0, rotation: 0 },
        params: { resistance: 2000 },
        pins: [
          { pinId: 'a', type: 'passive', netId: null },
          { pinId: 'b', type: 'passive', netId: null },
        ],
      },
    )
    base.wires = [
      {
        id: 'W1',
        from: { componentId: 'R1', pinId: 'b' },
        to: { componentId: 'R2', pinId: 'a' },
      },
    ]

    const result = parseAndNormalizeProject(base)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.project.nets.length).toBe(1)
      expect(result.project.nextComponentSeq).toEqual({})
    }
  })

  it('rechaza payloads corruptos, versiones desconocidas y typeId inexistente', () => {
    expect(parseAndNormalizeProject(null).ok).toBe(false)
    expect(parseAndNormalizeProject('not-an-object').ok).toBe(false)

    const wrongVersion = { ...createEmptyProject('x', 'X'), schemaVersion: SCHEMA_VERSION + 99 }
    expect(parseAndNormalizeProject(wrongVersion).ok).toBe(false)

    const unknownType = createEmptyProject('y', 'Y')
    unknownType.components.push({
      id: 'X1',
      typeId: 'componente_inexistente',
      position: { x: 0, y: 0, rotation: 0 },
      params: {},
      pins: [],
    })
    expect(parseAndNormalizeProject(unknownType).ok).toBe(false)

    const badPin = createEmptyProject('bad-pin', 'Bad Pin')
    badPin.components.push({
      id: 'R1',
      typeId: 'resistor',
      position: { x: 0, y: 0, rotation: 0 },
      params: { resistance: 1000 },
      pins: [
        { pinId: 'pin1', type: 'passive', netId: null },
        { pinId: 'pin2', type: 'passive', netId: null },
      ],
    })
    expect(parseAndNormalizeProject(badPin).ok).toBe(false)

    const badParam = createEmptyProject('bad-param', 'Bad Param')
    badParam.components.push({
      id: 'R1',
      typeId: 'resistor',
      position: { x: 0, y: 0, rotation: 0 },
      params: { resistance: -100 },
      pins: [
        { pinId: 'a', type: 'passive', netId: null },
        { pinId: 'b', type: 'passive', netId: null },
      ],
    })
    expect(parseAndNormalizeProject(badParam).ok).toBe(false)
  })

  it('rechaza IDs duplicados de componentes o cables hacia pines inexistentes', () => {
    const dup = createEmptyProject('z', 'Z')
    dup.components.push(
      {
        id: 'R1',
        typeId: 'resistor',
        position: { x: 0, y: 0, rotation: 0 },
        params: { resistance: 1000 },
        pins: [
          { pinId: 'pin1', type: 'passive', netId: null },
          { pinId: 'pin2', type: 'passive', netId: null },
        ],
      },
      {
        id: 'R1',
        typeId: 'resistor',
        position: { x: 2, y: 0, rotation: 0 },
        params: { resistance: 1000 },
        pins: [
          { pinId: 'pin1', type: 'passive', netId: null },
          { pinId: 'pin2', type: 'passive', netId: null },
        ],
      },
    )
    expect(parseAndNormalizeProject(dup).ok).toBe(false)

    const badWire = createEmptyProject('w', 'W')
    badWire.components.push({
      id: 'R1',
      typeId: 'resistor',
      position: { x: 0, y: 0, rotation: 0 },
      params: { resistance: 1000 },
      pins: [
        { pinId: 'pin1', type: 'passive', netId: null },
        { pinId: 'pin2', type: 'passive', netId: null },
      ],
    })
    badWire.wires = [
      {
        id: 'W1',
        from: { componentId: 'R1', pinId: 'pin1' },
        to: { componentId: 'R99', pinId: 'pin1' },
      },
    ]
    expect(parseAndNormalizeProject(badWire).ok).toBe(false)
  })
})
