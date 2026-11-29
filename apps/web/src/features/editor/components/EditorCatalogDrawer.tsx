/**
 * @circuitforge/web — Cajón lateral del catálogo de piezas (Apple HIG & Emil Design Eng).
 */

import React, { useState } from 'react'
import type { Category, Project } from '@circuitforge/netlist'
import { ComponentPreview } from '@/features/nexo/ComponentPreview'
import { isEditableType } from '@/features/nexo/capabilities'
import { CATALOG, CATEGORIES, CATEGORY_LABELS, type CatalogFixture } from '@/lib/fixtures/components'
import { EditorOutliner } from './EditorOutliner'

export interface EditorCatalogDrawerProps {
  catalogOpen: boolean
  onClose: () => void
  catalogRef: React.RefObject<HTMLElement | null>
  query: string
  onQueryChange: (query: string) => void
  category: Category | 'all'
  onCategoryChange: (category: Category | 'all') => void
  catalog: readonly CatalogFixture[]
  onSelectCatalogPart: (typeId: string) => void
  onStartPlacement: (typeId: string) => void
  inspectedTypeId?: string | null | undefined
  placingTypeId?: string | null | undefined
  draggingTypeId?: string | null | undefined
  onCatalogDragStart?: ((typeId: string) => void) | undefined
  onCatalogDragEnd?: (() => void) | undefined
  windowWidth: number
  project?: Project | null | undefined
  selectedId?: string | null | undefined
  onSelectComponent?: ((id: string) => void) | undefined
  onFocusComponent?: ((id: string) => void) | undefined
}

