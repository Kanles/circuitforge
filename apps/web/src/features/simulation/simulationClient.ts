/**
 * @circuitforge/web — Cliente asíncrono para el Web Worker de simulación.
 *
 * Despacha tareas de MNA al Web Worker y resuelve la promesa correspondiente.
 * Incluye manejo de errores del worker, timeout y limpieza en terminate() para
 * garantizar que `isSolving` nunca quede colgado.
 * Si el entorno no soporta Workers (e.g. Node/Vitest), ejecuta solveDC de forma síncrona.
 */

import type { Project } from '@circuitforge/netlist'
import type { DCResult } from '@circuitforge/solver'
import type { SimulationWorkerRequest, SimulationWorkerResponse } from './simulationWorker'

export interface SimulationExecution {
  result: DCResult
  durationMs: number
}

const SOLVE_TIMEOUT_MS = 15_000

interface PendingEntry {
  resolve: (res: SimulationExecution) => void
  timer: ReturnType<typeof setTimeout>
  startedAt: number
}

class SimulationClient {
  private worker: Worker | null = null
  private nextId = 1
  private pending = new Map<number, PendingEntry>()

  constructor() {
    this.initWorker()
  }

  private initWorker(): void {
    if (typeof Worker === 'undefined') return
    try {
      const worker = new Worker(new URL('./simulationWorker.ts', import.meta.url), {
        type: 'module',
      })
      worker.onmessage = (event: MessageEvent<SimulationWorkerResponse>) => {
        const { id, result, durationMs } = event.data
        const entry = this.pending.get(id)
        if (!entry) return
        clearTimeout(entry.timer)
        this.pending.delete(id)
        entry.resolve({ result, durationMs })
      }
      worker.onerror = (event) => {
        const msg = event.message || 'Error inesperado en el worker de simulación.'
        this.failAllPending(msg)
        worker.terminate()
        this.worker = null
      }
      worker.onmessageerror = () => {
        this.failAllPending('No se pudo deserializar la respuesta del worker de simulación.')
      }
      this.worker = worker
    } catch {
      this.worker = null
    }
  }

  private failAllPending(error: string): void {
    for (const [id, entry] of this.pending) {
      clearTimeout(entry.timer)
      this.pending.delete(id)
      entry.resolve({
        result: { ok: false, error },
        durationMs: performance.now() - entry.startedAt,
      })
    }
  }

  async solve(project: Project): Promise<SimulationExecution> {
    if (!this.worker && typeof Worker !== 'undefined') {
      this.initWorker()
    }

    if (this.worker) {
      const id = this.nextId++
      const startedAt = performance.now()
      return new Promise<SimulationExecution>((resolve) => {
        const timer = setTimeout(() => {
          const entry = this.pending.get(id)
          if (!entry) return
          this.pending.delete(id)
          entry.resolve({
            result: { ok: false, error: 'La simulación superó el tiempo límite (15 s).' },
            durationMs: performance.now() - startedAt,
          })
        }, SOLVE_TIMEOUT_MS)

        this.pending.set(id, { resolve, timer, startedAt })
        const req: SimulationWorkerRequest = {
          id,
          type: 'SOLVE_DC',
          project,
        }
        try {
          this.worker?.postMessage(req)
        } catch (err) {
          clearTimeout(timer)
          this.pending.delete(id)
          resolve({
            result: {
              ok: false,
              error: err instanceof Error ? err.message : 'No se pudo enviar el circuito al worker.',
            },
            durationMs: performance.now() - startedAt,
          })
        }
      })
    }

    // Fallback síncrono dinámico para pruebas en Vitest o entornos sin Worker
    const { solveDC } = await import('@circuitforge/solver')
    const t0 = performance.now()
    try {
      const result = solveDC(project)
      return { result, durationMs: performance.now() - t0 }
    } catch (err) {
      return {
        result: {
          ok: false,
          error: err instanceof Error ? err.message : 'Error inesperado al simular.',
        },
        durationMs: performance.now() - t0,
      }
    }
  }

  terminate(): void {
    this.failAllPending('Simulación cancelada.')
    if (this.worker) {
      this.worker.terminate()
      this.worker = null
    }
  }
}

export const simulationClient = new SimulationClient()
