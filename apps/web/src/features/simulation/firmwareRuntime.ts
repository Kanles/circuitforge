export type FirmwareInstruction =
  | { type: 'write'; pin: number; high: boolean }
  | { type: 'delay'; milliseconds: number }
  | { type: 'print'; value: string }

export interface FirmwareProgram {
  pin: number
  loop: FirmwareInstruction[]
}

export interface FirmwareSerialLine {
  id: string
  timestamp: string
  value: string
  kind: 'info' | 'error'
}

export interface FirmwareRuntimeState {
  status: 'stopped' | 'running' | 'error'
  ledOn: boolean
  lines: FirmwareSerialLine[]
  error: string | null
}

export type FirmwareRuntimeAction =
  | { type: 'start' }
  | { type: 'stop' }
  | { type: 'reset' }
  | { type: 'clear' }
  | { type: 'set-led'; on: boolean }
  | { type: 'serial'; line: FirmwareSerialLine }
  | { type: 'error'; message: string }

export const FIRMWARE_SERIAL_LINE_LIMIT = 300

export const initialFirmwareRuntimeState: FirmwareRuntimeState = {
  status: 'stopped',
  ledOn: false,
  lines: [],
  error: null,
}

export const DEFAULT_BLINK_SKETCH = `const int ledPin = 13;

void setup() {
  pinMode(ledPin, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(ledPin, HIGH);
  Serial.println("LED encendido");
  delay(500);
  digitalWrite(ledPin, LOW);
  Serial.println("LED apagado");
  delay(500);
}`

export function firmwareRuntimeReducer(
  state: FirmwareRuntimeState,
  action: FirmwareRuntimeAction,
): FirmwareRuntimeState {
  switch (action.type) {
    case 'start':
      return { ...state, status: 'running', error: null }
    case 'stop':
      return { ...state, status: 'stopped', ledOn: false }
    case 'reset':
      return initialFirmwareRuntimeState
    case 'clear':
      return { ...state, lines: [] }
    case 'set-led':
      return { ...state, ledOn: action.on }
    case 'serial':
      return { ...state, lines: [...state.lines, action.line].slice(-FIRMWARE_SERIAL_LINE_LIMIT) }
    case 'error':
      return { ...state, status: 'error', error: action.message }
  }
}

export type FirmwareCompileResult =
  | { ok: true; program: FirmwareProgram }
  | { ok: false; error: string }

const CALL_PATTERN = /\b(digitalWrite|delay|Serial\.(?:print|println))\s*\(([^;]*)\)\s*;/g
const LOOP_PATTERN = /\bvoid\s+loop\s*\(\s*\)\s*\{([\s\S]*)\}/m
const OUTPUT_PIN_PATTERN = /\bpinMode\s*\(\s*(\d+)\s*,\s*OUTPUT\s*\)\s*;/
const BUILTIN_LED_PIN = 13

function normalizePinAliases(source: string): string {
  const pinAliases = new Map<string, number>([['LED_BUILTIN', BUILTIN_LED_PIN]])
  const integerConstant = /\b(?:const\s+)?(?:int|byte)\s+([A-Za-z_]\w*)\s*=\s*(\d+)\s*;/g
  for (const match of source.matchAll(integerConstant)) {
    const name = match[1]
    const value = match[2]
    if (name && value) pinAliases.set(name, Number(value))
  }
  return [...pinAliases].reduce((normalized, [name, pin]) => {
    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return normalized.replace(new RegExp(`\\b${escapedName}\\b`, 'g'), String(pin))
  }, source)
}

function parseInstruction(call: string, args: string, pin: number): FirmwareInstruction | string {
  if (call === 'digitalWrite') {
    const write = /^\s*(\d+)\s*,\s*(HIGH|LOW)\s*$/i.exec(args)
    if (!write || Number(write[1] ?? 0) !== pin) {
      return `Usa digitalWrite(${pin}, HIGH) o digitalWrite(${pin}, LOW) para controlar el LED.`
    }
    return { type: 'write', pin, high: (write[2] ?? '').toUpperCase() === 'HIGH' }
  }
  if (call === 'delay') {
    const milliseconds = Number(args.trim())
    if (!Number.isSafeInteger(milliseconds) || milliseconds < 1 || milliseconds > 60_000) {
      return 'delay() debe recibir un número entero entre 1 y 60000 milisegundos.'
    }
    return { type: 'delay', milliseconds }
  }
  const value = args.trim().replace(/^(['"])(.*)\1$/, '$2')
  if (!value || /[{};]/.test(value)) return 'Serial.print() admite texto o un valor sencillo entre paréntesis.'
  return { type: 'print', value }
}

function parseLoop(loop: string, pin: number): FirmwareCompileResult {
  const instructions: FirmwareInstruction[] = []
  let cursor = 0
  for (const match of loop.matchAll(CALL_PATTERN)) {
    const statement = match[0]
    const call = match[1]
    const args = match[2]
    if (!statement || !call || args === undefined) continue
    if (loop.slice(cursor, match.index).trim()) {
      return {
        ok: false,
        error: 'La simulación admite digitalWrite, delay y Serial.print/println dentro de loop().',
      }
    }
    cursor = (match.index ?? 0) + statement.length
    const instruction = parseInstruction(call, args, pin)
    if (typeof instruction === 'string') return { ok: false, error: instruction }
    instructions.push(instruction)
  }
  if (loop.slice(cursor).trim()) {
    return {
      ok: false,
      error:
        'La simulación solo admite digitalWrite, delay y Serial.print/println dentro de loop().',
    }
  }
  if (instructions.length === 0 || !instructions.some((item) => item.type === 'delay')) {
    return {
      ok: false,
      error: 'Añade al menos un cambio del LED y un delay() para formar el parpadeo.',
    }
  }
  return { ok: true, program: { pin, loop: instructions } }
}

/** Compiles the safe, educational subset of Arduino Blink understood by CircuitForge. */
export function compileFirmware(code: string): FirmwareCompileResult {
  const source = normalizePinAliases(code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''))
  const pinMatch = OUTPUT_PIN_PATTERN.exec(source)
  if (!pinMatch) {
    return { ok: false, error: 'Declara un pin de salida con pinMode(pin, OUTPUT) para simular el LED.' }
  }
  const loopMatch = LOOP_PATTERN.exec(source)
  if (!loopMatch) {
    return { ok: false, error: 'No encontramos loop(). Añade ahí las instrucciones que se repetirán.' }
  }
  return parseLoop(loopMatch[1] ?? '', Number(pinMatch[1] ?? 0))
}
