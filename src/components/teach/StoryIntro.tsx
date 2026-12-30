import { useState, type ReactNode } from 'react'
import type { StoryPanel } from '../../types.ts'

export function StoryIntro({
  title,
  panels,
  renderPanel,
}: {
  title: string
  panels: StoryPanel[]
  renderPanel: (panel: StoryPanel, index: number) => ReactNode
}) {
  const [index, setIndex] = useState(0)
  const panel = panels[index]
  const last = panels.length - 1

  if (!panel) return null

  return (
    <section className="block teach-story" id="story">
      <h2>{title}</h2>
      <div className="teach-story-stage">
        <div className="teach-story-frame" aria-live="polite">
          {renderPanel(panel, index)}
        </div>
        <p className="teach-story-caption">{panel.caption}</p>
        <div className="teach-story-controls">
          <button type="button" className="ghost-btn" disabled={index === 0} onClick={() => setIndex((value) => value - 1)}>
            上一格
          </button>
          <button
            type="button"
            className="solid-btn"
            disabled={index === last}
            onClick={() => setIndex((value) => Math.min(last, value + 1))}
          >
            {index === last ? '看完了' : '下一格'}
          </button>
          <div className="teach-dots" role="tablist" aria-label="故事分格">
            {panels.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                className={`teach-dot ${itemIndex === index ? 'active' : ''}`}
                aria-label={`第 ${itemIndex + 1} 格`}
                aria-current={itemIndex === index}
                onClick={() => setIndex(itemIndex)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
