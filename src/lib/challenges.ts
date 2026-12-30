const KEY = 'ai-lab-challenges-v1'

export type ChallengeRecord = {
  choice: string
  passed: boolean
}

export type ChallengeMap = Record<string, ChallengeRecord>

export function loadChallenges(): ChallengeMap {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return {}
    return parsed as ChallengeMap
  } catch {
    return {}
  }
}

export function saveChallenge(id: string, record: ChallengeRecord): ChallengeMap {
  const next = { ...loadChallenges(), [id]: record }
  localStorage.setItem(KEY, JSON.stringify(next))
  window.dispatchEvent(new Event('ai-lab-challenges'))
  return next
}

export function readChallenge(id: string): ChallengeRecord | undefined {
  return loadChallenges()[id]
}
