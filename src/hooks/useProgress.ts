import { useEffect, useState } from 'react'
import { loadProgress, setLessonLearned, type ProgressMap } from '../lib/progress.ts'

export function useProgress() {
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress())

  useEffect(() => {
    const sync = () => setProgress(loadProgress())
    window.addEventListener('ai-lab-progress', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('ai-lab-progress', sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const toggle = (slug: string) => {
    setProgress(setLessonLearned(slug, !progress[slug]))
  }

  return { progress, toggle, learned: (slug: string) => Boolean(progress[slug]) }
}
