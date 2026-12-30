const KEY = 'ai-lab-progress-v1'

export type ProgressMap = Record<string, boolean>

export function loadProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed as ProgressMap
  } catch {
    return {}
  }
}

export function saveProgress(progress: ProgressMap): void {
  localStorage.setItem(KEY, JSON.stringify(progress))
  window.dispatchEvent(new Event('ai-lab-progress'))
}

export function setLessonLearned(slug: string, learned: boolean): ProgressMap {
  const next = { ...loadProgress(), [slug]: learned }
  if (!learned) delete next[slug]
  saveProgress(next)
  return next
}

export function countLearned(slugs: string[], progress: ProgressMap): number {
  return slugs.filter((slug) => progress[slug]).length
}
