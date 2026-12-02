import { describe, expect, it } from 'vitest'
import {
  compileFirmware,
  DEFAULT_BLINK_SKETCH,
  firmwareRuntimeReducer,
  initialFirmwareRuntimeState,
} from './firmwareRuntime'

const BLINK = `
const int ledPin = 13;
void setup() { pinMode(13, OUTPUT); Serial.begin(9600); }
void loop() {
  digitalWrite(13, HIGH);
  Serial.println("LED encendido");
  delay(1000);
  digitalWrite(13, LOW);
  Serial.println("LED apagado");
  delay(1000);
}`

describe('compileFirmware', () => {
  it('provides a runnable Blink sketch for new users', () => {
    expect(compileFirmware(DEFAULT_BLINK_SKETCH).ok).toBe(true)
  })

  it('compiles the supported Arduino blink and serial subset', () => {
    const result = compileFirmware(BLINK)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.program.pin).toBe(13)
      expect(result.program.loop).toEqual([
        { type: 'write', pin: 13, high: true },
        { type: 'print', value: 'LED encendido' },
        { type: 'delay', milliseconds: 1000 },
        { type: 'write', pin: 13, high: false },
        { type: 'print', value: 'LED apagado' },
        { type: 'delay', milliseconds: 1000 },
      ])
    }
  })

  it('supports a named ledPin constant and LED_BUILTIN', () => {
    const standard = BLINK.replace('const int ledPin = 13;', 'const int ledPin = 13;')
      .replaceAll('pinMode(13', 'pinMode(ledPin')
      .replaceAll('digitalWrite(13', 'digitalWrite(ledPin')
    expect(compileFirmware(standard).ok).toBe(true)
    expect(compileFirmware(BLINK.replaceAll('(13,', '(LED_BUILTIN,')).ok).toBe(true)
  })

  it('ignores comments and rejects unsupported statements with a helpful message', () => {
    expect(compileFirmware(`${BLINK}\n// digitalWrite(8, HIGH);`).ok).toBe(true)
    const result = compileFirmware('void loop() { analogRead(A0); }')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toContain('pinMode')
  })

  it('rejects writes to a pin other than the configured output', () => {
    const result = compileFirmware(BLINK.replaceAll('digitalWrite(13', 'digitalWrite(12'))
    expect(result.ok).toBe(false)
  })
})

describe('firmwareRuntimeReducer', () => {
  it('moves through stopped, running, stopped and reset states', () => {
    const running = firmwareRuntimeReducer(initialFirmwareRuntimeState, { type: 'start' })
    expect(running.status).toBe('running')
    expect(firmwareRuntimeReducer(running, { type: 'stop' }).status).toBe('stopped')
    expect(firmwareRuntimeReducer(running, { type: 'reset' })).toEqual(initialFirmwareRuntimeState)
  })

  it('retains LED feedback and bounded serial output', () => {
    const led = firmwareRuntimeReducer(initialFirmwareRuntimeState, { type: 'set-led', on: true })
    expect(led.ledOn).toBe(true)
    const withLine = firmwareRuntimeReducer(led, {
      type: 'serial',
      line: { id: 'line-1', timestamp: '00:00:01.000', value: 'LED encendido', kind: 'info' },
    })
    expect(withLine.lines[0]?.value).toBe('LED encendido')
    expect(withLine.lines[0]?.timestamp).toBe('00:00:01.000')
    let output = withLine
    for (let index = 0; index < 305; index += 1) {
      output = firmwareRuntimeReducer(output, {
        type: 'serial',
        line: {
          id: `line-${index + 2}`,
          timestamp: `00:00:${String(index).padStart(2, '0')}.000`,
          value: `línea ${index}`,
          kind: 'info',
        },
      })
    }
    expect(output.lines).toHaveLength(300)
    expect(output.lines[0]?.value).toBe('línea 5')
    expect(firmwareRuntimeReducer(output, { type: 'clear' }).lines).toEqual([])
  })

  it('announces a supported interpreter error state', () => {
    const state = firmwareRuntimeReducer(initialFirmwareRuntimeState, {
      type: 'error',
      message: 'Añade delay().',
    })
    expect(state.status).toBe('error')
    expect(state.error).toBe('Añade delay().')
  })
})
