import type { ChallengePrepare } from '../types.ts'

export type LabOutcome = string

export type LabStatusEvent = {
  slug: string
  outcome: LabOutcome
  status: string
  terminal: boolean
  lr?: number
  momentum?: number
  steps?: number
}

export type LabCommand =
  | { type: 'prepare-challenge'; prepare: ChallengePrepare }
  | { type: 'play' }
  | { type: 'reset' }

type StatusHandler = (event: LabStatusEvent) => void
type CommandHandler = (command: LabCommand) => void

const statusListeners = new Map<string, Set<StatusHandler>>()
const commandListeners = new Map<string, Set<CommandHandler>>()

function bucket<T>(store: Map<string, Set<T>>, slug: string): Set<T> {
  const existing = store.get(slug)
  if (existing) return existing
  const created = new Set<T>()
  store.set(slug, created)
  return created
}

export function publishLabStatus(event: LabStatusEvent): void {
  statusListeners.get(event.slug)?.forEach((handler) => handler(event))
}

export function subscribeLabStatus(slug: string, handler: StatusHandler): () => void {
  const listeners = bucket(statusListeners, slug)
  listeners.add(handler)
  return () => {
    listeners.delete(handler)
  }
}

export function sendLabCommand(slug: string, command: LabCommand): void {
  commandListeners.get(slug)?.forEach((handler) => handler(command))
}

export function subscribeLabCommand(slug: string, handler: CommandHandler): () => void {
  const listeners = bucket(commandListeners, slug)
  listeners.add(handler)
  return () => {
    listeners.delete(handler)
  }
}

export function asNumber(value: string | number | boolean | undefined, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

export function asString(value: string | number | boolean | undefined, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}
