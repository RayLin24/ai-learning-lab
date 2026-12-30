import { Link } from 'react-router-dom'
import { lessons, lessonsByTrack } from '../data/lessons/index.ts'
import { tracks } from '../data/tracks.ts'
import { useProgress } from '../hooks/useProgress.ts'
import { countLearned } from '../lib/progress.ts'

export function HomePage() {
  const { progress } = useProgress()
  const learned = countLearned(
    lessons.map((lesson) => lesson.slug),
    progress,
  )
  const nextLesson = lessons.find((lesson) => !progress[lesson.slug]) ?? lessons[0]

  return (
    <main className="page">
      <section className="hero">
        <div>
          <div className="kicker">Interactive AI Studio</div>
          <h1>先建立直觉，再动手把参数拧一遍。</h1>
          <p className="lead">
            四条进阶路径，十二节完整课程。每节都有大白话讲解、可播放的交互实验台、极简 Python
            工坊和随堂小测。进度只存在你的浏览器里。
          </p>
          <div className="hero-actions">
            <Link className="solid-btn" to={`/lesson/${nextLesson.slug}`}>
              {learned === 0 ? '从第一课开始' : '继续未完成的课'}
            </Link>
            <Link className="ghost-btn" to="/roadmap">
              查看学习路线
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
              <span>路径</span>
              <strong>4</strong>
            </div>
            <div className="metric">
              <span>实验台</span>
              <strong>12</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>每节课怎么学</h2>
            <p className="lead">同一套节奏，降低切换成本。</p>
          </div>
        </div>
        <div className="method-grid">
          <article className="method-card">
            <h3>大白话直觉</h3>
            <p>先用生活化模型和关键公式，把“它到底在干什么”说清楚。</p>
          </article>
          <article className="method-card">
            <h3>交互实验台</h3>
            <p>播放、单步、重置，再拧学习率、K 值、温度这些旋钮，立刻看到变化。</p>
          </article>
          <article className="method-card">
            <h3>Python 工坊</h3>
            <p>三十到六十行可读实现，关键步骤有注释，可一键复制。</p>
          </article>
          <article className="method-card">
            <h3>随堂小测</h3>
            <p>两三道选择题即时判分，并用中文解释为什么。</p>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <div>
            <h2>四条学习路径</h2>
            <p className="lead">从优化与分类，走到注意力、检索和智能体循环。</p>
          </div>
        </div>
        <div className="track-grid">
          {tracks.map((track) => {
            const items = lessonsByTrack(track.id)
            const done = countLearned(
              items.map((item) => item.slug),
              progress,
            )
            return (
              <article className="track-card" key={track.id} style={{ ['--accent' as string]: track.accent }}>
                <div className="kicker">
                  路径 {track.order} · {track.english}
                </div>
                <h3>{track.title}</h3>
                <p>{track.subtitle}</p>
                <div className="meta-row">
                  <span className="pill">
                    {done} / {items.length} 已学
                  </span>
                </div>
                <div className="lesson-grid" style={{ gridTemplateColumns: '1fr' }}>
                  {items.map((lesson) => (
                    <Link className="lesson-card" key={lesson.slug} to={`/lesson/${lesson.slug}`}>
                      <div className="kicker">第 {lesson.index} 课</div>
                      <h3>{lesson.title}</h3>
                      <p className="grow">{lesson.summary}</p>
                      <div className="meta-row">
                        <span className="pill">{lesson.minutes} 分钟</span>
                        {progress[lesson.slug] ? <span className="pill done">已学</span> : null}
                      </div>
                    </Link>
                  ))}
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </main>
  )
}
