import {
  COMPONENT_INDEX,
  type Component,
  connectPins,
  createEmptyProject,
  getDefaultParameters,
  type ParamValue,
  type PinEndpoint,
  type Project,
  type Rotation,
} from '@circuitforge/netlist'

export interface CircuitTemplate {
  id: string
  name: string
  summary: string
  difficulty: 'Básico' | 'Intermedio'
  badge: string
  code: string
  notes: string
  project: Project
}

function makePart(
  id: string,
  typeId: string,
  x: number,
  y: number,
  rotation: Rotation = 0,
  overrides: Record<string, ParamValue> = {},
): Component {
  const def = COMPONENT_INDEX.get(typeId)
  if (!def) throw new Error(`Unknown template component type: ${typeId}`)
  return {
    id,
    typeId,
    position: { x, y, rotation },
    pins: def.pins.map((pin) => ({ pinId: pin.id, type: pin.type, netId: null })),
    params: {
      ...getDefaultParameters(typeId),
      ...overrides,
    },
  }
}

function buildTemplateProject(
  id: string,
  name: string,
  components: Component[],
  connections: Array<[PinEndpoint, PinEndpoint]>,
  nextComponentSeq: Record<string, number>,
): Project {
  let project: Project = {
    ...createEmptyProject(id, name),
    components,
    nextComponentSeq,
  }
  for (const [a, b] of connections) {
    project = connectPins(project, a, b)
  }
  return project
}

const VOLTAGE_DIVIDER_12V = buildTemplateProject(
  'tpl-voltage-divider-12v',
  'Divisor de tensión 12 V',
  [
    makePart('V1', 'dc_source', -220, 0, 0, { voltage: 12 }),
    makePart('R1', 'resistor', -40, -60, 0, { resistance: 1000 }),
    makePart('R2', 'resistor', 120, 60, 90, { resistance: 1000 }),
    makePart('GND1', 'gnd_ref', -220, 140, 0),
  ],
  [
    [
      { componentId: 'V1', pinId: 'positive' },
      { componentId: 'R1', pinId: 'a' },
    ],
    [
      { componentId: 'R1', pinId: 'b' },
      { componentId: 'R2', pinId: 'a' },
    ],
    [
      { componentId: 'R2', pinId: 'b' },
      { componentId: 'V1', pinId: 'negative' },
    ],
    [
      { componentId: 'V1', pinId: 'negative' },
      { componentId: 'GND1', pinId: 'gnd' },
    ],
  ],
  { V: 1, R: 2, GND: 1 },
)

const LED_RESISTOR_5V = buildTemplateProject(
  'tpl-led-resistor-5v',
  'LED + resistencia limitadora 5 V',
  [
    makePart('V1', 'dc_source', -220, 0, 0, { voltage: 5 }),
    makePart('R1', 'resistor', -30, -40, 0, { resistance: 220 }),
    makePart('D1', 'led', 140, -40, 0),
    makePart('GND1', 'gnd_ref', -220, 140, 0),
  ],
  [
    [
      { componentId: 'V1', pinId: 'positive' },
      { componentId: 'R1', pinId: 'a' },
    ],
    [
      { componentId: 'R1', pinId: 'b' },
      { componentId: 'D1', pinId: 'anode' },
    ],
    [
      { componentId: 'D1', pinId: 'cathode' },
      { componentId: 'V1', pinId: 'negative' },
    ],
    [
      { componentId: 'V1', pinId: 'negative' },
      { componentId: 'GND1', pinId: 'gnd' },
    ],
  ],
  { V: 1, R: 1, D: 1, GND: 1 },
)

const SENSOR_DIVIDER_LDR = buildTemplateProject(
  'tpl-sensor-divider-ldr',
  'Divisor sensor LDR 5 V',
  [
    makePart('V1', 'dc_source', -220, 0, 0, { voltage: 5 }),
    makePart('R1', 'resistor', -40, -60, 0, { resistance: 10000 }),
    makePart('S1', 'ldr', 120, 60, 0, { lux: 120 }),
    makePart('GND1', 'gnd_ref', -220, 140, 0),
  ],
  [
    [
      { componentId: 'V1', pinId: 'positive' },
      { componentId: 'R1', pinId: 'a' },
    ],
    [
      { componentId: 'R1', pinId: 'b' },
      { componentId: 'S1', pinId: 'a' },
    ],
    [
      { componentId: 'S1', pinId: 'b' },
      { componentId: 'V1', pinId: 'negative' },
    ],
    [
      { componentId: 'V1', pinId: 'negative' },
      { componentId: 'GND1', pinId: 'gnd' },
    ],
  ],
  { V: 1, R: 1, S: 1, GND: 1 },
)

