import type { Lesson, TrackId } from '../../types.ts'
import { agentLessons } from './agent.ts'
import { dlLessons } from './dl.ts'
import { llmLessons } from './llm.ts'
import { mlLessons } from './ml.ts'

export const lessons: Lesson[] = [...mlLessons, ...dlLessons, ...llmLessons, ...agentLessons]

export function getLesson(slug: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.slug === slug)
}

export function lessonsByTrack(trackId: TrackId): Lesson[] {
  return lessons.filter((lesson) => lesson.trackId === trackId)
}

export function neighborLessons(slug: string): { prev?: Lesson; next?: Lesson } {
  const index = lessons.findIndex((lesson) => lesson.slug === slug)
  return {
    prev: index > 0 ? lessons[index - 1] : undefined,
    next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : undefined,
  }
}
