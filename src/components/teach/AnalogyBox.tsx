import type { ReactNode } from 'react'

export function AnalogyBox({
  title,
  text,
  illustration,
}: {
  title: string
  text: string
  illustration: ReactNode
}) {
  return (
    <aside className="teach-analogy" id="intuition">
      <div className="teach-analogy-art" aria-hidden="true">
        {illustration}
      </div>
      <div>
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
    </aside>
  )
}
