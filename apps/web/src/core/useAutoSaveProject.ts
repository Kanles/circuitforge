import { useEffect } from 'react'
import { useNexoSession } from '@/features/nexo/session'
import { useEditorStore } from '@/lib/editor/useEditorStore'
import {
  createProjectBundle,
  getActiveProjectId,
  loadProjectBundle,
  saveProjectBundle,
  setActiveProjectId,
} from './projectRepository'

const SAVE_DEBOUNCE_MS = 500

/**
 * Hidrata el último proyecto activo desde IndexedDB al abrir el editor y
 * persiste automáticamente cambios de circuito, firmware C++ y notas
 * mediante suscripciones directas fuera del ciclo de render React.
 */
export function useAutoSaveProject(): void {
  useEffect(() => {
    let cancelled = false
    let hydrated = false
    let dirtyDuringHydration = false
    let timer: number | null = null

    let lastProject = useEditorStore.getState().project
    let lastCode = useNexoSession.getState().code
    let lastNotes = useNexoSession.getState().notes

    const persistNow = () => {
      if (timer !== null) {
        window.clearTimeout(timer)
        timer = null
      }
      if (!hydrated) return
      const currentProject = useEditorStore.getState().project
      const { code, notes } = useNexoSession.getState()
      setActiveProjectId(currentProject.id)
      void saveProjectBundle(createProjectBundle(currentProject, code, notes))
    }

    const scheduleSave = () => {
      if (!hydrated) {
        dirtyDuringHydration = true
        return
      }
      if (timer !== null) window.clearTimeout(timer)
      timer = window.setTimeout(persistNow, SAVE_DEBOUNCE_MS)
    }

    const unsubEditor = useEditorStore.subscribe((state) => {
      if (state.project === lastProject) return
      lastProject = state.project
      scheduleSave()
    })

    const unsubSession = useNexoSession.subscribe((state) => {
      if (state.code === lastCode && state.notes === lastNotes) return
      lastCode = state.code
      lastNotes = state.notes
      scheduleSave()
    })

    const activeId = getActiveProjectId()
    if (activeId) {
      loadProjectBundle(activeId)
        .then((bundle) => {
          if (cancelled) return
          if (bundle && !dirtyDuringHydration && useEditorStore.getState().project.components.length === 0) {
            useEditorStore.getState().loadProject(bundle.project)
            useNexoSession.getState().setCode(bundle.firmwareCode)
            useNexoSession.getState().setNotes(bundle.notes)
            lastProject = useEditorStore.getState().project
            lastCode = useNexoSession.getState().code
            lastNotes = useNexoSession.getState().notes
          }
        })
        .finally(() => {
          if (cancelled) return
          hydrated = true
          if (dirtyDuringHydration) {
            dirtyDuringHydration = false
            scheduleSave()
          }
        })
    } else {
      hydrated = true
    }

    const onVisibility = () => {
      if (document.visibilityState === 'hidden') persistNow()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelled = true
      if (timer !== null && hydrated) {
        persistNow()
      } else if (timer !== null) {
        window.clearTimeout(timer)
      }
      unsubEditor()
      unsubSession()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])
}
