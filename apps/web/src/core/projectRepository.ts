import { type Project, parseAndNormalizeProject } from '@circuitforge/netlist'

export interface ProjectWorkspaceBundle {
  schemaVersion: 1
  project: Project
  firmwareCode: string
  notes: string
  thumbnail?: string
}

export type ProjectPreviewData = Pick<Project, 'components' | 'wires' | 'nets' | 'mounts'>

export interface ProjectSummary {
  id: string
  name: string
  updatedAt: string
  componentCount: number
  wireCount: number
  netCount: number
  preview: ProjectPreviewData
  thumbnail?: string
}

export type SaveResult = { ok: true } | { ok: false; error: string }
export type ParseBundleResult =
  | { ok: true; bundle: ProjectWorkspaceBundle }
  | { ok: false; error: string }

const DB_NAME = 'circuitforge-workspace'
const DB_VERSION = 1
const STORE_NAME = 'projects'
const ACTIVE_ID_KEY = 'circuitforge:activeProjectId'
const FALLBACK_PREFIX = 'circuitforge:bundle:'
export const PROJECT_UPDATES_CHANNEL = 'circuitforge-projects'
const CHANNEL_NAME = PROJECT_UPDATES_CHANNEL

let pendingSave: Promise<unknown> = Promise.resolve()

export function createProjectBundle(
  project: Project,
  firmwareCode = '',
  notes = '',
  thumbnail?: string,
): ProjectWorkspaceBundle {
  return {
    schemaVersion: 1,
    project,
    firmwareCode,
    notes,
    ...(thumbnail ? { thumbnail } : {}),
  }
}

export function getActiveProjectId(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_ID_KEY)
  } catch {
    return null
  }
}

export function setActiveProjectId(id: string | null): void {
  try {
    if (id === null) window.localStorage.removeItem(ACTIVE_ID_KEY)
    else window.localStorage.setItem(ACTIVE_ID_KEY, id)
  } catch {
    // Modo privado o almacenamiento bloqueado: degradar en silencio.
  }
}

function hasIndexedDb(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined'
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'project.id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('No se pudo abrir IndexedDB.'))
  })
}

function broadcastChange(projectId: string): void {
  if (typeof BroadcastChannel === 'undefined') return
  try {
    const channel = new BroadcastChannel(CHANNEL_NAME)
    channel.postMessage({ type: 'project-updated', projectId })
    channel.close()
  } catch {
    // Ignorar si BroadcastChannel no está permitido.
  }
}

function toSummary(bundle: ProjectWorkspaceBundle): ProjectSummary {
  const { project } = bundle
  return {
    id: project.id,
    name: project.name,
    updatedAt: project.metadata.updatedAt,
    componentCount: project.components.length,
    wireCount: project.wires?.length ?? 0,
    netCount: project.nets.length,
    preview: {
      components: project.components,
      ...(project.wires ? { wires: project.wires } : {}),
      nets: project.nets,
      ...(project.mounts ? { mounts: project.mounts } : {}),
    },
    ...(bundle.thumbnail ? { thumbnail: bundle.thumbnail } : {}),
  }
}

function sortSummaries(items: ProjectSummary[]): ProjectSummary[] {
  return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

function saveFallback(bundle: ProjectWorkspaceBundle): SaveResult {
  try {
    window.localStorage.setItem(`${FALLBACK_PREFIX}${bundle.project.id}`, JSON.stringify(bundle))
    return { ok: true }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'No se pudo guardar localmente.',
    }
  }
}

function loadFallback(id: string): ProjectWorkspaceBundle | null {
  try {
    const raw = window.localStorage.getItem(`${FALLBACK_PREFIX}${id}`)
    if (!raw) return null
    const parsed = parseProjectBundleJson(raw)
    return parsed.ok ? parsed.bundle : null
  } catch {
    return null
  }
}

function listFallbackSummaries(): ProjectSummary[] {
  const summaries: ProjectSummary[] = []
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i)
      if (!key?.startsWith(FALLBACK_PREFIX)) continue
      const raw = window.localStorage.getItem(key)
      if (!raw) continue
      const parsed = parseProjectBundleJson(raw)
      if (parsed.ok) summaries.push(toSummary(parsed.bundle))
    }
  } catch {
    return []
  }
  return sortSummaries(summaries)
}

