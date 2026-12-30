export type TrackId = 'intro' | 'ml' | 'dl' | 'llm' | 'agent'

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

export interface StoryPanel {
  id: string
  caption: string
}

export interface ScrollyStep {
  id: string
  title: string
  body: string
}

export type ChallengePrepare = Record<string, string | number | boolean>

export interface PredictChallengeSpec {
  id: string
  prompt: string
  options: { id: string; label: string }[]
  answerId: string
  explanation: string
  verifyHint: string
  prepareLabel: string
  expectedOutcome: string
  outcomeLabels: Record<string, string>
  prepare: ChallengePrepare
}

export interface LessonTeach {
  storyTitle: string
  storyPanels: StoryPanel[]
  analogyTitle: string
  scrollyTitle: string
  scrollySteps: ScrollyStep[]
  pitfall: string
  challenge: PredictChallengeSpec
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
  teach?: LessonTeach
}

export type StageItem =
  | { kind: 'lesson'; slug: string }
  | { kind: 'planned'; id: string; title: string; summary: string }

export interface Stage {
  id: string
  order: number
  title: string
  english: string
  subtitle: string
  badge: string
  accent: string
  wash: string
  items: StageItem[]
}