const EditorCatalogDrawerComponent: React.FC<EditorCatalogDrawerProps> = ({
  catalogOpen,
  onClose,
  catalogRef,
  query,
  onQueryChange,
  category,
  onCategoryChange,
  catalog,
  onSelectCatalogPart,
  onStartPlacement,
  inspectedTypeId,
  placingTypeId,
  draggingTypeId,
  onCatalogDragStart,
  onCatalogDragEnd,
  windowWidth,
  project,
  selectedId,
  onSelectComponent,
  onFocusComponent,
}) => {
  const [activeTab, setActiveTab] = useState<'catalog' | 'outliner'>('catalog')
  const countByType = new Map<string, number>()
  for (const comp of project?.components ?? []) {
    countByType.set(comp.typeId, (countByType.get(comp.typeId) ?? 0) + 1)
  }

  return (
    <aside
      id="editor-catalog"
      ref={catalogRef as React.RefObject<HTMLElement>}
      tabIndex={-1}
      className="nx-editor-catalog cf-left-dock"
      data-open={catalogOpen}
      hidden={!catalogOpen}
      aria-hidden={!catalogOpen}
      aria-label="Catálogo y Outliner"
      onBlur={(event) => {
        if (windowWidth <= 650 && !event.currentTarget.contains(event.relatedTarget)) {
          onClose()
        }
      }}
    >
      <div className="cf-dock-tabs">
        <div role="tablist" aria-label="Vistas del panel izquierdo" style={{ display: 'flex', flex: 1, gap: '4px', minWidth: 0 }}>
          <button
            id="tab-catalog"
            type="button"
            role="tab"
            aria-selected={activeTab === 'catalog'}
            aria-controls="panel-catalog"
            className={`cf-dock-tab${activeTab === 'catalog' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('catalog')}
          >
            Catálogo
          </button>
          <button
            id="tab-outliner"
            type="button"
            role="tab"
            aria-selected={activeTab === 'outliner'}
            aria-controls="panel-outliner"
            className={`cf-dock-tab${activeTab === 'outliner' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('outliner')}
          >
            Outliner ({project?.components.length ?? 0})
          </button>
        </div>
        <button
          type="button"
          className="nx-catalog-close cf-dock-close"
          aria-label="Ocultar panel izquierdo"
          onClick={onClose}
        >
          ×
        </button>
      </div>

      {activeTab === 'outliner' ? (
        <div
          id="panel-outliner"
          role="tabpanel"
          aria-labelledby="tab-outliner"
          style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}
        >
          <EditorOutliner
            project={project ?? null}
            selectedId={selectedId ?? null}
            onSelectComponent={(id) => onSelectComponent?.(id)}
            onFocusComponent={(id) => onFocusComponent?.(id)}
          />
        </div>
      ) : (
        <div
          id="panel-catalog"
          role="tabpanel"
          aria-labelledby="tab-catalog"
          style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}
        >
          <div className="nx-palette-header cf-palette-compact-head">
            <input
              id="editor-piece-search"
              className="nx-input cf-compact-search"
              type="search"
              aria-label="Buscar componente en catálogo"
              placeholder="Buscar pieza (resistor, led, esp32)…"
              autoCapitalize="none"
              enterKeyHint="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
            />

            <div className="cf-cat-select-row">
              <select
                id="editor-piece-category"
                className="nx-input cf-compact-select"
                aria-label="Filtrar por categoría"
                value={category}
                style={{ colorScheme: 'light' }}
                onChange={(e) => onCategoryChange(e.target.value as Category | 'all')}
              >
                <option value="all">
                  Todas las categorías ({CATALOG.filter((p) => isEditableType(p.typeId)).length})
                </option>
                {CATEGORIES.filter((item) =>
                  CATALOG.some((part) => part.category === item && isEditableType(part.typeId)),
                ).map((item) => (
                  <option key={item} value={item}>
                    {CATEGORY_LABELS[item]}
                  </option>
                ))}
              </select>
              <span className="cf-cat-count" role="status">
                {catalog.length}
              </span>
            </div>
          </div>

          <div className="nx-palette-list cf-compact-list">
            {catalog.length === 0 ? (
              <div className="nx-palette-empty" role="status">
                <p>Sin coincidencias.</p>
                <button
                  type="button"
                  className="nx-button nx-button-secondary nx-palette-reset"
                  onClick={() => {
                    onQueryChange('')
                    onCategoryChange('all')
                  }}
                >
                  Restablecer
                </button>
              </div>
            ) : (
              catalog.map((part) => {
                const isSelected = inspectedTypeId === part.typeId
                const isPlacing = placingTypeId === part.typeId
                const isDragging = draggingTypeId === part.typeId
                const placedCount = countByType.get(part.typeId) ?? 0
                const rowClasses = [
                  'cf-catalog-row',
                  isSelected ? 'is-selected' : '',
                  isPlacing ? 'is-placing' : '',
                  isDragging ? 'is-dragging' : '',
                ]
                  .filter(Boolean)
                  .join(' ')

                return (
                  <div key={part.typeId} className={rowClasses}>
                    <button
                      type="button"
                      className="cf-row-info"
                      aria-pressed={isSelected}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/circuitforge-type', part.typeId)
                        e.dataTransfer.effectAllowed = 'copy'
                        onCatalogDragStart?.(part.typeId)
                      }}
                      onDragEnd={() => onCatalogDragEnd?.()}
                      style={{
                        border: 0,
                        background: 'transparent',
                        textAlign: 'left',
                        padding: 0,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        flex: 1,
                        minWidth: 0,
                      }}
                      title={`${part.name} — Clic para ver especificaciones; arrastra o pulsa + para colocar`}
                      onClick={() => onSelectCatalogPart(part.typeId)}
                    >
                      <ComponentPreview
                        typeId={part.typeId}
                        name={part.name}
                        size="compact"
                        className="cf-row-thumb"
                      />
                      <span style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
                        <span className="cf-row-name">
                          {part.name}
                          {placedCount > 0 && (
                            <span className="cf-row-count" title={`${placedCount} en escena`}>
                              ×{placedCount}
                            </span>
                          )}
                        </span>
                        <span className="cf-row-type">{part.typeId}</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`cf-row-add${isPlacing ? ' is-placing' : ''}`}
                      title={`Colocar ${part.name} en el lienzo`}
                      aria-label={`Colocar ${part.name} en el lienzo`}
                      aria-pressed={isPlacing}
                      onClick={(e) => {
                        e.stopPropagation()
                        onStartPlacement(part.typeId)
                      }}
                    >
                      +
                    </button>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </aside>
  )
}

export const EditorCatalogDrawer = React.memo(EditorCatalogDrawerComponent)
