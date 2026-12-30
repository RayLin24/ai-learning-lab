import { Link } from 'react-router-dom'
import { liveStageSlugs, stages } from '../data/stages.ts'
import { getLesson } from '../data/lessons/index.ts'
import { useProgress } from '../hooks/useProgress.ts'
import { countLearned } from '../lib/progress.ts'

export function PathMap({ compact = false }: { compact?: boolean }) {
  const { progress } = useProgress()

  return (
    <div className={`path-map ${compact ? 'is-compact' : ''}`}>
      {stages.map((stage, stageIndex) => {
        const live = liveStageSlugs(stage)
        const done = countLearned(live, progress)
        const earned = live.length > 0 && done === live.length
        return (
          <section
            className={`path-stage ${earned ? 'earned' : ''}`}
            key={stage.id}
            style={{ ['--accent' as string]: stage.accent, ['--wash' as string]: stage.wash }}
          >
            <div className="path-stage-head">
              <div className="path-stage-index">{stage.order}</div>
              <div>
                <div className="kicker">
                  阶段 {stage.order} · {stage.english}
                </div>
                <h3>{stage.title}</h3>
                {compact ? null : <p>{stage.subtitle}</p>}
              </div>
              <span className={`path-badge ${earned ? 'earned' : ''}`}>{earned ? stage.badge : `${done} / ${live.length} 已学`}</span>
            </div>
            <ol className="path-nodes">
              {stage.items.map((item, itemIndex) => {
                if (item.kind === 'planned') {
                  return (
                    <li className="path-node planned" key={item.id}>
                      <span className="path-node-dot" aria-hidden="true" />
                      <div>
                        <strong>{item.title}</strong>
                        {compact ? null : <div className="hint">{item.summary}</div>}
                      </div>
                      <span className="pill">待上线</span>
                    </li>
                  )
                }
                const lesson = getLesson(item.slug)
                if (!lesson) return null
                const learned = Boolean(progress[lesson.slug])
                return (
                  <li className={`path-node ${learned ? 'learned' : ''}`} key={lesson.slug}>
                    <span className="path-node-dot" aria-hidden="true" />
                    <Link to={`/lesson/${lesson.slug}`}>
                      <strong>{lesson.title}</strong>
                      {compact ? null : <div className="hint">{lesson.summary}</div>}
                    </Link>
                    <span className={`pill ${learned ? 'done' : ''}`}>{learned ? '已学' : `${lesson.minutes} 分钟`}</span>
                    {itemIndex < stage.items.length - 1 ? <span className="path-node-line" aria-hidden="true" /> : null}
                  </li>
                )
              })}
            </ol>
            {stageIndex < stages.length - 1 ? <div className="path-stage-join" aria-hidden="true" /> : null}
          </section>
        )
      })}
    </div>
  )
}
