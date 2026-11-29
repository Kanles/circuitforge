import { connectPins, createEmptyProject, type Project } from '@circuitforge/netlist'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { simulationClient } from './simulationClient'
import { useErcStore } from './useErcStore'
import { computeElectricalFingerprint, useSimulationStore } from './useSimulationStore'

function addComp(
  project: Project,
  id: string,
  typeId: string,
  pins: { pinId: string; type: 'passive' | 'power' | 'gnd' }[],
  params: Record<string, number | string | boolean> = {},
): Project {
  return {
    ...project,
    components: [
      ...project.components,
      {
        id,
        typeId,
        position: { x: 0, y: 0, rotation: 0 },
        params,
        pins: pins.map((p) => ({ ...p, netId: null })),
      },
    ],
  }
}

describe('useSimulationStore', () => {
  beforeEach(() => {
    useSimulationStore.getState().reset()
  })

  it('inicializa con estado inactivo y sin resultados', () => {
    const s = useSimulationStore.getState()
    expect(s.isRunning).toBe(false)
    expect(s.isSolving).toBe(false)
    expect(s.result).toBeNull()
    expect(s.error).toBeNull()
  })

  it('permite alternar isRunning', () => {
    useSimulationStore.getState().toggleRunning()
    expect(useSimulationStore.getState().isRunning).toBe(true)

    useSimulationStore.getState().toggleRunning()
    expect(useSimulationStore.getState().isRunning).toBe(false)
  })

  it('ejecuta simulación DC resolviendo tensiones y corrientes', async () => {
    let p = createEmptyProject('sim-test', 'Circuito de prueba')
    p = addComp(
      p,
      'V1',
      'dc_source',
      [
        { pinId: 'positive', type: 'power' },
        { pinId: 'negative', type: 'gnd' },
      ],
      { voltage: 9 },
    )
    p = addComp(
      p,
      'R1',
      'resistor',
      [
        { pinId: 'a', type: 'passive' },
        { pinId: 'b', type: 'passive' },
      ],
      { resistance: 1000 },
    )
    p = addComp(p, 'GND1', 'gnd_ref', [{ pinId: 'gnd', type: 'gnd' }])

    p = connectPins(p, { componentId: 'V1', pinId: 'positive' }, { componentId: 'R1', pinId: 'a' })
    p = connectPins(p, { componentId: 'R1', pinId: 'b' }, { componentId: 'GND1', pinId: 'gnd' })
    p = connectPins(
      p,
      { componentId: 'GND1', pinId: 'gnd' },
      { componentId: 'V1', pinId: 'negative' },
    )

    const res = await useSimulationStore.getState().execute(p)
    expect(res.ok).toBe(true)

    const state = useSimulationStore.getState()
    expect(state.error).toBeNull()
    expect(state.result).not.toBeNull()
    expect(state.result?.currents.V1).toBeDefined()
    const v1Current = state.result?.currents.V1 ?? 0
    expect(Math.abs(v1Current)).toBeCloseTo(0.009, 3)
  })

  it('captura errores si el circuito no tiene referencia de tierra', async () => {
    let p = createEmptyProject('no-gnd', 'Circuito sin tierra')
    p = addComp(
      p,
      'R1',
      'resistor',
      [
        { pinId: 'a', type: 'passive' },
        { pinId: 'b', type: 'passive' },
      ],
      { resistance: 220 },
    )

    const res = await useSimulationStore.getState().execute(p)
    expect(res.ok).toBe(false)

    const state = useSimulationStore.getState()
    expect(state.result).toBeNull()
    expect(state.error).toContain('tierra')
  })

  it('limpia el error MNA al detener la simulación con toggleSimulation o setRunning(false)', async () => {
    let p = createEmptyProject('no-gnd-stop', 'Sin GND')
    p = addComp(
      p,
      'R1',
      'resistor',
      [
        { pinId: 'a', type: 'passive' },
        { pinId: 'b', type: 'passive' },
      ],
      { resistance: 220 },
    )

    useSimulationStore.getState().setRunning(true)
    await useSimulationStore.getState().execute(p)
    expect(useSimulationStore.getState().error).toBeTruthy()

    useSimulationStore.getState().toggleSimulation(p)
    expect(useSimulationStore.getState().isRunning).toBe(false)
    expect(useSimulationStore.getState().error).toBeNull()

    useSimulationStore.getState().setRunning(true)
    await useSimulationStore.getState().execute(p)
    expect(useSimulationStore.getState().error).toBeTruthy()

    useSimulationStore.getState().setRunning(false)
    expect(useSimulationStore.getState().error).toBeNull()
  })

  it('descarta resultados obsoletos cuando una ejecución anterior resuelve después que la más reciente', async () => {
    const p1 = createEmptyProject('p1', 'Viejo')
    const p2 = createEmptyProject('p2', 'Nuevo')

    let resolveFirst!: (val: { result: { ok: false; error: string }; durationMs: number }) => void
    const firstPromise = new Promise<{ result: { ok: false; error: string }; durationMs: number }>(
      (resolve) => {
        resolveFirst = resolve
      },
    )

    const spy = vi.spyOn(simulationClient, 'solve')
    spy.mockImplementationOnce(() => firstPromise)
    spy.mockImplementationOnce(async () => ({
      result: {
        ok: true,
        voltages: { N1: 5 },
        currents: { V1: -0.01 },
        power: { V1: -0.05 },
        sourceIds: ['V1'],
        iterations: 1,
      },
      durationMs: 2,
    }))

    const run1 = useSimulationStore.getState().execute(p1)
    const run2 = useSimulationStore.getState().execute(p2)

    await run2
    resolveFirst({ result: { ok: false, error: 'Error obsoleto de p1' }, durationMs: 50 })
    await run1

    const state = useSimulationStore.getState()
    expect(state.error).toBeNull()
    expect(state.result?.ok).toBe(true)
    expect(state.isSolving).toBe(false)
    spy.mockRestore()
  })

  it('mantiene invariante computeElectricalFingerprint ante cambios de posición o nombre', () => {
    let p1 = createEmptyProject('fp-1', 'Proyecto A')
    p1 = addComp(
      p1,
      'R1',
      'resistor',
      [
        { pinId: 'a', type: 'passive' },
        { pinId: 'b', type: 'passive' },
      ],
      { resistance: 1000 },
    )
    const moved: Project = {
      ...p1,
      name: 'Proyecto Renombrado',
      components: p1.components.map((c) => ({
        ...c,
        position: { x: 240, y: -120, rotation: 90 },
      })),
    }
    const changedParam: Project = {
      ...p1,
      components: p1.components.map((c) => ({
        ...c,
        params: { resistance: 2200 },
      })),
    }

    expect(computeElectricalFingerprint(p1)).toBe(computeElectricalFingerprint(moved))
    expect(computeElectricalFingerprint(p1)).not.toBe(computeElectricalFingerprint(changedParam))
  })

  it('limpia advertencias V-6 cuando se pausa la simulación y se resincroniza ERC sin tensiones', () => {
    let p = createEmptyProject('v6-pause', 'Sobretensión LED')
    p = addComp(
      p,
      'V1',
      'dc_source',
      [
        { pinId: 'positive', type: 'power' },
        { pinId: 'negative', type: 'gnd' },
      ],
      { voltage: 12 },
    )
    p = addComp(
      p,
      'D1',
      'led',
      [
        { pinId: 'anode', type: 'passive' },
        { pinId: 'cathode', type: 'passive' },
      ],
      { color: 'red' },
    )
    p = addComp(p, 'GND1', 'gnd_ref', [{ pinId: 'gnd', type: 'gnd' }])
    p = connectPins(p, { componentId: 'V1', pinId: 'positive' }, { componentId: 'D1', pinId: 'anode' })
    p = connectPins(p, { componentId: 'D1', pinId: 'cathode' }, { componentId: 'GND1', pinId: 'gnd' })
    p = connectPins(p, { componentId: 'GND1', pinId: 'gnd' }, { componentId: 'V1', pinId: 'negative' })

    const anodeNetId =
      p.components.find((c) => c.id === 'D1')?.pins.find((pin) => pin.pinId === 'anode')?.netId ??
      p.nets[0]?.id ??
      'n1'
    useErcStore.getState().syncWithProject(p, { [anodeNetId]: 12 })
    expect(useErcStore.getState().violations.some((v) => v.rule === 'V-6')).toBe(true)

    useErcStore.getState().syncWithProject(p)
    expect(useErcStore.getState().violations.some((v) => v.rule === 'V-6')).toBe(false)
  })
})
