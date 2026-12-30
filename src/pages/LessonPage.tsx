import { Link, useParams } from 'react-router-dom'
import { CodeBlock } from '../components/CodeBlock.tsx'
import { Quiz } from '../components/Quiz.tsx'
import { getLesson, neighborLessons } from '../data/lessons/index.ts'
import { getTrack } from '../data/tracks.ts'
import { useProgress } from '../hooks/useProgress.ts'
import { labRegistry } from '../labs/index.ts'

export function LessonPage() {
  const { slug = '' } = useParams()
  const lesson = getLesson(slug)
  const { learned, toggle } = useProgress()

  if (!lesson) {
    return (
      <main className="page">
        <h1>没有找到这节课</h1>
        <Link to="/roadmap">返回学习路线</Link>
      </main>
    )
  }

  const track = getTrack(lesson.trackId)
  const Lab = labRegistry[lesson.slug]
  const { prev, next } = neighborLessons(lesson.slug)
  const isLearned = learned(lesson.slug)

  return (
    <main className="page lesson-layout">
      <section className="lesson-hero" style={{ ['--accent' as string]: track.accent }}>
        <div className="kicker">
          {track.title} · 第 {lesson.index} 课 · {lesson.english}
        </div>
        <h1>{lesson.title}</h1>
        <p className="lead">{lesson.summary}</p>
        <div className="meta-row">
          <span className="pill">{lesson.minutes} 分钟</span>
          <span className={`pill ${isLearned ? 'done' : ''}`}>{isLearned ? '已学' : '未标记'}</span>
        </div>
      </section>

      <section className="block">
        <h2>大白话直觉</h2>
        <div className="prose">
          {lesson.intuition.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="model">{lesson.mentalModel}</p>
        {lesson.formula ? <p className="formula">{lesson.formula}</p> : null}
      </section>

      <section className="block">
        <h2>交互实验台</h2>
        <p className="hint">所有计算都在浏览器本地完成。先点播放或下一步，再尝试改参数。</p>
        {Lab ? <Lab /> : <p className="warn">实验台尚未注册。</p>}
      </section>

      <section className="block">
        <h2>极简 Python 代码工坊</h2>
        <CodeBlock code={lesson.python} />
        <ul className="notes">
          {lesson.pythonNotes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>

      <section className="block">
        <h2>随堂小测</h2>
        <Quiz questions={lesson.quiz} />
      </section>

      <section className="block lesson-nav">
        <div className="btn-row">
          {prev ? (
            <Link className="ghost-btn" to={`/lesson/${prev.slug}`}>
              上一课 · {prev.title}
            </Link>
          ) : (
            <Link className="ghost-btn" to="/roadmap">
              返回路线
            </Link>
          )}
          {next ? (
            <Link className="ghost-btn" to={`/lesson/${next.slug}`}>
              下一课 · {next.title}
            </Link>
          ) : (
            <Link className="ghost-btn" to="/">
              回到首页
            </Link>
          )}
        </div>
        <button type="button" className="solid-btn" onClick={() => toggle(lesson.slug)}>
          {isLearned ? '取消已学标记' : '标记为已学'}
        </button>
      </section>
    </main>
  )
}
