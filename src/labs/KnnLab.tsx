import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { useCanvasSize } from '../hooks/useCanvas.ts'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { paintLabFrame } from '../lib/labCanvas.ts'
import { asNumber, asString, publishLabStatus, subscribeLabCommand } from '../lib/labBridge.ts'
import { fmt } from '../lib/math.ts'

type Label = 0 | 1
type Point = { x: number; y: number; label: Label }
type MetricName = 'euclidean' | 'manhattan'
type Tool = 'a' | 'b' | 'query' | 'erase'

const SLUG = 'knn'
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

function drawHouse(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = color
  ctx.fillRect(x - 7, y - 4, 14, 12)
  ctx.beginPath()
  ctx.moveTo(x - 9, y - 4)
  ctx.lineTo(x, y - 14)
  ctx.lineTo(x + 9, y - 4)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = '#7c4a12'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(x + 7, y - 2)
  ctx.lineTo(x + 7, y - 16)
  ctx.stroke()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x + 7, y - 16)
  ctx.lineTo(x + 16, y - 12)
  ctx.lineTo(x + 7, y - 8)
  ctx.closePath()
  ctx.fill()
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
  const [challengeTick, setChallengeTick] = useState(0)

  const result = useMemo(() => predict(points, query, k, metric), [points, query, k, metric])
  const boundary = useMemo(() => {
    const cols = 56
    const rows = 40
    const labels: Label[] = []
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = (c + 0.5) / cols
        const y = (r + 0.5) / rows
        labels.push(points.length ? predict(points, { x, y }, k, metric).label : 0)
      }
    }
    return { cols, rows, labels }
  }, [k, metric, points])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    paintLabFrame(
      canvas,
      size,
      (px, py, pixelWidth, pixelHeight) => {
        const col = Math.min(boundary.cols - 1, Math.floor((px / pixelWidth) * boundary.cols))
        const row = Math.min(boundary.rows - 1, Math.floor((py / pixelHeight) * boundary.rows))
        const label = boundary.labels[row * boundary.cols + col] ?? 0
        return label === 0 ? [214, 232, 226, 255] : [244, 214, 220, 255]
      },
      (ctx, width, height) => {
        result.ranked.forEach((item) => {
          ctx.strokeStyle = 'rgba(28,25,23,0.55)'
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.moveTo(query.x * width, query.y * height)
          ctx.lineTo(item.point.x * width, item.point.y * height)
          ctx.stroke()
        })
        points.forEach((point) => {
          drawHouse(ctx, point.x * width, point.y * height, point.label === 0 ? '#0f766e' : '#be123c')
        })
        ctx.beginPath()
        ctx.fillStyle = '#1c1917'
        ctx.arc(query.x * width, query.y * height, 8, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = '#fff'
        ctx.lineWidth = 2
        ctx.stroke()
      },
    )
  }, [boundary, points, query, result.ranked, size])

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

  useEffect(() => {
    return subscribeLabCommand(SLUG, (command) => {
      if (command.type === 'prepare-challenge') {
        setPlaying(false)
        setPoints(SEED)
        setK(asNumber(command.prepare.k, 3))
        setMetric(asString(command.prepare.metric, 'euclidean') === 'manhattan' ? 'manhattan' : 'euclidean')
        setQuery({ x: asNumber(command.prepare.qx, 0.5), y: asNumber(command.prepare.qy, 0.52) })
        setChallengeTick((value) => value + 1)
      }
      if (command.type === 'play') setPlaying(true)
      if (command.type === 'reset') {
        setPlaying(false)
        setPoints(SEED)
        setQuery({ x: 0.5, y: 0.52 })
        setK(3)
        setMetric('euclidean')
        setChallengeTick(0)
      }
    })
  }, [])

  useEffect(() => {
    const outcome = !points.length ? 'idle' : result.label === 0 ? 'class-a' : 'class-b'
    const atChallenge =
      challengeTick > 0 &&
      k === 3 &&
      metric === 'euclidean' &&
      Math.abs(query.x - 0.5) < 0.001 &&
      Math.abs(query.y - 0.52) < 0.001
    publishLabStatus({
      slug: SLUG,
      outcome,
      status: points.length ? `投票结果 ${outcome}` : '没有样本',
      terminal: atChallenge && Boolean(points.length),
    })
  }, [challengeTick, k, metric, points.length, query.x, query.y, result.label])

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
              setChallengeTick(0)
            }}
          />
          <button type="button" className={`chip ${tool === 'a' ? 'active' : ''}`} onClick={() => setTool('a')}>
            添加 A 类
          </button>
          <button type="button" className={`chip ${tool === 'b' ? 'active' : ''}`} onClick={() => setTool('b')}>
            添加 B 类
          </button>
          <button type="button" className={`chip ${tool === 'query' ? 'active' : ''}`} onClick={() => setTool('query')}>
            移动新住户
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
              aria-label="挂旗小屋与邻居投票地图"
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
          <p className="hint">小屋上的旗是类别。黑点是新住户。线连着它问到的那几户。拖动黑点，颜色会跟着变。</p>
        </>
      }
    />
  )
}
