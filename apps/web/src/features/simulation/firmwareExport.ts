import type { Project } from '@circuitforge/netlist'
import { generateFirmwareDefines } from './firmwareBridge'

function componentSummary(project: Project): string[] {
  if (project.components.length === 0) return ['// El proyecto todavía no contiene componentes.']
  return project.components.map((component) => {
    const pinMap = component.pins
      .map((pin) => `${pin.pinId}=${pin.netId ?? 'sin conectar'}`)
      .join(', ')
    return `// ${component.id} (${component.typeId}): ${pinMap}`
  })
}

/** Creates a compilable Arduino sketch with the current MCU pin/net mapping and component inventory. */
export function generateFirmwareSketch(project: Project, firmwareCode: string): string {
  const userSketch = firmwareCode.trim()
  if (userSketch) {
    return [
      '// Código de firmware del proyecto CircuitForge.',
      '// Mapa de pines derivado de las conexiones guardadas:',
      generateFirmwareDefines(project).trimEnd(),
      '// Inventario eléctrico del circuito:',
      ...componentSummary(project),
      '',
      userSketch,
      '',
    ].join('\n')
  }
  return [
    '// Sketch inicial generado desde el circuito CircuitForge.',
    '// Revisa el mapeo y configura cada pin según la placa que uses.',
    generateFirmwareDefines(project).trimEnd(),
    '// Inventario eléctrico del circuito:',
    ...componentSummary(project),
    '',
    'void setup() {',
    '  Serial.begin(9600);',
    '  // Configura aquí los pines conectados según el componente correspondiente.',
    '}',
    '',
    'void loop() {',
    '  // Añade aquí la lógica de lectura de sensores y control de actuadores.',
    '}',
    '',
  ].join('\n')
}
