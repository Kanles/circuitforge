import {
  COMPONENT_INDEX,
  type Component,
  type PinEndpoint,
  type PinType,
  type Project,
} from '@circuitforge/netlist'

const PIN_LABELS: Readonly<Record<string, string>> = {
  a: 'Terminal A',
  b: 'Terminal B',
  anode: 'Ánodo',
  cathode: 'Cátodo',
  positive: 'Positivo (+)',
  negative: 'Negativo (−)',
  gnd: 'Tierra',
  GND: 'Tierra',
  vcc: 'Alimentación',
  VCC: 'Alimentación',
  wiper: 'Cursor',
  base: 'Base',
  collector: 'Colector',
  emitter: 'Emisor',
  gate: 'Compuerta',
  drain: 'Drenador',
  source: 'Fuente',
  common: 'Común',
  common1: 'Común 1',
  common2: 'Común 2',
  coil_a: 'Bobina A',
  coil_b: 'Bobina B',
  com: 'Común',
  no: 'Normalmente abierto',
  nc: 'Normalmente cerrado',
  signal: 'Señal',
  out: 'Salida',
  in: 'Entrada',
}

const PIN_TYPE_LABELS: Readonly<Record<PinType, string>> = {
  passive: 'Pasivo',
  power: 'Alimentación',
  gnd: 'Tierra',
  digital: 'Digital',
  analog: 'Analógico',
  pwm: 'PWM',
  i2c_sda: 'Datos I2C',
  i2c_scl: 'Reloj I2C',
  spi_mosi: 'SPI Salida',
  spi_miso: 'SPI Entrada',
  spi_sck: 'SPI Reloj',
  uart_tx: 'UART Transmisión',
  uart_rx: 'UART Recepción',
}

const RAIL_LABELS: Readonly<Record<string, string>> = {
  rail_top_positive: 'Riel superior +',
  rail_top_negative: 'Riel superior −',
  rail_bottom_positive: 'Riel inferior +',
  rail_bottom_negative: 'Riel inferior −',
}

export function formatComponentName(
  component: Pick<Component, 'id' | 'typeId'> | undefined,
  fallbackId?: string,
): string {
  if (!component) return fallbackId ?? 'Componente'
  return COMPONENT_INDEX.get(component.typeId)?.name ?? fallbackId ?? component.id
}

export function formatPinLabel(pinId: string): string {
  if (Object.hasOwn(PIN_LABELS, pinId)) return PIN_LABELS[pinId] ?? pinId

  const railMatch = /^(rail_(?:top|bottom)_(?:positive|negative))_(\d+)$/.exec(pinId)
  if (railMatch) {
    const railName = RAIL_LABELS[railMatch[1] ?? ''] ?? 'Riel'
    return `${railName}, col. ${railMatch[2]}`
  }

  const gridMatch = /^([a-j])(\d+)$/.exec(pinId)
  if (gridMatch) {
    return `Fila ${(gridMatch[1] ?? '').toUpperCase()}, col. ${gridMatch[2]}`
  }

  return pinId
}

export function formatPinTypeLabel(type: PinType): string {
  return PIN_TYPE_LABELS[type] ?? type
}

export function formatEndpointLabel(project: Project | null, endpoint: PinEndpoint): string {
  const comp = project?.components.find((c) => c.id === endpoint.componentId)
  const compName = formatComponentName(comp, endpoint.componentId)
  return `${compName} (${formatPinLabel(endpoint.pinId)})`
}
