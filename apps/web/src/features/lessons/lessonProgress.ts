import { LESSONS } from './lessonData'

export const LESSON_PROGRESS_KEY = 'circuitforge:lesson-progress:v1'

export type LessonStatus = 'pending' | 'in-progress' | 'completed'
export type LessonProgress = Readonly<Record<string, LessonStatus>>

export function emptyLessonProgress(): LessonProgress {
  return Object.fromEntries(LESSONS.map((lesson) => [lesson.id, 'pending']))
}

export function parseLessonProgress(raw: string | null): LessonProgress {
  const result: Record<string, LessonStatus> = { ...emptyLessonProgress() }
  if (!raw) return result
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return result
    for (const lesson of LESSONS) {
      const status = (parsed as Record<string, unknown>)[lesson.id]
      if (status === 'in-progress' || status === 'completed') result[lesson.id] = status
    }
  } catch {
    return result
  }
  return result
}

export function setLessonStatus(
  progress: LessonProgress,
  lessonId: string,
  status: LessonStatus,
): LessonProgress {
  if (!LESSONS.some((lesson) => lesson.id === lessonId)) return progress
  return { ...progress, [lessonId]: status }
}

export function canCompleteLesson(input: {
  simulationSucceeded: boolean
  serialOutput: string
  expectedSerial: string
  hasCriticalViolation: boolean
}): boolean {
  const serialMatches = !input.expectedSerial || input.serialOutput.includes(input.expectedSerial)
  return input.simulationSucceeded && serialMatches && !input.hasCriticalViolation
}
