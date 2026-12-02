import { useEffect, useMemo, useReducer, useRef } from 'react'
import {
  compileFirmware,
  DEFAULT_BLINK_SKETCH,
  firmwareRuntimeReducer,
  initialFirmwareRuntimeState,
} from './firmwareRuntime'
import './FirmwareConsole.css'

function elapsedTime(startedAt: number): string {
  return ((Date.now() - startedAt) / 1000).toFixed(3).padStart(6, '0')
}

export function FirmwareConsole({
  code,
  onUseExample,
  onSerialOutput,
}: {
  code: string
  onUseExample: (example: string) => void
  onSerialOutput: (line: string) => void
}) {
  const [runtime, dispatch] = useReducer(firmwareRuntimeReducer, initialFirmwareRuntimeState)
  const program = useMemo(() => compileFirmware(code), [code])
  const cursorRef = useRef(0)
  const startedAtRef = useRef(0)
  const outputRef = useRef<HTMLOListElement>(null)

  useEffect(() => {
    if (runtime.status !== 'running' || !program.ok) return
    let timer: number | undefined
    let cancelled = false
    const advance = () => {
      if (cancelled) return
      const instructions = program.program.loop
      while (!cancelled) {
        const instruction = instructions[cursorRef.current % instructions.length]
        cursorRef.current += 1
        if (!instruction) return
        if (instruction.type === 'write') {
          dispatch({ type: 'set-led', on: instruction.high })
          continue
        }
        if (instruction.type === 'print') {
          onSerialOutput(instruction.value)
          dispatch({
            type: 'serial',
            line: {
              timestamp: elapsedTime(startedAtRef.current),
              id: `${Date.now()}-${cursorRef.current}`,
              value: instruction.value,
              kind: 'info',
            },
          })
          continue
        }
        timer = window.setTimeout(advance, instruction.milliseconds)
        return
      }
    }
    advance()
    return () => {
      cancelled = true
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [runtime.status, program, onSerialOutput])

  // biome-ignore lint/correctness/useExhaustiveDependencies: the rendered line count triggers scroll after the list commits.
  useEffect(() => {
    const output = outputRef.current
    if (output) output.scrollTop = output.scrollHeight
  }, [runtime.lines.length])

  const start = () => {
    if (!program.ok) {
      dispatch({ type: 'error', message: program.error })
      onSerialOutput(program.error)
      dispatch({
        type: 'serial',
        line: {
          id: `${Date.now()}-error`,
          timestamp: elapsedTime(Date.now()),
          value: program.error,
          kind: 'error',
        },
      })
      return
    }
    cursorRef.current = 0
    startedAtRef.current = Date.now()
    dispatch({ type: 'start' })
  }

  return (
    <section className="cf-firmware-console" aria-label="Simulador de firmware y monitor serial">
      <header className="cf-firmware-console__header">
        <div>
          <h3>Simulación del firmware</h3>
          <p>Interpreta pinMode, digitalWrite, delay y Serial.print/println.</p>
        </div>
        <span className="cf-firmware-console__status" data-state={runtime.status} role="status">
          {runtime.status === 'running'
            ? 'Recibiendo datos'
            : runtime.status === 'error'
              ? 'Error'
              : 'Detenido'}
        </span>
      </header>
      <div className="cf-firmware-console__controls">
        {runtime.status === 'running' ? (
          <button type="button" onClick={() => dispatch({ type: 'stop' })}>
            Detener
          </button>
        ) : (
          <button type="button" className="is-primary" onClick={start}>
            Ejecutar sketch
          </button>
        )}
        <button type="button" onClick={() => dispatch({ type: 'reset' })}>
          Reiniciar
        </button>
        <button type="button" onClick={() => dispatch({ type: 'clear' })}>
          Limpiar monitor
        </button>
        {!program.ok && (
          <button type="button" onClick={() => onUseExample(DEFAULT_BLINK_SKETCH)}>
            Cargar ejemplo Blink
          </button>
        )}
        <span className="cf-firmware-console__led" data-on={runtime.ledOn}>
          <span aria-hidden="true" /> LED D{program.ok ? program.program.pin : '—'}:{' '}
          {runtime.ledOn ? 'encendido' : 'apagado'}
        </span>
      </div>
      {runtime.error && (
        <p className="cf-firmware-console__error" role="alert">
          {runtime.error}
        </p>
      )}
      <section className="cf-firmware-console__output" aria-label="Monitor serial">
        <div className="cf-firmware-console__output-title">Monitor serial</div>
        <ol ref={outputRef}>
          {runtime.lines.map((line) => (
            <li key={line.id} data-kind={line.kind}>
              <time>{line.timestamp}s</time>
              <span>{line.value}</span>
            </li>
          ))}
          {runtime.lines.length === 0 && (
            <li className="is-empty">La salida de Serial aparecerá aquí.</li>
          )}
        </ol>
      </section>
    </section>
  )
}
