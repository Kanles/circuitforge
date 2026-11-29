import { COMPONENT_INDEX, type Component, type Project } from '@circuitforge/netlist'
import { memo, useEffect, useMemo, useState } from 'react'
import { resolveThumbnail } from '@/features/nexo/thumbnailManifest'

export type CircuitPreviewInput = Pick<Project, 'components' | 'wires' | 'nets' | 'mounts'>

export interface CircuitThumbnailProps {
  project: CircuitPreviewInput
  label?: string
  className?: string
}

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

const DEFAULT_STYLE = { fill: '#ffffff', stroke: '#475569', text: '#1e293b' }

const CATEGORY_STYLE: Record<string, { fill: string; stroke: string; text: string }> = {
  microcontroller: { fill: '#ecfdf5', stroke: '#0f766e', text: '#0f766e' },
  power: { fill: '#fffbeb', stroke: '#b45309', text: '#b45309' },
  battery: { fill: '#fffbeb', stroke: '#d97706', text: '#b45309' },
  semiconductor: { fill: '#eff6ff', stroke: '#1a56db', text: '#1a56db' },
  sensor: { fill: '#f0f9ff', stroke: '#0369a1', text: '#0369a1' },
  actuator: { fill: '#fdf4ff', stroke: '#7e22ce', text: '#7e22ce' },
  passive: DEFAULT_STYLE,
  connectivity: { fill: '#ffffff', stroke: '#64748b', text: '#334155' },
}

function wireColor(idx: number): string {
  return WIRE_PALETTE[idx % WIRE_PALETTE.length] ?? '#1a56db'
}

interface PinPoint {
  id: string
  x: number
  y: number
}

interface PlacedBox {
  id: string
  typeId: string
  x: number
  y: number
  rotation: number
  w: number
  d: number
  category: string
  pins: PinPoint[]
}

