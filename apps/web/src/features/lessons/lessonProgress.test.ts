import { describe, expect, it } from 'vitest'
import { LESSONS } from './lessonData'
import {
  canCompleteLesson,
  emptyLessonProgress,
  parseLessonProgress,
  setLessonStatus,
} from './lessonProgress'

describe('lesson progress', () => {
  it('defines five lessons with a real circuit template', async () => {
    const { getLessonTemplate } = await import('./lessonData')
    expect(LESSONS).toHaveLength(5)
    expect(LESSONS.every((lesson) => getLessonTemplate(lesson.id))).toBe(true)
  })

  it('ignores unknown or malformed persisted progress', () => {
    expect(parseLessonProgress('{broken')).toEqual(emptyLessonProgress())
    expect(parseLessonProgress('{"untrusted":"completed"}')).toEqual(emptyLessonProgress())
  })

  it('stores only known statuses for lessons in this course', () => {
    const next = setLessonStatus(emptyLessonProgress(), 'blink-led', 'in-progress')
    expect(next['blink-led']).toBe('in-progress')
    expect(setLessonStatus(next, 'unknown', 'completed')).toBe(next)
  })

  it('requires a successful simulation, expected serial output, and no critical ERC errors', () => {
    const valid = {
      simulationSucceeded: true,
      serialOutput: 'LED encendido',
      expectedSerial: 'LED encendido',
      hasCriticalViolation: false,
    }
    expect(canCompleteLesson(valid)).toBe(true)
    expect(canCompleteLesson({ ...valid, serialOutput: '' })).toBe(false)
    expect(canCompleteLesson({ ...valid, hasCriticalViolation: true })).toBe(false)
    expect(canCompleteLesson({ ...valid, simulationSucceeded: false })).toBe(false)
  })
})
