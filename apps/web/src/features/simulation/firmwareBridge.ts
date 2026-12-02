import type { Component, Project } from '@circuitforge/netlist'
import { COMPONENT_INDEX } from '@circuitforge/netlist'

const MCU_TYPES = new Set(['arduino_uno', 'esp32', 'esp32_devkitc_v4', 'arduino_nano', 'raspberry_pi_pico'])

function formatPinDefine(mcu: Component, pinId: string, netId: string, project: Project): string {
  const net = project.nets.find((n) => n.id === netId)
  const peers = (net?.pins ?? [])
    .filter((p) => !(p.componentId === mcu.id && p.pinId === pinId))
    .map((p) => `${p.componentId}.${p.pinId}`)
  const safeName = `${mcu.id}_${pinId}`.replace(/[^a-zA-Z0-9_]/g, '_').toUpperCase()
  const pinDefinition = COMPONENT_INDEX.get(mcu.typeId)?.pins.find((pin) => pin.id === pinId)
  const legacyArduinoDigitalPin = mcu.typeId === 'arduino_uno' ? /^D(\d+)$/.exec(pinId)?.[1] : undefined
  const pinValue =
    pinDefinition?.microcontroller?.gpioNumber ?? legacyArduinoDigitalPin ??
    `"${pinDefinition?.microcontroller?.label ?? pinId}"`
  const comment = peers.length ? ` // -> ${peers.join(', ')}` : ''
  return `#define PIN_${safeName} ${pinValue}${comment}`
}

function appendMcuLines(mcu: Component, project: Project, lines: string[]): void {
  lines.push(`// --- ${mcu.id} (${mcu.typeId}) ---`)
  const connectedPins = mcu.pins.filter((pin): pin is typeof pin & { netId: string } =>
    Boolean(pin.netId),
  )
  if (connectedPins.length === 0) {
    lines.push(`// ${mcu.id} aún no tiene pines conectados a redes externas.`)
    return
  }
  for (const pin of connectedPins) {
    lines.push(formatPinDefine(mcu, pin.pinId, pin.netId, project))
  }
}

/** Generates C++ `#define` directives from MCU pins connected to active nets. */
export function generateFirmwareDefines(project: Project): string {
  const mcus = project.components.filter((c) => MCU_TYPES.has(c.typeId))
  if (mcus.length === 0) {
    return '// No hay microcontroladores (Arduino / ESP32 / Pico) en el circuito.\n'
  }
  const lines: string[] = ['// Mapeo automático generado desde el netlist de CircuitForge']
  for (const mcu of mcus) {
    appendMcuLines(mcu, project, lines)
  }
  return `${lines.join('\n')}\n`
}
