import { Link } from 'react-router-dom'
import { lessonsByTrack } from '../data/lessons/index.ts'
import { tracks } from '../data/tracks.ts'
import { useProgress } from '../hooks/useProgress.ts'

export function RoadmapPage() {
  const { progress } = useProgress()

  return (
    <main className="page">
      <div className="kicker">Roadmap</div>
      <h1>学习路线</h1>
      <p className="lead">建议按路径顺序推进。每一课都可以单独打开实验台，不必等前一课标记完成。</p>
      <div className="roadmap section">
        {tracks.map((track) => (
          <section className="roadmap-track" key={track.id} style={{ ['--accent' as string]: track.accent }}>
            <div className="kicker">
              路径 {track.order} · {track.english}
            </div>
            <h2>{track.title}</h2>
            <p className="lead">{track.subtitle}</p>
            <div className="roadmap-list">
              {lessonsByTrack(track.id).map((lesson) => (
                <Link className="roadmap-item" key={lesson.slug} to={`/lesson/${lesson.slug}`}>
                  <div className="roadmap-index" style={{ background: track.accent }}>
                    {lesson.index}
                  </div>
                  <div>
                    <strong>{lesson.title}</strong>
                    <div className="hint">{lesson.summary}</div>
                  </div>
                  <span className={`pill ${progress[lesson.slug] ? 'done' : ''}`}>
                    {progress[lesson.slug] ? '已学' : `${lesson.minutes} 分钟`}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}
