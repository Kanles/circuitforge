import {
  COMPONENT_INDEX,
  type MicrocontrollerPinInfo,
  type PinEndpoint,
  type Project,
} from '@circuitforge/netlist'
import { useLayoutEffect, useRef, useState } from 'react'
import './PinTooltip.css'

interface PinTooltipProps {
  endpoint: PinEndpoint
  clientX: number
  clientY: number
  project: Project
}

interface Position {
  left: number
  top: number
  ready: boolean
}

const VIEWPORT_GUTTER = 12
const PIN_GAP = 14

function getPinSubtitle(
  microcontroller: MicrocontrollerPinInfo | undefined,
  pinType: string | undefined,
): string {
  if (microcontroller?.gpioNumber !== undefined) {
    const direction = microcontroller.direction
    const label =
      direction === 'input' ? 'Entrada' : direction === 'output' ? 'Salida' : 'Entrada / salida'
    return `GPIO ${microcontroller.gpioNumber} · ${label}`
  }
  if (microcontroller?.direction === 'ground') return 'Tierra común'
  if (microcontroller?.direction === 'power') return 'Alimentación'
  return `Terminal ${pinType ?? 'eléctrico'}`
}

function placeTooltip(tooltip: HTMLElement, clientX: number, clientY: number): Position {
  const rect = tooltip.getBoundingClientRect()
  const candidates = [
    { left: clientX + PIN_GAP, top: clientY - rect.height / 2 },
    { left: clientX - rect.width - PIN_GAP, top: clientY - rect.height / 2 },
    { left: clientX - rect.width / 2, top: clientY - rect.height - PIN_GAP },
    { left: clientX - rect.width / 2, top: clientY + PIN_GAP },
  ]
  const fits = candidates.find(
    ({ left, top }) =>
      left >= VIEWPORT_GUTTER &&
      top >= VIEWPORT_GUTTER &&
      left + rect.width <= window.innerWidth - VIEWPORT_GUTTER &&
      top + rect.height <= window.innerHeight - VIEWPORT_GUTTER,
  )
  const selected = fits ?? candidates[0] ?? { left: clientX, top: clientY }
  return {
    left: Math.min(
      Math.max(VIEWPORT_GUTTER, selected.left),
      window.innerWidth - rect.width - VIEWPORT_GUTTER,
    ),
    top: Math.min(
      Math.max(VIEWPORT_GUTTER, selected.top),
      window.innerHeight - rect.height - VIEWPORT_GUTTER,
    ),
    ready: true,
  }
}

export function PinTooltip({ endpoint, clientX, clientY, project }: PinTooltipProps) {
  const tooltipRef = useRef<HTMLElement>(null)
  const [position, setPosition] = useState<Position>({ left: clientX, top: clientY, ready: false })
  const component = project.components.find((item) => item.id === endpoint.componentId)
  const definition = component ? COMPONENT_INDEX.get(component.typeId) : undefined
  const pin = definition?.pins.find((item) => item.id === endpoint.pinId)
  const statePin = component?.pins.find((item) => item.pinId === endpoint.pinId)
  const net = statePin?.netId ? project.nets.find((item) => item.id === statePin.netId) : undefined
  const microcontroller = pin?.microcontroller
  const infoTitle = microcontroller?.label ?? pin?.id ?? endpoint.pinId
  const subtitle = getPinSubtitle(microcontroller, pin?.type ?? statePin?.type)

  useLayoutEffect(() => {
    const updatePosition = () => {
      const tooltip = tooltipRef.current
      if (tooltip) setPosition(placeTooltip(tooltip, clientX, clientY))
    }
    updatePosition()
    window.addEventListener('resize', updatePosition)
    const observer = tooltipRef.current ? new ResizeObserver(updatePosition) : null
    if (tooltipRef.current) observer?.observe(tooltipRef.current)
    return () => {
      window.removeEventListener('resize', updatePosition)
      observer?.disconnect()
    }
  }, [clientX, clientY])

  if (!component) return null
  const voltage = microcontroller?.voltage

  return (
    <aside
      ref={tooltipRef}
      className="cf-pin-tooltip"
      role="status"
      aria-label={`Información del pin ${component.id}.${infoTitle}`}
      style={{
        left: position.left,
        top: position.top,
        visibility: position.ready ? 'visible' : 'hidden',
      }}
    >
      <strong className="cf-pin-tooltip__title">{infoTitle}</strong>
      <span className="cf-pin-tooltip__subtitle">{subtitle}</span>
      <span>
        {definition?.name ?? component.typeId} · {component.id}
      </span>
      {voltage && (
        <span>
          {voltage.min === voltage.max
            ? `${voltage.max} V`
            : `${voltage.min}–${voltage.max} V máximo`}
        </span>
      )}
      {Boolean(microcontroller?.capabilities.length) && (
        <span>Funciones: {microcontroller?.capabilities.slice(0, 4).join(', ')}</span>
      )}
      {microcontroller?.restrictions[0] && (
        <span className="cf-pin-tooltip__restriction">{microcontroller.restrictions[0]}</span>
      )}
      <span className="cf-pin-tooltip__connection">
        {net ? `Conectado · ${net.pins.length} terminales en la red` : 'Sin conectar'}
      </span>
    </aside>
  )
}
