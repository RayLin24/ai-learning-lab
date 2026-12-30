import { PathMap } from '../components/PathMap.tsx'
import { lessons } from '../data/lessons/index.ts'
import { plannedCount, stages } from '../data/stages.ts'
import { useProgress } from '../hooks/useProgress.ts'
import { countLearned } from '../lib/progress.ts'

export function RoadmapPage() {
  const { progress } = useProgress()
  const learned = countLearned(
    lessons.map((lesson) => lesson.slug),
    progress,
  )

  return (
    <main className="page">
      <div className="kicker">路线</div>
      <h1>五段路，从套娃走到智能体</h1>
      <p className="lead">
        学过的课会点亮。一整段学完，徽章会亮。你现在点亮了 {learned} / {lessons.length} 节。还有 {plannedCount()}{' '}
        项写着待上线，点不进去。想先玩某一课也行，不用排队。
      </p>
      <p className="hint">一共 {stages.length} 段。进度只存在这台浏览器。</p>
      <div className="section">
        <PathMap />
      </div>
    </main>
  )
}
