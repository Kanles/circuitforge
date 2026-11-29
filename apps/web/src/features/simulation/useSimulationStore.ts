/**
 * @circuitforge/web — Store de simulación con ejecución en Web Worker (RF-2.4).
 *
 * Mantiene el estado de la simulación eléctrica activa, los resultados de
 * tensión/corriente/potencia calculados por MNA y el estado de error si el
 * circuito es singular o carece de referencia GND.
 */

import type { Project } from '@circuitforge/netlist'
import type { DCResult, SolverResult } from '@circuitforge/solver'
import { create } from 'zustand'
import { simulationClient } from './simulationClient'

export interface TelemetryMetrics {
  readonly mainVoltage: number
  readonly totalCurrentA: number
  readonly totalPowerW: number
}

const byStr = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

/** Huella determinista de la topología y parámetros eléctricos (ignora posición 2D/3D y nombre). */
export function computeElectricalFingerprint(project: Project): string {
  const components = [...project.components]
    .sort((a, b) => byStr(a.id, b.id))
    .map((c) => ({
      id: c.id,
      typeId: c.typeId,
      params: Object.entries(c.params).sort(([ka], [kb]) => byStr(ka, kb)),
      pins: [...c.pins]
        .sort((a, b) => byStr(a.pinId, b.pinId))
        .map((p) => [p.pinId, p.type, p.netId]),
    }))
  const wires = [...(project.wires ?? [])]
    .sort((a, b) => byStr(a.id, b.id))
    .map((w) => [w.id, w.from.componentId, w.from.pinId, w.to.componentId, w.to.pinId])
  const nets = [...project.nets]
    .sort((a, b) => byStr(a.id, b.id))
    .map((n) => ({
      id: n.id,
      pins: [...n.pins]
        .sort((a, b) => byStr(a.componentId, b.componentId) || byStr(a.pinId, b.pinId))
        .map((p) => `${p.componentId}.${p.pinId}`),
    }))
  const mounts = [...(project.mounts ?? [])]
    .sort((a, b) => byStr(a.componentId, b.componentId))
    .map((m) => ({
      componentId: m.componentId,
      boardId: m.boardId,
      anchorContactId: m.anchorContactId,
      rotation: m.rotation,
      contacts: [...m.contacts]
        .sort((a, b) => byStr(a.pinId, b.pinId))
        .map((c) => `${c.pinId}->${c.contactId}`),
    }))
  return JSON.stringify({ components, wires, nets, mounts })
}

function sumSourceCurrent(result: SolverResult, sourceSet: Set<string> | null): number {
  const entries = sourceSet?.size
    ? [...sourceSet].map((id) => result.currents[id] ?? 0)
    : Object.values(result.currents)
  let total = 0
  for (const current of entries) {
    if (current < 0) total += Math.abs(current)
  }
  return total
}

function sumLoadPower(result: SolverResult, sourceSet: Set<string> | null): number {
  let total = 0
  for (const [id, p] of Object.entries(result.power)) {
    if (!sourceSet?.has(id) && p > 0) total += p
  }
  return total
}

export function computeTelemetryMetrics(result: SolverResult | null): TelemetryMetrics {
  if (!result?.ok) {
    return { mainVoltage: 0, totalCurrentA: 0, totalPowerW: 0 }
  }
  const maxVoltage = Math.max(0, ...Object.values(result.voltages))
  const sourceSet = result.sourceIds ? new Set(result.sourceIds) : null
  return {
    mainVoltage: maxVoltage,
    totalCurrentA: sumSourceCurrent(result, sourceSet),
    totalPowerW: sumLoadPower(result, sourceSet),
  }
}

export interface SimulationState {
  isRunning: boolean
  isSolving: boolean
  result: SolverResult | null
  metrics: TelemetryMetrics
  error: string | null
  durationMs: number

  toggleRunning: () => void
  toggleSimulation: (project: Project) => void
  setRunning: (running: boolean) => void
  execute: (project: Project) => Promise<DCResult>
  reset: () => void
}

let activeRunId = 0

export const useSimulationStore = create<SimulationState>((set, get) => ({
  isRunning: false,
  isSolving: false,
  result: null,
  metrics: { mainVoltage: 0, totalCurrentA: 0, totalPowerW: 0 },
  error: null,
  durationMs: 0,

  toggleRunning: () => {
    set((state) => {
      const nextRunning = !state.isRunning
      return {
        isRunning: nextRunning,
        ...(!nextRunning ? { isSolving: false, error: null } : {}),
      }
    })
  },

  toggleSimulation: (project: Project) => {
    const nextRunning = !get().isRunning
    if (nextRunning) {
      set({ isRunning: true })
      void get().execute(project)
    } else {
      activeRunId += 1
      set({ isRunning: false, isSolving: false, error: null })
    }
  },

  setRunning: (running: boolean) => {
    if (!running) {
      activeRunId += 1
      set({ isRunning: false, isSolving: false, error: null })
      return
    }
    set({ isRunning: true })
  },

  execute: async (project: Project): Promise<DCResult> => {
    const runId = ++activeRunId
    set({ isSolving: true })
    try {
      const { result, durationMs } = await simulationClient.solve(project)
      if (runId !== activeRunId) return result
      if (result.ok) {
        set({
          isSolving: false,
          result,
          metrics: computeTelemetryMetrics(result),
          error: null,
          durationMs,
        })
      } else {
        set({
          isSolving: false,
          result: null,
          metrics: { mainVoltage: 0, totalCurrentA: 0, totalPowerW: 0 },
          error: result.error,
          durationMs,
        })
      }
      return result
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Error desconocido en simulación'
      if (runId !== activeRunId) return { ok: false, error: errorMsg }
      set({
        isSolving: false,
        result: null,
        metrics: { mainVoltage: 0, totalCurrentA: 0, totalPowerW: 0 },
        error: errorMsg,
        durationMs: 0,
      })
      return { ok: false, error: errorMsg }
    }
  },

  reset: () => {
    activeRunId += 1
    set({
      isRunning: false,
      isSolving: false,
      result: null,
      metrics: { mainVoltage: 0, totalCurrentA: 0, totalPowerW: 0 },
      error: null,
      durationMs: 0,
    })
  },
}))
