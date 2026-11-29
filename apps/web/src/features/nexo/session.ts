import { create } from 'zustand'

export type NexoView = 'split' | 'mount' | 'code'
export type HelpContext = 'add' | 'connect'

export interface HelpState {
  enabled: boolean
  invited: boolean
  open: boolean
  invitation: boolean
  context: HelpContext | null
}

export interface NexoSession {
  code: string
  notes: string
  view: NexoView
  splitRatio: number
  help: HelpState
  setCode: (code: string) => void
  setNotes: (notes: string) => void
  setView: (view: NexoView) => void
  setSplitRatio: (ratio: number) => void
  notifyHelp: (context: HelpContext) => void
  continueWork: () => void
  openHelp: () => void
  dismissHelp: () => void
  disableHelp: () => void
  enableHelp: () => void
}

const SPLIT_RATIO_KEY = 'circuitforge:splitRatio'

function readInitialSplitRatio(): number {
  try {
    const raw = window.localStorage.getItem(SPLIT_RATIO_KEY)
    const parsed = raw ? Number(raw) : Number.NaN
    return Number.isFinite(parsed) && parsed >= 0.25 && parsed <= 0.8 ? parsed : 0.62
  } catch {
    return 0.62
  }
}

/** Route-independent session state, deliberately separate from circuit undo history. */
export const useNexoSession = create<NexoSession>((set) => ({
  code: '',
  notes: '',
  view: 'mount',
  splitRatio: readInitialSplitRatio(),
  help: {
    enabled: true,
    invited: false,
    open: false,
    invitation: false,
    context: null,
  },
  setCode: (code) => set({ code }),
  setNotes: (notes) => set({ notes }),
  setView: (view) => set({ view }),
  setSplitRatio: (ratio) => {
    if (!Number.isFinite(ratio)) return
    const clamped = Math.min(1, Math.max(0, ratio))
    try {
      window.localStorage.setItem(SPLIT_RATIO_KEY, String(clamped))
    } catch {
      // Ignorar si localStorage no está disponible.
    }
    set({ splitRatio: clamped })
  },
  notifyHelp: (context) =>
    set((state) => {
      if (!state.help.enabled || state.help.invited) return state
      return {
        help: { ...state.help, invited: true, invitation: true, context },
      }
    }),
  continueWork: () => set((state) => ({ help: { ...state.help, invitation: false } })),
  openHelp: () => set((state) => ({ help: { ...state.help, open: true, invitation: false } })),
  dismissHelp: () => set((state) => ({ help: { ...state.help, open: false, invitation: false } })),
  disableHelp: () =>
    set((state) => ({
      help: { ...state.help, enabled: false, open: false, invitation: false },
    })),
  enableHelp: () =>
    set((state) => ({
      help: { ...state.help, enabled: true, invited: false, invitation: false },
    })),
}))