function rotatePoint(dx: number, dy: number, deg: number): { x: number; y: number } {
  const rad = (deg * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  return {
    x: dx * cos - dy * sin,
    y: dx * sin + dy * cos,
  }
}

function computePinLocalOffset(idx: number, count: number, w: number, d: number) {
  if (count <= 1) return { lx: 0, ly: -d / 2 }
  if (count === 2) return { lx: idx === 0 ? -w / 2 : w / 2, ly: 0 }
  const topCount = Math.ceil(count / 2)
  const isTop = idx < topCount
  const rowCount = isTop ? topCount : count - topCount
  const posInRow = isTop ? idx : idx - topCount
  const ratio = rowCount === 1 ? 0 : (posInRow / (rowCount - 1) - 0.5) * 0.72
  return { lx: ratio * w, ly: isTop ? -d / 2 : d / 2 }
}

function computeComponentPins(
  comp: Component,
  w: number,
  d: number,
): Map<string, PinPoint> {
  const map = new Map<string, PinPoint>()
  const count = comp.pins.length
  if (count === 0) return map

  comp.pins.forEach((pin, idx) => {
    const { lx, ly } = computePinLocalOffset(idx, count, w, d)
    const r = rotatePoint(lx, ly, comp.position.rotation)
    map.set(pin.pinId, {
      id: pin.pinId,
      x: comp.position.x + r.x,
      y: comp.position.y + r.y,
    })
  })
  return map
}

function buildWireColorMap(nets: CircuitPreviewInput['nets']): Map<string, string> {
  const map = new Map<string, string>()
  nets.forEach((net, idx) => {
    const idLower = net.id.toLowerCase()
    const isGnd = idLower === 'gnd' || idLower === '0'
    map.set(net.id, isGnd ? '#475569' : wireColor(idx))
  })
  return map
}

function buildCircuitGeometry(project: CircuitPreviewInput) {
  const boxes: PlacedBox[] = []
  const pinLookup = new Map<string, PinPoint>()

  let minX = Number.POSITIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY

  for (const comp of project.components) {
    const def = COMPONENT_INDEX.get(comp.typeId)
    const w = def?.footprint?.width ?? 72
    const d = def?.footprint?.depth ?? 48
    const rad = (comp.position.rotation * Math.PI) / 180
    const spanX = Math.abs(w * Math.cos(rad)) + Math.abs(d * Math.sin(rad))
    const spanY = Math.abs(w * Math.sin(rad)) + Math.abs(d * Math.cos(rad))

    minX = Math.min(minX, comp.position.x - spanX / 2)
    maxX = Math.max(maxX, comp.position.x + spanX / 2)
    minY = Math.min(minY, comp.position.y - spanY / 2)
    maxY = Math.max(maxY, comp.position.y + spanY / 2)

    const compPins = computeComponentPins(comp, w, d)
    const pinPoints: PinPoint[] = []
    for (const [pinId, pt] of compPins.entries()) {
      pinLookup.set(`${comp.id}:${pinId}`, pt)
      pinPoints.push(pt)
    }

    boxes.push({
      id: comp.id,
      typeId: comp.typeId,
      x: comp.position.x,
      y: comp.position.y,
      rotation: comp.position.rotation,
      w,
      d,
      category: def?.category ?? 'passive',
      pins: pinPoints,
    })
  }

  const netColors = buildWireColorMap(project.nets)
  const pinToNet = new Map<string, string>()
  for (const net of project.nets) {
    for (const ep of net.pins) {
      pinToNet.set(`${ep.componentId}:${ep.pinId}`, net.id)
    }
  }

  const wires: Array<{ key: string; d: string; color: string; from: PinPoint; to: PinPoint }> = []
  if (project.wires && project.wires.length > 0) {
    project.wires.forEach((wire, idx) => {
      const from = pinLookup.get(`${wire.from.componentId}:${wire.from.pinId}`)
      const to = pinLookup.get(`${wire.to.componentId}:${wire.to.pinId}`)
      if (!from || !to) return
      const netId = pinToNet.get(`${wire.from.componentId}:${wire.from.pinId}`) ?? ''
      const color = netColors.get(netId) ?? wireColor(idx)
      const mx = (from.x + to.x) / 2
      const d = `M ${from.x} ${from.y} C ${mx} ${from.y}, ${mx} ${to.y}, ${to.x} ${to.y}`
      wires.push({ key: wire.id, d, color, from, to })
    })
  } else {
    project.nets.forEach((net, netIdx) => {
      const firstPin = net.pins[0]
      if (!firstPin || net.pins.length < 2) return
      const root = pinLookup.get(`${firstPin.componentId}:${firstPin.pinId}`)
      if (!root) return
      const color = netColors.get(net.id) ?? wireColor(netIdx)
      for (let i = 1; i < net.pins.length; i++) {
        const targetPin = net.pins[i]
        if (!targetPin) continue
        const target = pinLookup.get(`${targetPin.componentId}:${targetPin.pinId}`)
        if (!target) continue
        const mx = (root.x + target.x) / 2
        const d = `M ${root.x} ${root.y} C ${mx} ${root.y}, ${mx} ${target.y}, ${target.x} ${target.y}`
        wires.push({ key: `${net.id}-${i}`, d, color, from: root, to: target })
      }
    })
  }

  const pad = 28
  const rawW = Math.max(120, maxX - minX)
  const rawH = Math.max(80, maxY - minY)
  const viewBox = `${minX - pad} ${minY - pad} ${rawW + pad * 2} ${rawH + pad * 2}`
  const scaleFactor = Math.max(rawW, rawH) / 220

  return { boxes, wires, viewBox, scaleFactor }
}

function computeSignature(project: CircuitPreviewInput): string {
  const comps = project.components
    .map(
      (c) =>
        `${c.id}:${c.typeId}:${c.position.x.toFixed(1)},${c.position.y.toFixed(1)},${c.position.rotation},${c.elevation ?? 0}`,
    )
    .join('|')
  const wires = (project.wires ?? [])
    .map((w) => `${w.id}:${w.from.componentId}.${w.from.pinId}->${w.to.componentId}.${w.to.pinId}`)
    .join('|')
  const mounts = (project.mounts ?? []).map((m) => `${m.componentId}@${m.boardId}`).join('|')
  return `${comps}#${wires}#${mounts}`
}

function CircuitThumbnailComponent({ project, label, className }: CircuitThumbnailProps) {
  const isEmpty = project.components.length === 0
  const signature = useMemo(() => (isEmpty ? '' : computeSignature(project)), [isEmpty, project])
  const [render3d, setRender3d] = useState<{ signature: string; url: string } | null>(null)
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d')

  useEffect(() => {
    if (isEmpty) return
    let cancelled = false
    void import('@/features/nexo/thumbnail3d')
      .then(({ renderCircuitThumbnail3D }) => renderCircuitThumbnail3D(project))
      .then((url) => {
        if (!cancelled && url) {
          setRender3d({ signature, url })
        }
      })
      .catch(() => {
        // Fallback silencioso a vista 2D cuando WebGL no está disponible.
      })
    return () => {
      cancelled = true
    }
  }, [isEmpty, project, signature])

  const geometry = useMemo(() => {
    if (isEmpty) return null
    return buildCircuitGeometry(project)
  }, [isEmpty, project])

  const active3dUrl = render3d?.signature === signature ? render3d.url : null
  const show3d = viewMode === '3d' && Boolean(active3dUrl)

  if (isEmpty || !geometry) {
    return (
      <div
        className={`cf-circuit-thumb cf-circuit-thumb--empty${className ? ` ${className}` : ''}`}
        role="img"
        aria-label={label ?? 'Circuito vacío sin componentes'}
      >
        <svg viewBox="0 0 240 132" width="100%" height="100%" aria-hidden="true">
          <rect
            x="24"
            y="22"
            width="192"
            height="88"
            rx="8"
            fill="rgba(255, 255, 255, 0.72)"
            stroke="#cbd5e1"
            strokeWidth="1.25"
            strokeDasharray="5 4"
          />
          <path d="M120 50v16M112 58h16" stroke="#94a3b8" strokeWidth="1.6" strokeLinecap="round" />
          <text
            x="120"
            y="88"
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="#64748b"
            fontFamily="var(--cf-font-ui)"
          >
            Sin componentes
          </text>
        </svg>
      </div>
    )
  }

  const strokeScale = Math.max(1.2, geometry.scaleFactor * 1.4)
  const showLabels = geometry.boxes.length <= 16

  return (
    <div
      className={`cf-circuit-thumb${className ? ` ${className}` : ''}`}
      data-preview-mode={show3d ? '3d' : '2d'}
    >
      {active3dUrl && (
        <fieldset className="cf-circuit-thumb__toggle" aria-label="Modo de previsualización">
          <button
            type="button"
            className={viewMode === '3d' ? 'is-active' : undefined}
            aria-pressed={viewMode === '3d'}
            onClick={() => setViewMode('3d')}
          >
            3D
          </button>
          <button
            type="button"
            className={viewMode === '2d' ? 'is-active' : undefined}
            aria-pressed={viewMode === '2d'}
            onClick={() => setViewMode('2d')}
          >
            2D
          </button>
        </fieldset>
      )}

      {show3d && active3dUrl ? (
        <img
          src={active3dUrl}
          alt={label ?? `Vista 3D del circuito con ${project.components.length} componentes`}
          className="cf-circuit-thumb__img"
          draggable={false}
        />
      ) : (
        <div
          role="img"
          aria-label={label ?? `Vista 2D del circuito con ${project.components.length} componentes`}
          style={{ width: '100%', height: '100%' }}
        >
          <svg
            viewBox={geometry.viewBox}
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
          <g fill="none" strokeLinecap="round">
            {geometry.wires.map((wire) => (
              <path
                key={wire.key}
                d={wire.d}
                stroke={wire.color}
                strokeWidth={strokeScale * 1.55}
                strokeOpacity="0.88"
              />
            ))}
          </g>

          {geometry.boxes.map((box) => {
            const palette = CATEGORY_STYLE[box.category] ?? DEFAULT_STYLE
            const isBreadboard = box.typeId === 'breadboard'
            const thumbSrc = resolveThumbnail(box.typeId)
            const fontSize = Math.max(10, Math.min(16, geometry.scaleFactor * 9.5))
            const imgSpan = Math.max(box.w, box.d) * 0.92
            return (
              <g key={box.id}>
                <g transform={`translate(${box.x} ${box.y}) rotate(${box.rotation})`}>
                  <rect
                    x={-box.w / 2}
                    y={-box.d / 2}
                    width={box.w}
                    height={box.d}
                    rx={Math.min(8, box.d * 0.14)}
                    fill={isBreadboard ? '#ffffff' : palette.fill}
                    fillOpacity={thumbSrc ? 0.45 : 1}
                    stroke={isBreadboard ? '#94a3b8' : palette.stroke}
                    strokeWidth={strokeScale * 1.05}
                  />
                  {thumbSrc && (
                    <image
                      href={thumbSrc}
                      x={-imgSpan / 2}
                      y={-imgSpan / 2}
                      width={imgSpan}
                      height={imgSpan}
                      preserveAspectRatio="xMidYMid meet"
                    />
                  )}
                  {showLabels && (
                    <text
                      x="0"
                      y={box.d / 2 + fontSize * 1.05}
                      textAnchor="middle"
                      fontSize={fontSize}
                      fontWeight="700"
                      fill={palette.text}
                      fontFamily="var(--cf-font-mono)"
                    >
                      {box.id}
                    </text>
                  )}
                </g>
                {box.pins.map((pt) => (
                  <circle
                    key={`${box.id}-${pt.id}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={strokeScale * 1.6}
                    fill="#0f172a"
                    stroke="#ffffff"
                    strokeWidth={strokeScale * 0.6}
                  />
                ))}
              </g>
            )
          })}
        </svg>
        </div>
      )}
    </div>
  )
}

export const CircuitThumbnail = memo(CircuitThumbnailComponent)
