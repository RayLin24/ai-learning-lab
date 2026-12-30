export type TrackId = 'ml' | 'dl' | 'llm' | 'agent'

export interface Track {
  id: TrackId
  order: number
  title: string
  english: string
  subtitle: string
  accent: string
  wash: string
}

export interface QuizQuestion {
  id: string
  prompt: string
  options: string[]
  answer: number
  explanation: string
}

export interface Lesson {
  slug: string
  trackId: TrackId
  index: number
  title: string
  english: string
  summary: string
  minutes: number
  intuition: string[]
  mentalModel: string
  formula?: string
  python: string
  pythonNotes: string[]
  quiz: QuizQuestion[]
}
