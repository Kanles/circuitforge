import type React from 'react'

export type CadTool = 'select' | 'wire' | 'probe'

export interface EditorToolRailProps {
  activeTool: CadTool
  onSelectTool: (tool: CadTool) => void
  onOpenInsert: () => void
  onRotateSelected: () => void
  canRotate: boolean
  onOpenShortcuts: () => void
}

export const EditorToolRail: React.FC<EditorToolRailProps> = ({
  activeTool,
  onSelectTool,
  onOpenInsert,
  onRotateSelected,
  canRotate,
  onOpenShortcuts,
}) => {
  return (
    <aside className="cf-tool-rail" aria-label="Herramientas CAD">
      <button
        type="button"
        className={`cf-rail-btn${activeTool === 'select' ? ' is-active' : ''}`}
        onClick={() => onSelectTool('select')}
        title="Seleccionar / Mover (V)"
        aria-label="Seleccionar (V)"
        aria-pressed={activeTool === 'select'}
      >
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M4 3l12 6-5 2-2 5-5-13z" />
        </svg>
        <span className="cf-rail-key">V</span>
      </button>

      <button
        type="button"
        className={`cf-rail-btn${activeTool === 'wire' ? ' is-active' : ''}`}
        onClick={() => onSelectTool('wire')}
        title="Cablear terminales (W)"
        aria-label="Cablear (W)"
        aria-pressed={activeTool === 'wire'}
      >
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="4.5" cy="14.5" r="2" />
          <circle cx="15.5" cy="5.5" r="2" />
          <path d="M6.5 14.5H10v-9h3.5" />
        </svg>
        <span className="cf-rail-key">W</span>
      </button>

      <button
        type="button"
        className={`cf-rail-btn${activeTool === 'probe' ? ' is-active' : ''}`}
        onClick={() => onSelectTool('probe')}
        title="Sonda de tensión/corriente (P)"
        aria-label="Sonda (P)"
        aria-pressed={activeTool === 'probe'}
      >
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M14 3l3 3-9 9-4 1 1-4 9-9z" />
        </svg>
        <span className="cf-rail-key">P</span>
      </button>

      <div className="cf-rail-divider" aria-hidden="true" />

      <button
        type="button"
        className="cf-rail-btn"
        onClick={onOpenInsert}
        title="Insertar componente (A / Ctrl+K)"
        aria-label="Insertar componente (A)"
      >
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M10 4v12M4 10h12" />
        </svg>
        <span className="cf-rail-key">A</span>
      </button>

      <button
        type="button"
        className="cf-rail-btn"
        onClick={onRotateSelected}
        disabled={!canRotate}
        title="Rotar componente seleccionado (R)"
        aria-label="Rotar (R)"
      >
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M16 10a6 6 0 1 1-1.7-4.2" />
          <path d="M16 3v4h-4" />
        </svg>
        <span className="cf-rail-key">R</span>
      </button>

      <div className="cf-rail-spacer" />

      <button
        type="button"
        className="cf-rail-btn"
        onClick={onOpenShortcuts}
        title="Atajos de teclado (?)"
        aria-label="Atajos de teclado (?)"
      >
        <span style={{ fontWeight: 700, fontSize: 13 }}>?</span>
      </button>
    </aside>
  )
}
