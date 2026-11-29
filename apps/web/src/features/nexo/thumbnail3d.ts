import type { Component, Project } from '@circuitforge/netlist'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { frameCameraBounds } from './cameraFraming'
import { projectWireConnections } from './wireConnections'
import { resolveInstancePose } from './instancePose'
import { createProjectModel, type ProjectModel } from './models'
import { createMountedGeometry, type MountedGeometry } from './mountedGeometry'

export type ThumbnailProjectInput = Pick<Project, 'components' | 'wires' | 'nets' | 'mounts'>

const THUMB_WIDTH = 480
const THUMB_HEIGHT = 270
const MAX_CACHE_ENTRIES = 48

const WIRE_PALETTE = [
  '#1a56db',
  '#d97706',
  '#059669',
  '#0284c7',
  '#7c3aed',
  '#db2777',
  '#2563eb',
  '#ea580c',
]

let sharedRenderer: THREE.WebGLRenderer | null = null
let sharedEnvTexture: THREE.Texture | null = null
let webglUnavailable = false
let renderQueue: Promise<void> = Promise.resolve()
const thumbnailCache = new Map<string, string>()

export function computeCircuitSignature(project: ThumbnailProjectInput): string {
  const comps = project.components
    .map((c) => {
      const paramsSig = Object.entries(c.params)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([k, v]) => `${k}=${String(v)}`)
        .join(';')
      return `${c.id}:${c.typeId}:${c.position.x.toFixed(1)},${c.position.y.toFixed(1)},${c.position.rotation},${c.elevation ?? 0}[${paramsSig}]`
    })
    .join('|')
  const wires = (project.wires ?? [])
    .map((w) => `${w.id}:${w.from.componentId}.${w.from.pinId}->${w.to.componentId}.${w.to.pinId}`)
    .join('|')
  const nets = project.nets
    .map((n) => `${n.id}:${n.pins.map((p) => `${p.componentId}.${p.pinId}`).join(',')}`)
    .join('|')
  const mounts = (project.mounts ?? [])
    .map(
      (m) =>
        `${m.componentId}@${m.boardId}:${m.contacts.map((c) => `${c.pinId}=${c.contactId}`).join(',')}`,
    )
    .join('|')
  return `${comps}#${wires}#${nets}#${mounts}`
}

function getSharedRenderer(): THREE.WebGLRenderer | null {
  if (webglUnavailable || typeof document === 'undefined') return null
  if (sharedRenderer) return sharedRenderer
  try {
    const canvas = document.createElement('canvas')
    canvas.width = THUMB_WIDTH
    canvas.height = THUMB_HEIGHT
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault()
      sharedEnvTexture?.dispose()
      sharedEnvTexture = null
      sharedRenderer?.dispose()
      sharedRenderer = null
    })
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'low-power',
    })
    renderer.setSize(THUMB_WIDTH, THUMB_HEIGHT, false)
    renderer.setPixelRatio(1)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.04

    const pmrem = new THREE.PMREMGenerator(renderer)
    const env = new RoomEnvironment()
    sharedEnvTexture = pmrem.fromScene(env, 0.04).texture
    env.dispose()
    pmrem.dispose()

    sharedRenderer = renderer
    return renderer
  } catch {
    webglUnavailable = true
    return null
  }
}

function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
      obj.geometry.dispose()
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      for (const mat of mats) {
        if (mat) mat.dispose()
      }
    }
  })
}

function applyComponentPose(
  model: ProjectModel,
  component: Component,
  project: ThumbnailProjectInput,
): void {
  const pose = resolveInstancePose(project as Project, component)
  model.group.position.set(pose.x, pose.y, pose.z)
  model.group.rotation.y = pose.rotation
  model.group.updateMatrixWorld(true)
}

