import { useMemo, useRef, useState } from 'react'
import './FirmwareCodeEditor.css'

const TOKEN_PATTERN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(?:void|const|int|byte|long|float|bool|HIGH|LOW|OUTPUT|INPUT|INPUT_PULLUP|true|false)\b|\b(?:pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay|delayMicroseconds|Serial\.(?:begin|print|println))\b(?=\s*\()|\b\d+(?:\.\d+)?\b/g

export interface FirmwareToken {
  id: string
  text: string
  kind: 'comment' | 'string' | 'keyword' | 'function' | 'number' | 'plain'
}

const KEYWORDS = new Set([
  'void',
  'const',
  'int',
  'byte',
  'long',
  'float',
  'bool',
  'HIGH',
  'LOW',
  'OUTPUT',
  'INPUT',
  'INPUT_PULLUP',
  'true',
  'false',
])
const FUNCTIONS =
  /^(?:pinMode|digitalWrite|digitalRead|analogRead|analogWrite|delay|delayMicroseconds|Serial\.)/
const NUMBER = /^\d+(?:\.\d+)?$/

function classifyToken(token: string, comment: boolean, string: boolean): FirmwareToken['kind'] {
  if (comment) return 'comment'
  if (string) return 'string'
  if (KEYWORDS.has(token)) return 'keyword'
  if (FUNCTIONS.test(token)) return 'function'
  if (NUMBER.test(token)) return 'number'
  return 'plain'
}

export function tokenizeFirmware(source: string): FirmwareToken[] {
  const tokens: FirmwareToken[] = []
  let cursor = 0
  for (const match of source.matchAll(TOKEN_PATTERN)) {
    const index = match.index ?? 0
    if (index > cursor) {
      const text = source.slice(cursor, index)
      tokens.push({ id: `${cursor}-${text}`, text, kind: 'plain' })
    }
    const token = match[0]
    tokens.push({
      id: `${index}-${token}`,
      text: token,
      kind: classifyToken(token, Boolean(match[1]), Boolean(match[2])),
    })
    cursor = index + token.length
  }
  if (cursor < source.length) {
    const text = source.slice(cursor)
    tokens.push({ id: `${cursor}-${text}`, text, kind: 'plain' })
  }
  return tokens
}

export function FirmwareCodeEditor({
  code,
  onChange,
}: {
  code: string
  onChange: (code: string) => void
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [scrollTop, setScrollTop] = useState(0)
  const tokens = useMemo(() => tokenizeFirmware(code), [code])
  const lineCount = Math.max(1, code.split('\n').length)
  return (
    <div className="cf-code-editor">
      <div
        className="cf-code-editor__gutter"
        aria-hidden="true"
        style={{ transform: `translateY(-${scrollTop}px)` }}
      >
        {Array.from({ length: lineCount }, (_, index) => String(index + 1)).map((line) => (
          <span key={line}>{line}</span>
        ))}
      </div>
      <div className="cf-code-editor__surface">
        <pre
          className="cf-code-editor__highlight"
          aria-hidden="true"
          style={{ transform: `translateY(-${scrollTop}px)` }}
        >
          {tokens.map((token) => (
            <span className={`is-${token.kind}`} key={token.id}>
              {token.text}
            </span>
          ))}
          {'\n'}
        </pre>
        <textarea
          ref={textareaRef}
          className="nx-code-textarea cf-code-editor__input"
          aria-label="Código fuente C++ de firmware"
          value={code}
          onChange={(event) => onChange(event.target.value)}
          onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
          placeholder="// Escribe aquí el sketch de Arduino o ESP32..."
          spellCheck={false}
          wrap="off"
        />
      </div>
    </div>
  )
}
