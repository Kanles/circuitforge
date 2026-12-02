import { CIRCUIT_TEMPLATES } from '@/core/templates'

export interface LessonDefinition {
  id: string
  title: string
  topic: string
  difficulty: 'Básico' | 'Intermedio'
  description: string
  templateId: string
  expectedSerial: string
  completionHint: string
}

export const LESSONS: readonly LessonDefinition[] = [
  {
    id: 'blink-led',
    title: 'Primer LED parpadeante',
    topic: 'Código y salidas digitales',
    difficulty: 'Básico',
    description:
      'Ejecuta un sketch Blink, observa el LED virtual y lee sus mensajes en el monitor serial.',
    templateId: 'led-resistor-5v',
    expectedSerial: 'LED encendido',
    completionHint: 'Ejecuta el ejemplo Blink en el panel de firmware y observa «LED encendido».',
  },
  {
    id: 'ohms-law',
    title: 'Ley de Ohm en un divisor',
    topic: 'Voltaje, corriente y resistencia',
    difficulty: 'Básico',
    description:
      'Relaciona dos resistencias en serie y comprueba el voltaje del nodo medio con el solver DC.',
    templateId: 'voltage-divider-12v',
    expectedSerial: '',
    completionHint:
      'Simula el circuito: el nodo medio debe medir aproximadamente 6 V y no tener errores ERC.',
  },
  {
    id: 'light-sensor',
    title: 'Leer un sensor de luz',
    topic: 'Sensores analógicos',
    difficulty: 'Básico',
    description:
      'Convierte el cambio de resistencia de una LDR en una tensión medible mediante un divisor.',
    templateId: 'sensor-divider-ldr',
    expectedSerial: '',
    completionHint: 'Simula el divisor y confirma un resultado DC válido sin errores ERC.',
  },
  {
    id: 'led-protection',
    title: 'Proteger un LED con resistencia',
    topic: 'Polaridad y corriente segura',
    difficulty: 'Básico',
    description:
      'Observa por qué una resistencia en serie limita la corriente del LED y evita sobrecorriente.',
    templateId: 'led-resistor-5v',
    expectedSerial: '',
    completionHint:
      'Simula el circuito y verifica que la rama del LED queda bajo 20 mA sin errores ERC.',
  },
  {
    id: 'relay-control',
    title: 'Conmutar una carga con relé',
    topic: 'Actuadores y contactos',
    difficulty: 'Intermedio',
    description:
      'Sigue la ruta de una carga LED a través del contacto normalmente abierto de un relé.',
    templateId: 'relay-spdt-switch',
    expectedSerial: '',
    completionHint: 'Simula el circuito con K1 energizado y revisa que no aparezcan errores ERC.',
  },
]

export function getLessonTemplate(lessonId: string) {
  const lesson = LESSONS.find((item) => item.id === lessonId)
  return lesson
    ? CIRCUIT_TEMPLATES.find((template) => template.id === lesson.templateId)
    : undefined
}
