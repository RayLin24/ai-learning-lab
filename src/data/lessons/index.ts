import type { Lesson, TrackId } from '../../types.ts'
import { agentLessons } from './agent.ts'
import { dlLessons } from './dl.ts'
import { introLessons } from './intro.ts'
import { llmLessons } from './llm.ts'
import { mlLessons } from './ml.ts'

const bySlug = new Map(
  [...introLessons, ...mlLessons, ...dlLessons, ...llmLessons, ...agentLessons].map((lesson) => [lesson.slug, lesson]),
)

const PATH_ORDER = [
  'ai-family',
  'features-labels',
  'rules-overfit',
  'knn',
  'kmeans',
  'gradient-descent',
  'activations',
  'backprop',
  'convolution',
  'bpe',
  'attention',
  'sampling',
  'rag',
  'react-loop',
  'context-memory',
]

export const lessons: Lesson[] = PATH_ORDER.map((slug) => {
  const lesson = bySlug.get(slug)
  if (!lesson) {
    throw new Error(`Missing lesson: ${slug}`)
  }
  return lesson
})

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
