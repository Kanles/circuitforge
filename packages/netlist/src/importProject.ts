import { COMPONENT_INDEX, validateParameterValue } from './componentRegistry.js'
import { SCHEMA_VERSION } from './netlist.js'
import { materializeWires, recomputeNets } from './topology.js'
import type { Component, Project, Rotation } from './types.js'

export type ImportProjectResult =
  | { ok: true; project: Project }
  | { ok: false; error: string }

const VALID_ROTATIONS = new Set<Rotation>([0, 90, 180, 270])

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validateComponentEntry(item: unknown, seenIds: Set<string>): string | null {
  if (!isRecord(item)) return 'Cada componente debe ser un objeto válido.'
  if (typeof item.id !== 'string' || !item.id.trim()) return 'Componente sin identificador válido.'
  if (seenIds.has(item.id)) return `Identificador de componente duplicado: ${item.id}.`
  seenIds.add(item.id)

  if (typeof item.typeId !== 'string') {
    return `Tipo de componente desconocido: ${String(item.typeId)}.`
  }
  const definition = COMPONENT_INDEX.get(item.typeId)
  if (!definition) {
    return `Tipo de componente desconocido: ${item.typeId}.`
  }

  if (
    !isRecord(item.position) ||
    !Number.isFinite(item.position.x) ||
    !Number.isFinite(item.position.y) ||
    !VALID_ROTATIONS.has(item.position.rotation as Rotation)
  ) {
    return `Posición o rotación inválida en componente ${item.id}.`
  }

  if (!Array.isArray(item.pins)) {
    return `Lista de pines inválida en componente ${item.id}.`
  }

  const validPinIds = new Set(definition.pins.map((pin) => pin.id))
  const seenPins = new Set<string>()
  for (const pin of item.pins) {
    if (!isRecord(pin) || typeof pin.pinId !== 'string' || !validPinIds.has(pin.pinId)) {
      return `Pin inválido en componente ${item.id} (${item.typeId}).`
    }
    if (seenPins.has(pin.pinId)) {
      return `Pin duplicado '${pin.pinId}' en componente ${item.id}.`
    }
    seenPins.add(pin.pinId)
  }

  if (item.params !== undefined) {
    if (!isRecord(item.params)) {
      return `Parámetros inválidos en componente ${item.id}.`
    }
    for (const [key, val] of Object.entries(item.params)) {
      if (
        definition.parameters.some((param) => param.key === key) &&
        !validateParameterValue(item.typeId, key, val)
      ) {
        return `Valor inválido para parámetro '${key}' en componente ${item.id}.`
      }
    }
  }

  return null
}

function sanitizeComponentSeq(raw: unknown): Record<string, number> {
  if (!isRecord(raw)) return {}
  const clean: Record<string, number> = {}
  for (const [key, val] of Object.entries(raw)) {
    if (typeof val === 'number' && Number.isInteger(val) && val >= 0) {
      clean[key] = val
    }
  }
  return clean
}

/**
 * Valida estructuralmente un payload JSON desconocido y reconstruye sus redes
 * eléctricas de forma determinista mediante `materializeWires` + `recomputeNets`.
 */
export function parseAndNormalizeProject(raw: unknown): ImportProjectResult {
  if (!isRecord(raw)) {
    return { ok: false, error: 'El archivo no contiene un proyecto válido.' }
  }
  if (typeof raw.id !== 'string' || !raw.id.trim() || typeof raw.name !== 'string') {
    return { ok: false, error: 'Faltan campos obligatorios (id o name).' }
  }
  if (raw.schemaVersion !== SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Versión de esquema no compatible (${String(raw.schemaVersion)}). Esperada: ${SCHEMA_VERSION}.`,
    }
  }
  if (!Array.isArray(raw.components) || !Array.isArray(raw.nets)) {
    return { ok: false, error: 'Faltan arreglos de components o nets.' }
  }

  const seenIds = new Set<string>()
  for (const comp of raw.components) {
    const err = validateComponentEntry(comp, seenIds)
    if (err) return { ok: false, error: err }
  }

  const now = new Date().toISOString()
  const rawMeta = isRecord(raw.metadata) ? raw.metadata : {}
  const candidate: Project = {
    id: raw.id,
    name: raw.name.trim() || 'Circuito importado',
    schemaVersion: SCHEMA_VERSION,
    components: raw.components as Component[],
    nets: raw.nets as Project['nets'],
    ...(Array.isArray(raw.wires) ? { wires: raw.wires as NonNullable<Project['wires']> } : {}),
    ...(Array.isArray(raw.mounts) ? { mounts: raw.mounts as NonNullable<Project['mounts']> } : {}),
    ...(typeof raw.nextWireSeq === 'number' && Number.isInteger(raw.nextWireSeq) && raw.nextWireSeq >= 0
      ? { nextWireSeq: raw.nextWireSeq }
      : {}),
    ...(typeof raw.nextNetSeq === 'number' && Number.isInteger(raw.nextNetSeq) && raw.nextNetSeq >= 0
      ? { nextNetSeq: raw.nextNetSeq }
      : {}),
    nextComponentSeq: sanitizeComponentSeq(raw.nextComponentSeq),
    metadata: {
      createdAt: typeof rawMeta.createdAt === 'string' ? rawMeta.createdAt : now,
      updatedAt: typeof rawMeta.updatedAt === 'string' ? rawMeta.updatedAt : now,
      author: typeof rawMeta.author === 'string' ? rawMeta.author : '',
    },
  }

  try {
    const materialized = materializeWires(candidate)
    const normalized = recomputeNets(materialized)
    return { ok: true, project: normalized }
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Topología eléctrica inconsistente.'
    return { ok: false, error: detail }
  }
}
