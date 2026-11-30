import { BREADBOARD_TYPE_ID, COMPONENT_INDEX, type Project } from '@circuitforge/netlist'
import type React from 'react'
import { formatEndpointLabel } from '@/features/nexo/spanishLabels'

export interface EditorOutlinerProps {
  project: Project | null
  selectedId: string | null
  onSelectComponent: (id: string) => void
  onFocusComponent: (id: string) => void
}

export const EditorOutliner: React.FC<EditorOutlinerProps> = ({
  project,
  selectedId,
  onSelectComponent,
  onFocusComponent,
}) => {
  if (!project) return null

  const boards = project.components.filter((c) => c.typeId === BREADBOARD_TYPE_ID)
  const parts = project.components.filter((c) => c.typeId !== BREADBOARD_TYPE_ID)

  return (
    <section className="cf-outliner" aria-label="Árbol del circuito">
      <div className="cf-outliner-section">
        <div className="cf-outliner-heading">
          <span>Placas</span>
          <span className="cf-outliner-count">{boards.length}</span>
        </div>
        {boards.length === 0 ? (
          <p className="cf-outliner-empty">Sin protoboards en escena</p>
        ) : (
          <ul className="cf-outliner-list">
            {boards.map((board, index) => (
              <li key={board.id}>
                <button
                  type="button"
                  className={`cf-outliner-row${selectedId === board.id ? ' is-selected' : ''}`}
                  aria-pressed={selectedId === board.id}
                  onClick={() => onSelectComponent(board.id)}
                >
                  <span className="cf-outliner-name">
                    {boards.length > 1 ? `Protoboard ${index + 1}` : 'Protoboard'}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="cf-outliner-section">
        <div className="cf-outliner-heading">
          <span>Piezas</span>
          <span className="cf-outliner-count">{parts.length}</span>
        </div>
        {parts.length === 0 ? (
          <p className="cf-outliner-empty">Añade piezas desde el Catálogo o Ctrl+K</p>
        ) : (
          <ul className="cf-outliner-list">
            {parts.map((part) => {
              const def = COMPONENT_INDEX.get(part.typeId)
              const isSelected = selectedId === part.id
              return (
                <li key={part.id} className="cf-outliner-item-wrap">
                  <button
                    type="button"
                    className={`cf-outliner-row${isSelected ? ' is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => onSelectComponent(part.id)}
                  >
                    <span className="cf-outliner-name">{def?.name ?? part.typeId}</span>
                  </button>
                  <button
                    type="button"
                    className="cf-outliner-focus"
                    title="Encuadrar en 3D (F)"
                    aria-label={`Encuadrar ${part.id}`}
                    onClick={() => {
                      onSelectComponent(part.id)
                      onFocusComponent(part.id)
                    }}
                  >
                    F
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="cf-outliner-section">
        <div className="cf-outliner-heading">
          <span>Redes (Nets)</span>
          <span className="cf-outliner-count">{project.nets.length}</span>
        </div>
        {project.nets.length === 0 ? (
          <p className="cf-outliner-empty">Sin conexiones activas</p>
        ) : (
          <ul className="cf-outliner-list">
            {project.nets.map((net, index) => (
              <li key={net.id}>
                <div className="cf-outliner-net">
                  <span className="cf-outliner-id">Red {index + 1}</span>
                  <span className="cf-outliner-name">
                    {net.pins.map((p) => formatEndpointLabel(project, p)).join(' ↔ ')}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
