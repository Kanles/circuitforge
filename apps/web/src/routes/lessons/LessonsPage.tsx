import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  createProjectBundle,
  saveProjectBundle,
  setActiveProjectId,
} from '@/core/projectRepository'
import { getLessonTemplate, LESSONS } from '@/features/lessons/lessonData'
import {
  canCompleteLesson,
  LESSON_PROGRESS_KEY,
  parseLessonProgress,
  setLessonStatus,
} from '@/features/lessons/lessonProgress'
import { useNexoSession } from '@/features/nexo/session'
import { useErcStore } from '@/features/simulation/useErcStore'
import { useSimulationStore } from '@/features/simulation/useSimulationStore'
import { useEditorStore } from '@/lib/editor/useEditorStore'
import './LessonsPage.css'

function readProgress() {
  try {
    return parseLessonProgress(window.localStorage.getItem(LESSON_PROGRESS_KEY))
  } catch {
    return parseLessonProgress(null)
  }
}

function statusLabel(status: string) {
  if (status === 'completed') return 'Completada'
  if (status === 'in-progress') return 'En curso'
  return 'Pendiente'
}

export function LessonsPage() {
  const navigate = useNavigate()
  const [progress, setProgress] = useState(readProgress)
  const [message, setMessage] = useState('')
  const [isChecking, setIsChecking] = useState(false)
  const serialOutput = useNexoSession((state) => state.serialOutput)
  const completedCount = useMemo(
    () => Object.values(progress).filter((status) => status === 'completed').length,
    [progress],
  )

  function persist(next: ReturnType<typeof setLessonStatus>) {
    setProgress(next)
    try {
      window.localStorage.setItem(LESSON_PROGRESS_KEY, JSON.stringify(next))
    } catch {
      setMessage('El navegador no permitió guardar el avance; la sesión actual sigue disponible.')
    }
  }

  async function openLesson(lessonId: string) {
    const lesson = LESSONS.find((item) => item.id === lessonId)
    const template = getLessonTemplate(lessonId)
    if (!lesson || !template) return
    const instance = {
      project: structuredClone(template.project),
      code: template.code,
      notes: `${lesson.title}\n\n${lesson.description}\n\n${lesson.completionHint}`,
    }
    instance.project.id = `lesson-${lesson.id}-${Date.now().toString(36)}`
    await saveProjectBundle(createProjectBundle(instance.project, instance.code, instance.notes))
    setActiveProjectId(instance.project.id)
    useSimulationStore.getState().reset()
    useEditorStore.getState().loadProject(instance.project)
    useNexoSession.getState().setCode(instance.code)
    useNexoSession.getState().setNotes(instance.notes)
    useNexoSession.getState().clearSerialOutput()
    persist(setLessonStatus(progress, lessonId, 'in-progress'))
    navigate('/editor?from=lecciones')
  }

  async function validateLesson(lessonId: string) {
    const lesson = LESSONS.find((item) => item.id === lessonId)
    if (!lesson) return
    setIsChecking(true)
    setMessage('Simulando el proyecto activo y revisando sus conexiones…')
    try {
      const project = useEditorStore.getState().project
      const result = await useSimulationStore.getState().execute(project)
      const currentResult = useSimulationStore.getState().result
      useErcStore
        .getState()
        .syncWithProject(
          project,
          currentResult?.ok ? currentResult.voltages : undefined,
          currentResult?.ok ? currentResult.currents : undefined,
        )
      const noCriticalViolation = !useErcStore
        .getState()
        .violations.some((item) => item.severity === 'error')
      const completed = canCompleteLesson({
        simulationSucceeded: result.ok,
        serialOutput,
        expectedSerial: lesson.expectedSerial,
        hasCriticalViolation: !noCriticalViolation,
      })
      if (!completed) {
        setMessage(
          result.ok
            ? `Aún falta un criterio: ${lesson.completionHint}`
            : `La simulación no pudo validarse: ${result.error}`,
        )
        persist(setLessonStatus(progress, lessonId, 'in-progress'))
        return
      }
      persist(setLessonStatus(progress, lessonId, 'completed'))
      setMessage(`¡Lección completada! ${lesson.title} ya cuenta en tu avance.`)
    } catch {
      setMessage('No pudimos validar este proyecto. Vuelve al laboratorio e inténtalo de nuevo.')
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <div className="nx-page cf-lessons">
      <header className="nx-page-heading">
        <p className="nx-eyebrow">Aprende haciendo</p>
        <h1>Lecciones de electrónica</h1>
        <p className="nx-muted">
          Abre un circuito real, explóralo en el laboratorio y valida lo aprendido con la
          simulación.
        </p>
      </header>
      <section className="cf-lessons__progress" aria-label="Avance del curso">
        <div>
          <strong>
            {completedCount} de {LESSONS.length} lecciones completadas
          </strong>
          <span>El avance se guarda en este navegador.</span>
        </div>
        <progress value={completedCount} max={LESSONS.length} aria-label="Porcentaje de avance" />
      </section>
      {message && (
        <p className="cf-lessons__message" role="status">
          {message}
        </p>
      )}
      <ol className="cf-lessons__list">
        {LESSONS.map((lesson, index) => {
          const status = progress[lesson.id] ?? 'pending'
          return (
            <li className="cf-lessons__card" key={lesson.id}>
              <div className="cf-lessons__card-heading">
                <span className="cf-lessons__number">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <p className="cf-eyebrow">
                    {lesson.topic} · {lesson.difficulty}
                  </p>
                  <h2>{lesson.title}</h2>
                </div>
                <span className="cf-lessons__status" data-status={status}>
                  {statusLabel(status)}
                </span>
              </div>
              <p>{lesson.description}</p>
              <p className="cf-lessons__criterion">
                <strong>Para completarla:</strong> {lesson.completionHint}
              </p>
              {lesson.expectedSerial && (
                <p className="cf-lessons__criterion">
                  Criterio serial esperado: <code>{lesson.expectedSerial}</code>
                </p>
              )}
              <div className="cf-lessons__actions">
                <button
                  type="button"
                  className="nx-button nx-button-primary"
                  onClick={() => void openLesson(lesson.id)}
                >
                  {status === 'pending' ? 'Abrir circuito de la lección' : 'Continuar lección'}
                </button>
                <button
                  type="button"
                  className="nx-button nx-button-secondary"
                  disabled={isChecking}
                  onClick={() => void validateLesson(lesson.id)}
                >
                  {isChecking ? 'Validando…' : 'Validar proyecto activo'}
                </button>
              </div>
            </li>
          )
        })}
      </ol>
      <p className="cf-lessons__footnote">
        La validación ejecuta el solver DC y las reglas ERC del proyecto activo. La lección Blink
        también requiere salida «LED encendido» en el monitor serial.
      </p>
    </div>
  )
}