function renderSync(project: ThumbnailProjectInput): string | null {
  if (project.components.length === 0) return null
  const renderer = getSharedRenderer()
  if (!renderer) return null

  const scene = new THREE.Scene()
  if (sharedEnvTexture) scene.environment = sharedEnvTexture

  const hemi = new THREE.HemisphereLight('#ffffff', '#cbd5e1', 1.25)
  scene.add(hemi)
  const dir = new THREE.DirectionalLight('#ffffff', 1.35)
  dir.position.set(8, 16, 10)
  scene.add(dir)
  const fill = new THREE.DirectionalLight('#e2e8f0', 0.45)
  fill.position.set(-8, 6, -8)
  scene.add(fill)

  const root = new THREE.Group()
  scene.add(root)
  const models = new Map<string, ProjectModel>()
  const mountedGeometries: MountedGeometry[] = []

  for (const comp of project.components) {
    try {
      const model = createProjectModel(comp.typeId, comp.params)
      applyComponentPose(model, comp, project)
      models.set(comp.id, model)
      root.add(model.group)
    } catch {
      // Omitir componentes sin modelo 3D sin abortar la miniatura.
    }
  }

  root.updateWorldMatrix(true, true)

  for (const mount of project.mounts ?? []) {
    const model = models.get(mount.componentId)
    const board = models.get(mount.boardId)
    if (!model || !board) continue
    const mounted = createMountedGeometry(model)
    if (!mounted) continue
    mountedGeometries.push(mounted)
    const targets: Record<string, THREE.Vector3> = {}
    for (const contact of mount.contacts) {
      const anchor = board.anchors[contact.contactId]
      if (!anchor) continue
      targets[contact.pinId] = model.group.worldToLocal(board.group.localToWorld(anchor.clone()))
    }
    mounted.update(targets)
  }

  root.updateWorldMatrix(true, true)

  const connections = projectWireConnections(project as Project)
  connections.forEach((conn, idx) => {
    const fromModel = models.get(conn.from.componentId)
    const toModel = models.get(conn.to.componentId)
    const fromAnchor = fromModel?.anchors[conn.from.pinId]
    const toAnchor = toModel?.anchors[conn.to.pinId]
    if (!fromModel || !toModel || !fromAnchor || !toAnchor) return
    const from = fromModel.group.localToWorld(fromAnchor.clone())
    const to = toModel.group.localToWorld(toAnchor.clone())
    if (from.distanceToSquared(to) < 1e-8) return
    const lift = Math.max(from.y, to.y) + Math.min(1.6, 0.36 + from.distanceTo(to) * 0.14)
    const curve = new THREE.CubicBezierCurve3(
      from,
      new THREE.Vector3(from.x, lift, from.z),
      new THREE.Vector3(to.x, lift, to.z),
      to,
    )
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 0.045, 7, false),
      new THREE.MeshStandardMaterial({
        color: WIRE_PALETTE[idx % WIRE_PALETTE.length] ?? '#1a56db',
        roughness: 0.45,
        metalness: 0.05,
      }),
    )
    root.add(tube)
  })

  const bounds = new THREE.Box3().setFromObject(root)
  const camera = new THREE.PerspectiveCamera(30, THUMB_WIDTH / THUMB_HEIGHT, 0.05, 500)
  const target = new THREE.Vector3(0, 0, 0)
  camera.position.set(7.4, 10.8, 9.2)
  const dummyControls = {
    target,
    minDistance: 0.8,
    maxDistance: 120,
    update: () => {
      camera.lookAt(target)
    },
  }
  frameCameraBounds(camera, dummyControls, bounds, false)

  renderer.render(scene, camera)
  const dataUrl = renderer.domElement.toDataURL('image/webp', 0.88)

  for (const mounted of mountedGeometries) {
    mounted.dispose()
  }
  disposeObjectTree(root)
  for (const model of models.values()) {
    model.dispose()
  }
  return dataUrl
}

export function renderCircuitThumbnail3D(project: ThumbnailProjectInput): Promise<string | null> {
  if (project.components.length === 0 || webglUnavailable) {
    return Promise.resolve(null)
  }
  const key = computeCircuitSignature(project)
  const cached = thumbnailCache.get(key)
  if (cached) return Promise.resolve(cached)

  const job = renderQueue.then(() => {
    const again = thumbnailCache.get(key)
    if (again) return again
    const url = renderSync(project)
    if (url) {
      if (thumbnailCache.size >= MAX_CACHE_ENTRIES) {
        const oldest = thumbnailCache.keys().next().value
        if (oldest) thumbnailCache.delete(oldest)
      }
      thumbnailCache.set(key, url)
    }
    return url
  })

  renderQueue = job.then(
    () => undefined,
    () => undefined,
  )
  return job
}