const RELAY_SPDT_SWITCH = buildTemplateProject(
  'tpl-relay-spdt-switch',
  'Conmutación con Relé SPDT',
  [
    makePart('V1', 'dc_source', -260, 0, 0, { voltage: 5 }),
    makePart('SW1', 'pushbutton', -150, 90, 0, { pressed: true }),
    makePart('K1', 'relay_spdt', -40, -20, 0, { energized: true }),
    makePart('R1', 'resistor', 140, -40, 0, { resistance: 330 }),
    makePart('D1', 'led', 270, -40, 0),
    makePart('GND1', 'gnd_ref', -260, 150, 0),
  ],
  [
    [
      { componentId: 'V1', pinId: 'positive' },
      { componentId: 'SW1', pinId: 'a' },
    ],
    [
      { componentId: 'SW1', pinId: 'b' },
      { componentId: 'K1', pinId: 'coil_a' },
    ],
    [
      { componentId: 'K1', pinId: 'coil_b' },
      { componentId: 'V1', pinId: 'negative' },
    ],
    [
      { componentId: 'V1', pinId: 'positive' },
      { componentId: 'K1', pinId: 'COM' },
    ],
    [
      { componentId: 'K1', pinId: 'NO' },
      { componentId: 'R1', pinId: 'a' },
    ],
    [
      { componentId: 'R1', pinId: 'b' },
      { componentId: 'D1', pinId: 'anode' },
    ],
    [
      { componentId: 'D1', pinId: 'cathode' },
      { componentId: 'V1', pinId: 'negative' },
    ],
    [
      { componentId: 'V1', pinId: 'negative' },
      { componentId: 'GND1', pinId: 'gnd' },
    ],
  ],
  { V: 1, SW: 1, K: 1, R: 1, D: 1, GND: 1 },
)

export const CIRCUIT_TEMPLATES: readonly CircuitTemplate[] = [
  {
    id: 'voltage-divider-12v',
    name: 'Divisor de tensión 12 V',
    summary: 'Dos resistencias de 1 kΩ en serie sobre 12 V DC para obtener 6.00 V en el nodo medio.',
    difficulty: 'Básico',
    badge: 'Analógico · DC 12 V',
    code: '// Plantilla: Divisor de tensión 12 V\n// V_out = V_in * (R2 / (R1 + R2)) = 6.00 V\n',
    notes: 'Prueba variar R1 o R2 en el Inspector y vuelve a ejecutar Simular DC [F5].',
    project: VOLTAGE_DIVIDER_12V,
  },
  {
    id: 'led-resistor-5v',
    name: 'LED + resistencia limitadora 5 V',
    summary: 'Fuente de 5 V con resistencia de 220 Ω protegiendo un LED estándar (~13.6 mA).',
    difficulty: 'Básico',
    badge: 'Optoelectrónica · 5 V',
    code: '// Plantilla: LED protegido a 5 V\n// I_LED ≈ (5 V - 2.0 V) / 220 Ω ≈ 13.6 mA\n',
    notes: 'Cumple la regla ERC V-6 al incluir resistencia limitadora en serie.',
    project: LED_RESISTOR_5V,
  },
  {
    id: 'sensor-divider-ldr',
    name: 'Divisor sensor LDR 5 V',
    summary: 'Fotorresistencia LDR en serie con R1 de 10 kΩ para convertir iluminación (lux) en voltaje.',
    difficulty: 'Intermedio',
    badge: 'Sensores · LDR',
    code: '// Plantilla: Puente sensor LDR\n// Cambia el parámetro "lux" en el Inspector para ver la caída de tensión.\n',
    notes: 'Ajusta el parámetro lux de S1 en el Inspector para simular luz diurna o penumbra.',
    project: SENSOR_DIVIDER_LDR,
  },
  {
    id: 'relay-spdt-switch',
    name: 'Conmutación con Relé SPDT',
    summary: 'Relé SPDT energizado conmutando una carga LED + 330 Ω desde el contacto normalmente abierto (NO).',
    difficulty: 'Intermedio',
    badge: 'Actuadores · Relé SPDT',
    code: '// Plantilla: Conmutación por Relé SPDT\n// Alterna "Energizado (manual)" en K1 para abrir o cerrar el contacto NO.\n',
    notes: 'Selecciona K1 y alterna "Energizado (manual)" para comprobar el cambio de estado.',
    project: RELAY_SPDT_SWITCH,
  },
]

export function findCircuitTemplate(id: string): CircuitTemplate | undefined {
  return CIRCUIT_TEMPLATES.find((template) => template.id === id)
}

/** Clona una plantilla con un ID de proyecto nuevo listo para guardar en IndexedDB. */
export function instantiateTemplateProject(template: CircuitTemplate): {
  project: Project
  code: string
  notes: string
} {
  const uniqueId = `proj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
  const clonedProject = structuredClone(template.project)
  clonedProject.id = uniqueId
  clonedProject.name = template.name
  return {
    project: clonedProject,
    code: template.code,
    notes: template.notes,
  }
}
