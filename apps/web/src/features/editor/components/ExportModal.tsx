import type { Project } from '@circuitforge/netlist'
import { exportBomCsv, exportSpiceNetlist } from '@circuitforge/solver'
import type React from 'react'
import { useEffect, useMemo, useState } from 'react'
import { createProjectBundle } from '@/core/projectRepository'
import { generateFirmwareSketch } from '@/features/simulation/firmwareExport'

export interface ExportModalProps {
  open: boolean
  onClose: () => void
  project: Project
  firmwareCode: string
  notes: string
}

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onClose,
  project,
  firmwareCode,
  notes,
}) => {
  const [tab, setTab] = useState<'cir' | 'bom' | 'ino' | 'json'>('cir')
  const [copyMessage, setCopyMessage] = useState('')

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  const previewText = useMemo(() => {
    if (!open) return ''
    if (tab === 'cir') return exportSpiceNetlist(project).netlist
    if (tab === 'bom') return exportBomCsv(project)
    if (tab === 'ino') return generateFirmwareSketch(project, firmwareCode)
    return JSON.stringify(createProjectBundle(project, firmwareCode, notes), null, 2)
  }, [open, tab, project, firmwareCode, notes])

  if (!open) return null

  const slug =
    project.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '') || 'circuito'

  return (
    <div
      className="cf-cmdk-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Exportar proyecto de ingeniería"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="cf-shortcuts-panel" style={{ width: 'min(720px, 94vw)' }}>
        <div className="cf-shortcuts-head">
          <h2>Exportar ingeniería ({project.name})</h2>
          <button type="button" className="nx-button" onClick={onClose}>
            Cerrar
          </button>
        </div>

        <div className="cf-dock-tabs" style={{ padding: '0 0 10px', borderBottom: 0 }}>
          <button
            type="button"
            className={`cf-dock-tab${tab === 'ino' ? ' is-active' : ''}`}
            onClick={() => setTab('ino')}
          >
            Código Arduino (.ino)
          </button>
          <button
            type="button"
            className={`cf-dock-tab${tab === 'cir' ? ' is-active' : ''}`}
            onClick={() => setTab('cir')}
          >
            SPICE (.cir)
          </button>
          <button
            type="button"
            className={`cf-dock-tab${tab === 'bom' ? ' is-active' : ''}`}
            onClick={() => setTab('bom')}
          >
            Lista de materiales (.csv)
          </button>
          <button
            type="button"
            className={`cf-dock-tab${tab === 'json' ? ' is-active' : ''}`}
            onClick={() => setTab('json')}
          >
            Bundle (.circuitforge.json)
          </button>
        </div>

        <pre
          style={{
            margin: 0,
            padding: '12px',
            borderRadius: '8px',
            background: '#0f172a',
            color: '#e2e8f0',
            fontSize: '12px',
            maxHeight: '300px',
            overflow: 'auto',
          }}
        >
          {previewText}
        </pre>

        {copyMessage && <p role="status">{copyMessage}</p>}
        <div className="nx-page-actions" style={{ marginTop: '12px', justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="nx-button nx-button-secondary"
            onClick={() => {
              void (async () => {
                try {
                  if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
                  await navigator.clipboard.writeText(previewText)
                  setCopyMessage('Contenido copiado al portapapeles.')
                } catch {
                  setCopyMessage(
                    'No se pudo copiar. Selecciona y copia el contenido de la vista previa.',
                  )
                }
              })()
            }}
          >
            Copiar contenido
          </button>
          <button
            type="button"
            className="nx-button nx-button-primary"
            onClick={() => {
              if (tab === 'cir')
                downloadText(`${slug}.cir`, previewText, 'text/plain;charset=utf-8')
              else if (tab === 'bom')
                downloadText(`${slug}-bom.csv`, previewText, 'text/csv;charset=utf-8')
              else if (tab === 'ino')
                downloadText(`${slug}.ino`, previewText, 'text/x-c++src;charset=utf-8')
              else downloadText(`${slug}.circuitforge.json`, previewText, 'application/json')
            }}
          >
            Descargar{' '}
            {tab === 'cir'
              ? '.cir'
              : tab === 'bom'
                ? '.csv'
                : tab === 'ino'
                  ? '.ino'
                  : '.circuitforge.json'}
          </button>
        </div>
      </div>
    </div>
  )
}
