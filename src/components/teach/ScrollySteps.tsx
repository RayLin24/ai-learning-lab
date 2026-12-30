import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNarrowScreen } from '../../hooks/useNarrowScreen.ts'
import type { ScrollyStep } from '../../types.ts'

export function ScrollySteps({
  title,
  steps,
  renderVisual,
}: {
  title: string
  steps: ScrollyStep[]
  renderVisual: (step: ScrollyStep, index: number) => ReactNode
}) {
  const narrow = useNarrowScreen()
  const [active, setActive] = useState(0)
  const cardRefs = useRef<Array<HTMLElement | null>>([])
  const step = steps[active] ?? steps[0]

  useEffect(() => {
    if (narrow) return
    const nodes = cardRefs.current.filter((node): node is HTMLElement => Boolean(node))
    if (!nodes.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (!visible) return
        const next = Number((visible.target as HTMLElement).dataset.stepIndex)
        if (Number.isInteger(next)) setActive(next)
      },
      { threshold: [0.35, 0.55, 0.75], rootMargin: '-18% 0px -32% 0px' },
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [narrow, steps.length])

  if (!step) return null

  return (
    <section className="block" id="steps">
      <h2>{title}</h2>
      <div className={`teach-scrolly ${narrow ? 'is-paged' : ''}`}>
        <div className="teach-scrolly-visual" aria-hidden="true">
          {renderVisual(step, active)}
        </div>
        {narrow ? (
          <div className="teach-scrolly-steps">
            <article className="teach-scrolly-card active">
              <div className="kicker">
                第 {active + 1} / {steps.length} 步
              </div>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
            <div className="teach-scrolly-controls">
              <button type="button" className="ghost-btn" disabled={active === 0} onClick={() => setActive((value) => value - 1)}>
                上一步
              </button>
              <button
                type="button"
                className="solid-btn"
                disabled={active === steps.length - 1}
                onClick={() => setActive((value) => Math.min(steps.length - 1, value + 1))}
              >
                下一步
              </button>
            </div>
          </div>
        ) : (
          <div className="teach-scrolly-steps">
            {steps.map((item, index) => (
              <article
                key={item.id}
                ref={(node) => {
                  cardRefs.current[index] = node
                }}
                data-step-index={index}
                className={`teach-scrolly-card ${index === active ? 'active' : ''}`}
              >
                <div className="kicker">第 {index + 1} 步</div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
