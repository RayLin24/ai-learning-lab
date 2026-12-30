import type { ReactNode } from 'react'

export function AdvancedDrawer({
  title = '进阶（数学公式 + Python 工坊）',
  children,
}: {
  title?: string
  children: ReactNode
}) {
  return (
    <details className="block teach-advanced" id="advanced">
      <summary>{title}</summary>
      {children}
    </details>
  )
}
