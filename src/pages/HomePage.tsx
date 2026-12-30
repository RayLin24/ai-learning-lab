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
          <div className="kicker">从零开始</div>
          <h1>先把聊天助手、水果和死背题看明白。</h1>
          <p className="lead">
            没学过也行。第一课把几张生活卡片放进套娃圈。后面再亲手拖参数。进度只留在你这台浏览器里。
          </p>
          <div className="hero-actions">
            <Link className="solid-btn" to={`/lesson/${learned === 0 ? startLesson.slug : nextLesson.slug}`}>
              {learned === 0 ? '从第一课开始' : '接着上没学完的课'}
            </Link>
            <Link className="ghost-btn" to="/roadmap">
              看五段路线
            </Link>
          </div>
        </div>
        <div className="stat-card">
          <span>你已经学了</span>
          <strong>
            {learned} / {lessons.length}
          </strong>
          <p className="hint">点“已学”会记在这台电脑上。刷新还在。</p>
          <div className="metrics">
            <div className="metric">
              <span>阶段</span>
              <strong>{stages.length}</strong>
            </div>
            <div className="metric">
              <span>能玩的实验</span>
              <strong>{lessons.length}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>一节课怎么上</h2>
            <p className="lead">先看画面。猜一下。再动手。公式可以晚点再翻。</p>
          </div>
        </div>
        <div className="method-grid">
          <article className="method-card">
            <h3>看故事</h3>
            <p>套娃、一筐水果、操场上的旗。先看见事情，再听到名字。</p>
          </article>
          <article className="method-card">
            <h3>先猜</h3>
            <p>实验前选一个你觉得会发生的结果。猜错了也没关系。</p>
          </article>
          <article className="method-card">
            <h3>动手</h3>
            <p>拖卡片、勾特征、拉复杂度。画面会跟着变。</p>
          </article>
          <article className="method-card">
            <h3>对答案</h3>
            <p>小测在最后。公式和 Python 收在抽屉里，想看再打开。</p>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>五段路</h2>
            <p className="lead">能点的课已经上线。写着“待上线”的还不能进，免得你点进空页。</p>
          </div>
          <Link className="ghost-btn" to="/roadmap">
            打开完整路线
          </Link>
        </div>
        <PathMap compact />
      </section>
    </main>
  )
}
