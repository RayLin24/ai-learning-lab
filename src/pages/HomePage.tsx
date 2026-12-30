import { Link } from 'react-router-dom'
import { PathMap } from '../components/PathMap.tsx'
import { lessons } from '../data/lessons/index.ts'
import { liveLessonsInOrder, stages } from '../data/stages.ts'
import { useProgress } from '../hooks/useProgress.ts'
import { countLearned } from '../lib/progress.ts'

export function HomePage() {
  const { progress } = useProgress()
  const learned = countLearned(
    lessons.map((lesson) => lesson.slug),
    progress,
  )
  const ordered = liveLessonsInOrder()
  const nextLesson = ordered.find((lesson) => !progress[lesson.slug]) ?? ordered[0]
  const startLesson = ordered[0]

  return (
    <main className="page">
      <section className="hero">
        <div>
          <div className="kicker">零基础 0 → 1</div>
          <h1>先分清概念，再亲手把实验做一遍。</h1>
          <p className="lead">
            如果你还没学过 AI，从阶段 1 的三节前置课开始：套娃关系、水果特征和死背题。每节都有故事、交互实验、先猜后看和随堂小测。进度只存在你的浏览器里。
          </p>
          <div className="hero-actions">
            <Link className="solid-btn" to={`/lesson/${learned === 0 ? startLesson.slug : nextLesson.slug}`}>
              {learned === 0 ? '从零开始' : '继续未完成的课'}
            </Link>
            <Link className="ghost-btn" to="/roadmap">
              查看 5 阶段路线
            </Link>
          </div>
        </div>
        <div className="stat-card">
          <span>本地学习进度</span>
          <strong>
            {learned} / {lessons.length}
          </strong>
          <p className="hint">标记“已学”后会写入 localStorage，刷新页面也不会丢。</p>
          <div className="metrics">
            <div className="metric">
              <span>阶段</span>
              <strong>{stages.length}</strong>
            </div>
            <div className="metric">
              <span>已上线实验台</span>
              <strong>{lessons.length}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>零基础怎么开始</h2>
            <p className="lead">不用先会公式。先建立画面，再动手验证。</p>
          </div>
        </div>
        <div className="method-grid">
          <article className="method-card">
            <h3>1. 看故事</h3>
            <p>每节先用生活场景引入，比如套娃、水果摊、操场小旗。</p>
          </article>
          <article className="method-card">
            <h3>2. 先猜后看</h3>
            <p>实验前先选出你的预测，再亲手操作，对照结果。</p>
          </article>
          <article className="method-card">
            <h3>3. 做实验</h3>
            <p>播放、单步、重置，拖动参数，立刻看到中间过程。</p>
          </article>
          <article className="method-card">
            <h3>4. 再小测</h3>
            <p>公式和 Python 放在进阶抽屉里，想深入时再打开。</p>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>5 阶段学习路径</h2>
            <p className="lead">已上线课程可以点进去。尚未上线的规划项会标明“待上线”，不会做成空链接。</p>
          </div>
          <Link className="ghost-btn" to="/roadmap">
            打开完整路线图
          </Link>
        </div>
        <PathMap compact />
      </section>
    </main>
  )
}
