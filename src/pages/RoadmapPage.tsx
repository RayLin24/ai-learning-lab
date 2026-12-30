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
      <div className="kicker">Roadmap</div>
      <h1>5 阶段闯关路径</h1>
      <p className="lead">
        从零基础前置走到智能体。已学节点会点亮，阶段全部完成后获得徽章。当前已学 {learned} / {lessons.length}{' '}
        节已上线课程；另有 {plannedCount()} 项规划内容待上线，不会链到空页面。建议按阶段推进，也可以单独打开任意已上线实验台。
      </p>
      <p className="hint">共 {stages.length} 个阶段。进度只保存在当前浏览器。</p>
      <div className="section">
        <PathMap />
      </div>
    </main>
  )
}
