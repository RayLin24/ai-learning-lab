import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { useCanvasSize } from '../hooks/useCanvas.ts'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { fmt } from '../lib/math.ts'

type Label = 0 | 1
type Point = { x: number; y: number; label: Label }
type MetricName = 'euclidean' | 'manhattan'
type Tool = 'a' | 'b' | 'query' | 'erase'

const SEED: Point[] = [
  { x: 0.22, y: 0.28, label: 0 },
  { x: 0.3, y: 0.2, label: 0 },
  { x: 0.18, y: 0.4, label: 0 },
  { x: 0.34, y: 0.36, label: 0 },
  { x: 0.72, y: 0.7, label: 1 },
  { x: 0.8, y: 0.62, label: 1 },
  { x: 0.66, y: 0.78, label: 1 },
  { x: 0.76, y: 0.82, label: 1 },
  { x: 0.58, y: 0.3, label: 1 },
]

function dist(a: { x: number; y: number }, b: { x: number; y: number }, metric: MetricName) {
  const dx = Math.abs(a.x - b.x)
  const dy = Math.abs(a.y - b.y)
  return metric === 'manhattan' ? dx + dy : Math.hypot(dx, dy)
}

function predict(points: Point[], query: { x: number; y: number }, k: number, metric: MetricName) {
  const ranked = points
    .map((point, index) => ({ index, point, d: dist(point, query, metric) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, Math.min(k, points.length))
  const votes = ranked.reduce((sum, item) => sum + item.point.label, 0)
  const label: Label = votes * 2 >= ranked.length ? 1 : 0
  return { ranked, label }
}

export function KnnLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { wrapRef, size } = useCanvasSize(canvasRef)
  const [points, setPoints] = useState<Point[]>(SEED)
  const [query, setQuery] = useState({ x: 0.5, y: 0.52 })
  const [k, setK] = useState(3)
  const [metric, setMetric] = useState<MetricName>('euclidean')
  const [tool, setTool] = useState<Tool>('query')
  const [playing, setPlaying] = useState(false)
  const dragQuery = useRef(false)
  const tRef = useRef(0)

  const result = useMemo(() => predict(points, query, k, metric), [points, query, k, metric])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { width, height } = size
    ctx.clearRect(0, 0, width, height)
    const cols = 56
    const rows = 40
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = (c + 0.5) / cols
        const y = (r + 0.5) / rows
        const label = points.length ? predict(points, { x, y }, k, metric).label : 0
        ctx.fillStyle = label === 0 ? 'rgba(15,118,110,0.18)' : 'rgba(190,18,60,0.16)'
        ctx.fillRect((c / cols) * width, (r / rows) * height, width / cols + 0.5, height / rows + 0.5)
      }
    }
    result.ranked.forEach((item) => {
      ctx.strokeStyle = 'rgba(28,25,23,0.45)'
      ctx.beginPath()
      ctx.moveTo(query.x * width, query.y * height)
      ctx.lineTo(item.point.x * width, item.point.y * height)
      ctx.stroke()
    })
    points.forEach((point) => {
      ctx.beginPath()
      ctx.fillStyle = point.label === 0 ? '#0f766e' : '#be123c'
      ctx.arc(point.x * width, point.y * height, 6, 0, Math.PI * 2)
      ctx.fill()
    })
    ctx.beginPath()
    ctx.fillStyle = '#1c1917'
    ctx.arc(query.x * width, query.y * height, 8, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 2
    ctx.stroke()
  }, [k, metric, points, query, result.ranked, size])

  const locate = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: Math.min(0.98, Math.max(0.02, (event.clientX - rect.left) / rect.width)),
      y: Math.min(0.98, Math.max(0.02, (event.clientY - rect.top) / rect.height)),
    }
  }

  usePlayLoop(playing, () => {
    tRef.current += 0.08
    setQuery({
      x: 0.5 + 0.28 * Math.cos(tRef.current),
      y: 0.5 + 0.22 * Math.sin(tRef.current * 1.3),
    })
  }, 80)

  return (
    <LabChrome
      toolbar={
        <>
          <PlayButtons
            playing={playing}
            onPlay={() => setPlaying((value) => !value)}
            onStep={() => {
              setPlaying(false)
              setK((value) => (value >= 9 ? 1 : value + 1))
            }}
            onReset={() => {
              setPlaying(false)
              setPoints(SEED)
              setQuery({ x: 0.5, y: 0.52 })
              setK(3)
              setMetric('euclidean')
            }}
          />
          <button type="button" className={`chip ${tool === 'a' ? 'active' : ''}`} onClick={() => setTool('a')}>
            添加 A 类
          </button>
          <button type="button" className={`chip ${tool === 'b' ? 'active' : ''}`} onClick={() => setTool('b')}>
            添加 B 类
          </button>
          <button type="button" className={`chip ${tool === 'query' ? 'active' : ''}`} onClick={() => setTool('query')}>
            移动查询点
          </button>
          <button type="button" className={`chip ${tool === 'erase' ? 'active' : ''}`} onClick={() => setTool('erase')}>
            清除点
          </button>
          <button type="button" className="ghost-btn" onClick={() => setPoints([])}>
            清空样本
          </button>
        </>
      }
      stage={
        <>
          <div className="canvas-wrap" ref={wrapRef}>
            <canvas
              ref={canvasRef}
              onPointerDown={(event) => {
                const pos = locate(event)
                if (tool === 'query') {
                  dragQuery.current = true
                  setQuery(pos)
                  event.currentTarget.setPointerCapture(event.pointerId)
                  return
                }
                if (tool === 'erase') {
                  setPoints((prev) => prev.filter((point) => dist(point, pos, 'euclidean') > 0.04))
                  return
                }
                setPoints((prev) => [...prev, { ...pos, label: tool === 'a' ? 0 : 1 }])
              }}
              onPointerMove={(event) => {
                if (!dragQuery.current) return
                setQuery(locate(event))
              }}
              onPointerUp={() => {
                dragQuery.current = false
              }}
            />
          </div>
          <div className="metrics">
            <Metric label="预测类别" value={points.length ? (result.label === 0 ? 'A 类' : 'B 类') : '无样本'} />
            <Metric label="邻居数" value={String(result.ranked.length)} />
            <Metric label="最近距离" value={result.ranked[0] ? fmt(result.ranked[0].d, 3) : '—'} />
            <Metric label="样本总数" value={String(points.length)} />
          </div>
        </>
      }
      side={
        <>
          <SliderField label="K 值" value={k} min={1} max={9} step={1} onChange={setK} />
          <div className="field">
            <span className="label">距离度量</span>
            <div className="btn-row">
              <button type="button" className={`chip ${metric === 'euclidean' ? 'active' : ''}`} onClick={() => setMetric('euclidean')}>
                欧氏距离
              </button>
              <button type="button" className={`chip ${metric === 'manhattan' ? 'active' : ''}`} onClick={() => setMetric('manhattan')}>
                曼哈顿距离
              </button>
            </div>
          </div>
          <p className="hint">底色是决策边界。黑点是查询点，连线指向当前 K 个最近邻。拖动查询点可立刻看到投票变化。</p>
        </>
      }
    />
  )
}
