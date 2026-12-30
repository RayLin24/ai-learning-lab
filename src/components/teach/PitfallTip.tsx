import type { ReactNode } from 'react'

export function PitfallTip({ children }: { children: ReactNode }) {
  return (
    <p className="teach-pitfall">
      <strong>避坑</strong>
      <span>{children}</span>
    </p>
  )
}
