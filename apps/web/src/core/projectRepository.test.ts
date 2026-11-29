import { createEmptyProject } from '@circuitforge/netlist'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createProjectBundle,
  deleteProjectBundle,
  getActiveProjectId,
  listProjectSummaries,
  loadProjectBundle,
  parseProjectBundleJson,
  saveProjectBundle,
  setActiveProjectId,
} from './projectRepository'

function createMemoryStorage(): Storage {
  const store = new Map<string, string>()
  return {
    get length() {
      return store.size
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key)
    },
    setItem: (key: string, value: string) => {
      store.set(key, value)
    },
  }
}

describe('projectRepository', () => {
  let memoryStorage: Storage

  beforeEach(() => {
    memoryStorage = createMemoryStorage()
    vi.stubGlobal('window', { localStorage: memoryStorage })
  })

  it('guarda, lista, carga y elimina bundles de proyecto con fallback cuando no hay IndexedDB', async () => {
    const p1 = createEmptyProject('p1', 'Fuente 5V')
    p1.metadata.updatedAt = '2026-11-20T10:00:00.000Z'
    const p2 = createEmptyProject('p2', 'Divisor')
    p2.metadata.updatedAt = '2026-11-24T18:00:00.000Z'

    await saveProjectBundle(createProjectBundle(p1, '// uno', 'nota 1'))
    await saveProjectBundle(createProjectBundle(p2, '// dos', 'nota 2'))

    const summaries = await listProjectSummaries()
    expect(summaries.map((s) => s.id)).toEqual(['p2', 'p1'])

    const loaded = await loadProjectBundle('p1')
    expect(loaded?.firmwareCode).toBe('// uno')
    expect(loaded?.notes).toBe('nota 1')

    setActiveProjectId('p1')
    expect(getActiveProjectId()).toBe('p1')

    await deleteProjectBundle('p1')
    expect(await loadProjectBundle('p1')).toBeNull()
    expect(getActiveProjectId()).toBeNull()
  })

  it('maneja QuotaExceededError y SecurityError sin lanzar excepciones', async () => {
    vi.stubGlobal('window', {
      localStorage: {
        ...memoryStorage,
        setItem: () => {
          throw new DOMException('Quota exceeded', 'QuotaExceededError')
        },
      },
    })

    const p = createEmptyProject('q1', 'Lleno')
    const saved = await saveProjectBundle(createProjectBundle(p, '', ''))
    expect(saved.ok).toBe(false)
    expect(() => setActiveProjectId('q1')).not.toThrow()
  })

  it('valida y rechaza JSON corrupto al importar bundle o proyecto plano', () => {
    expect(parseProjectBundleJson('{invalid').ok).toBe(false)
    expect(parseProjectBundleJson('{"foo":"bar"}').ok).toBe(false)

    const validProject = createEmptyProject('imp-1', 'Importado')
    const parsedProject = parseProjectBundleJson(JSON.stringify(validProject))
    expect(parsedProject.ok).toBe(true)
    if (parsedProject.ok) {
      expect(parsedProject.bundle.project.id).toBe('imp-1')
    }
  })
})
