import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  createProjectBundle,
  saveProjectBundle,
  setActiveProjectId,
} from '@/core/projectRepository'
import { findCircuitTemplate, instantiateTemplateProject } from '@/core/templates'
import { CircuitThumbnail } from '@/features/projects/CircuitThumbnail'
import { useNexoSession } from '@/features/nexo/session'
import { useEditorStore } from '@/lib/editor/useEditorStore'
import { findProject } from '@/lib/fixtures/projects'

export function SharedPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const template = id ? findCircuitTemplate(id) : undefined
  const legacyFixture = !template && id ? findProject(id) : undefined

  if (!template && !legacyFixture) {
    return (
      <div className="nx-page nx-not-found">
        <h1>No encontramos este proyecto</h1>
        <p className="nx-muted">
          {id
            ? `No hay una ficha disponible para «${id}». Comprueba el enlace o vuelve a los proyectos.`
            : 'El enlace no incluye un identificador de proyecto.'}
        </p>
        <Link className="nx-button nx-button-secondary" to="/proyectos">
          Volver a proyectos
        </Link>
      </div>
    )
  }

  async function handleOpenTemplate() {
    if (!template) {
      navigate('/editor')
      return
    }
    const instance = instantiateTemplateProject(template)
    await saveProjectBundle(createProjectBundle(instance.project, instance.code, instance.notes))
    setActiveProjectId(instance.project.id)
    useEditorStore.getState().loadProject(instance.project)
    useNexoSession.getState().setCode(instance.code)
    useNexoSession.getState().setNotes(instance.notes)
    navigate('/editor')
  }

  const title = template?.name ?? legacyFixture?.name ?? ''
  const summary = template?.summary ?? legacyFixture?.summary ?? ''
  const badge = template?.badge ?? 'Circuito de Referencia'
  const componentCount = template?.project.components.length ?? legacyFixture?.componentCount ?? 0
  const netCount = template?.project.nets.length ?? legacyFixture?.netCount ?? 0

  return (
    <div className="nx-page">
      <header className="nx-page-heading">
        <span className="nx-badge">{badge}</span>
        <h1>{title}</h1>
        <p className="nx-muted">{summary}</p>
      </header>
      <div className="cf-shared-grid">
        <section className="cf-shared-card" aria-labelledby="details-title">
          <h2 className="nx-section-title" id="details-title" style={{ fontSize: '24px' }}>
            Arquitectura del circuito
          </h2>
          {template && (
            <div style={{ marginTop: '14px' }}>
              <CircuitThumbnail
                project={template.project}
                label={`Esquema de ${title}`}
              />
            </div>
          )}
          <dl className="nx-details">
            <div>
              <dt>Componentes</dt>
              <dd>{componentCount}</dd>
            </div>
            <div>
              <dt>Redes eléctricas</dt>
              <dd>{netCount}</dd>
            </div>
            <div>
              <dt>Validación</dt>
              <dd>{template ? 'ERC + MNA Verificado' : 'Referencia'}</dd>
            </div>
          </dl>
        </section>
        <section className="cf-shared-card" aria-labelledby="availability-title">
          <h2 id="availability-title">Cargar directamente en el laboratorio 3D</h2>
          <p className="nx-muted" style={{ marginTop: '10px' }}>
            {template
              ? 'Este diseño incluye todos sus componentes y cables listos para simular con F5.'
              : 'Abre el laboratorio para montar este circuito desde el catálogo de componentes.'}
          </p>
          <div className="nx-page-actions">
            <button
              type="button"
              className="nx-button nx-button-primary"
              onClick={() => void handleOpenTemplate()}
            >
              Abrir en el laboratorio
            </button>
            <Link className="nx-button nx-button-secondary" to="/proyectos">
              Volver a Project Hub
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