export function saveProjectBundle(bundle: ProjectWorkspaceBundle): Promise<SaveResult> {
  const task = pendingSave.then(async (): Promise<SaveResult> => {
    if (!hasIndexedDb()) {
      const res = saveFallback(bundle)
      if (res.ok) broadcastChange(bundle.project.id)
      return res
    }

    try {
      const db = await openDb()
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(STORE_NAME, 'readwrite')
          tx.objectStore(STORE_NAME).put(bundle)
          tx.oncomplete = () => resolve()
          tx.onerror = () => reject(tx.error ?? new Error('Error al escribir en IndexedDB.'))
        })
      } finally {
        db.close()
      }
      broadcastChange(bundle.project.id)
      return { ok: true }
    } catch {
      const res = saveFallback(bundle)
      if (res.ok) broadcastChange(bundle.project.id)
      return res
    }
  })

  pendingSave = task.catch(() => undefined)
  return task
}

export async function loadProjectBundle(id: string): Promise<ProjectWorkspaceBundle | null> {
  await pendingSave
  if (!hasIndexedDb()) {
    return loadFallback(id)
  }

  try {
    const db = await openDb()
    let raw: unknown
    try {
      raw = await new Promise<unknown>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly')
        const req = tx.objectStore(STORE_NAME).get(id)
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error ?? new Error('Error al leer en IndexedDB.'))
      })
    } finally {
      db.close()
    }
    if (!raw || typeof raw !== 'object') return loadFallback(id)
    const candidate = raw as Partial<ProjectWorkspaceBundle>
    if (!candidate.project) return null
    const normalized = parseAndNormalizeProject(candidate.project)
    if (!normalized.ok) return null
    return createProjectBundle(
      normalized.project,
      typeof candidate.firmwareCode === 'string' ? candidate.firmwareCode : '',
      typeof candidate.notes === 'string' ? candidate.notes : '',
      typeof candidate.thumbnail === 'string' ? candidate.thumbnail : undefined,
    )
  } catch {
    return loadFallback(id)
  }
}

export async function listProjectSummaries(): Promise<ProjectSummary[]> {
  await pendingSave
  if (!hasIndexedDb()) {
    return listFallbackSummaries()
  }

  try {
    const db = await openDb()
    let records: unknown[]
    try {
      records = await new Promise<unknown[]>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly')
        const req = tx.objectStore(STORE_NAME).getAll()
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : [])
        req.onerror = () => reject(req.error ?? new Error('Error al listar IndexedDB.'))
      })
    } finally {
      db.close()
    }
    const summaries: ProjectSummary[] = []
    for (const item of records) {
      if (!item || typeof item !== 'object') continue
      const candidate = item as Partial<ProjectWorkspaceBundle>
      if (!candidate.project?.id) continue
      summaries.push(toSummary(candidate as ProjectWorkspaceBundle))
    }
    return sortSummaries(summaries)
  } catch {
    return listFallbackSummaries()
  }
}

export async function deleteProjectBundle(id: string): Promise<void> {
  await pendingSave
  if (getActiveProjectId() === id) {
    setActiveProjectId(null)
  }
  try {
    window.localStorage.removeItem(`${FALLBACK_PREFIX}${id}`)
  } catch {
    // Ignorar.
  }

  if (!hasIndexedDb()) {
    broadcastChange(id)
    return
  }

  try {
    const db = await openDb()
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite')
        tx.objectStore(STORE_NAME).delete(id)
        tx.oncomplete = () => resolve()
        tx.onerror = () => reject(tx.error ?? new Error('Error al eliminar en IndexedDB.'))
      })
    } finally {
      db.close()
    }
    broadcastChange(id)
  } catch {
    // Ya eliminado del fallback.
  }
}

export function parseProjectBundleJson(jsonText: string): ParseBundleResult {
  let raw: unknown
  try {
    raw = JSON.parse(jsonText)
  } catch {
    return { ok: false, error: 'El archivo no tiene formato JSON válido.' }
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ok: false, error: 'El contenido JSON no representa un proyecto.' }
  }

  const record = raw as Record<string, unknown>
  const projectPayload = 'project' in record ? record.project : record
  const normalized = parseAndNormalizeProject(projectPayload)
  if (!normalized.ok) {
    return { ok: false, error: normalized.error }
  }

  return {
    ok: true,
    bundle: createProjectBundle(
      normalized.project,
      typeof record.firmwareCode === 'string' ? record.firmwareCode : '',
      typeof record.notes === 'string' ? record.notes : '',
      typeof record.thumbnail === 'string' ? record.thumbnail : undefined,
    ),
  }
}
