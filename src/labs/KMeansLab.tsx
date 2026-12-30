import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { useCanvasSize } from '../hooks/useCanvas.ts'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { fillCanvasPixels, restoreCssTransform } from '../lib/canvasPaint.ts'
import { asNumber, asString, publishLabStatus, subscribeLabCommand } from '../lib/labBridge.ts'
import { fmt, mulberry32 } from '../lib/math.ts'

type Point = { x: number; y: number }
type Preset = 'blobs' | 'scattered' | 'rings'
type Phase = 'init' | 'assign' | 'update' | 'done'

const SLUG = 'kmeans'
const COLORS = ['#0f766e', '#be123c', '#4338ca', '#b45309', '#0369a1', '#3f6212']

function makeData(preset: Preset): Point[] {
  const rand = mulberry32(preset === 'blobs' ? 3 : preset === 'rings' ? 9 : 5)
  const points: Point[] = []
  const gauss = (cx: number, cy: number, n: number, s: number) => {
    for (let i = 0; i < n; i += 1) {
      const u = Math.max(1e-6, rand())
      const v = rand()
      const mag = Math.sqrt(-2 * Math.log(u)) * s
      points.push({ x: cx + mag * Math.cos(2 * Math.PI * v), y: cy + mag * Math.sin(2 * Math.PI * v) })
    }
  }
  if (preset === 'blobs') {
    gauss(0.28, 0.3, 28, 0.06)
    gauss(0.7, 0.32, 28, 0.06)
    gauss(0.5, 0.72, 28, 0.06)
  } else if (preset === 'scattered') {
    for (let i = 0; i < 80; i += 1) points.push({ x: 0.1 + rand() * 0.8, y: 0.1 + rand() * 0.8 })
  } else {
    for (let i = 0; i < 50; i += 1) {
      const a = rand() * Math.PI * 2
      points.push({ x: 0.5 + Math.cos(a) * 0.16, y: 0.5 + Math.sin(a) * 0.16 })
    }
    for (let i = 0; i < 50; i += 1) {
      const a = rand() * Math.PI * 2
      points.push({ x: 0.5 + Math.cos(a) * 0.34, y: 0.5 + Math.sin(a) * 0.34 })
    }
  }
  return points
}

function initCenters(points: Point[], k: number, seed: number): Point[] {
  const rand = mulberry32(seed)
  const copy = [...points]
  const centers: Point[] = []
  for (let i = 0; i < k && copy.length; i += 1) {
    const idx = Math.floor(rand() * copy.length)
    centers.push({ ...copy[idx] })
    copy.splice(idx, 1)
  }
  return centers
}

function assign(points: Point[], centers: Point[]) {
  return points.map((point) => {
    let best = 0
    let bestD = Infinity
    centers.forEach((center, index) => {
      const d = (point.x - center.x) ** 2 + (point.y - center.y) ** 2
      if (d < bestD) {
        bestD = d
        best = index
      }
    })
    return best
  })
}

function update(points: Point[], labels: number[], k: number, fallback: Point[]) {
  return Array.from({ length: k }, (_, j) => {
    const group = points.filter((_, i) => labels[i] === j)
    if (!group.length) return fallback[j]
    return {
      x: group.reduce((s, p) => s + p.x, 0) / group.length,
      y: group.reduce((s, p) => s + p.y, 0) / group.length,
    }
  })
}

function inertia(points: Point[], labels: number[], centers: Point[]) {
  return points.reduce((sum, point, i) => {
    const c = centers[labels[i]]
    return sum + (point.x - c.x) ** 2 + (point.y - c.y) ** 2
  }, 0)
}

function ringsOutcome(labels: number[]): 'inout' | 'angle' {
  if (labels.length < 100 || labels[0] < 0) return 'angle'
  const inner = labels.slice(0, 50)
  const outer = labels.slice(50)
  const inner0 = inner.filter((label) => label === 0).length / 50
  const outer0 = outer.filter((label) => label === 0).length / 50
  const separated = (inner0 > 0.8 && outer0 < 0.2) || (inner0 < 0.2 && outer0 > 0.8)
  return separated ? 'inout' : 'angle'
}

function drawFlag(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.strokeStyle = '#1c1917'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x, y + 12)
  ctx.lineTo(x, y - 16)
  ctx.stroke()
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(x, y - 16)
  ctx.lineTo(x + 16, y - 10)
  ctx.lineTo(x, y - 4)
  ctx.closePath()
  ctx.fill()
}

function drawStudent(ctx: CanvasRenderingContext2D, x: number, y: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y - 5, 3.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillRect(x - 3, y - 1, 6, 8)
}

export function KMeansLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { wrapRef, size } = useCanvasSize(canvasRef)
  const [preset, setPreset] = useState<Preset>('blobs')
  const [k, setK] = useState(3)
  const [seed, setSeed] = useState(1)
  const points = useMemo(() => makeData(preset), [preset])
  const [centers, setCenters] = useState<Point[]>(() => initCenters(makeData('blobs'), 3, 1))
  const [labels, setLabels] = useState<number[]>(() => Array(makeData('blobs').length).fill(-1))
  const [phase, setPhase] = useState<Phase>('init')
  const [playing, setPlaying] = useState(false)
  const [iter, setIter] = useState(0)
  const history = useRef<Array<{ centers: Point[]; labels: number[]; phase: Phase; iter: number }>>([])
  const dragIndex = useRef<number | null>(null)
  const challengeArmed = useRef(false)

  const reset = (nextPreset = preset, nextK = k, nextSeed = seed) => {
    const data = makeData(nextPreset)
    const nextCenters = initCenters(data, nextK, nextSeed)
    setPlaying(false)
    setPreset(nextPreset)
    setK(nextK)
    setSeed(nextSeed)
    setCenters(nextCenters)
    setLabels(Array(data.length).fill(-1))
    setPhase('init')
    setIter(0)
    history.current = []
  }

  const snapshot = () => {
    history.current.push({
      centers: centers.map((c) => ({ ...c })),
      labels: [...labels],
      phase,
      iter,
    })
  }

  const step = () => {
    snapshot()
    if (phase === 'init' || phase === 'update') {
      const nextLabels = assign(points, centers)
      setLabels(nextLabels)
      setPhase('assign')
      return
    }
    if (phase === 'assign') {
      const nextCenters = update(points, labels, k, centers)
      const shift = nextCenters.reduce((s, c, i) => s + Math.hypot(c.x - centers[i].x, c.y - centers[i].y), 0)
      setCenters(nextCenters)
      setIter((value) => value + 1)
      if (shift < 0.004 || iter > 18) {
        setPhase('done')
        setPlaying(false)
      } else {
        setPhase('update')
      }
    }
  }

  const back = () => {
    const prev = history.current.pop()
    if (!prev) return
    setPlaying(false)
    setCenters(prev.centers)
    setLabels(prev.labels)
    setPhase(prev.phase)
    setIter(prev.iter)
  }

  usePlayLoop(playing && phase !== 'done', step, 420)

  useEffect(() => {
    return subscribeLabCommand(SLUG, (command) => {
      if (command.type === 'prepare-challenge') {
        const nextPreset = asString(command.prepare.preset, 'rings') === 'blobs' ? 'blobs' : asString(command.prepare.preset, 'rings') === 'scattered' ? 'scattered' : 'rings'
        const nextK = asNumber(command.prepare.k, 2)
        challengeArmed.current = true
        reset(nextPreset, nextK, seed)
      }
      if (command.type === 'play') setPlaying(true)
      if (command.type === 'reset') {
        challengeArmed.current = false
        reset()
      }
    })
  }, [seed])

  useEffect(() => {
    const outcome = preset === 'rings' && phase === 'done' ? ringsOutcome(labels) : 'idle'
    publishLabStatus({
      slug: SLUG,
      outcome,
      status: phase === 'done' ? `收敛结果 ${outcome}` : '尚未收敛',
      terminal: Boolean(challengeArmed.current && preset === 'rings' && k === 2 && phase === 'done'),
    })
  }, [k, labels, phase, preset])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { width, height } = size
    if (width < 2 || height < 2 || canvas.width < 2 || canvas.height < 2) return
    fillCanvasPixels(ctx, canvas, () => [255, 253, 248, 255])
    restoreCssTransform(ctx, canvas, width)
    points.forEach((point, index) => {
      const label = labels[index]
      drawStudent(ctx, point.x * width, point.y * height, label < 0 ? '#a8a29e' : COLORS[label % COLORS.length])
    })
    centers.forEach((center, index) => {
      drawFlag(ctx, center.x * width, center.y * height, COLORS[index % COLORS.length])
    })
  }, [centers, labels, points, size])

  const locate = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: Math.min(0.98, Math.max(0.02, (event.clientX - rect.left) / rect.width)),
      y: Math.min(0.98, Math.max(0.02, (event.clientY - rect.top) / rect.height)),
    }
  }

  const phaseText =
    phase === 'init' ? '已插好旗，下一步同学跑向旗' : phase === 'assign' ? '同学已站队，下一步移动旗' : phase === 'update' ? '旗已移到中心，下一步重新站队' : '队伍已稳定'

  return (
    <LabChrome
      toolbar={
        <PlayButtons
          playing={playing}
          onPlay={() => {
            if (phase === 'done') reset()
            setPlaying((value) => !value)
          }}
          onStep={() => {
            setPlaying(false)
            if (phase !== 'done') step()
          }}
          onBack={back}
          onReset={() => reset()}
        />
      }
      stage={
        <>
          <div className="canvas-wrap" ref={wrapRef}>
            <canvas
              ref={canvasRef}
              aria-label="操场小旗与同学站队"
              onPointerDown={(event) => {
                if (phase !== 'init') return
                const pos = locate(event)
                let best = 0
                let bestD = Infinity
                centers.forEach((center, index) => {
                  const d = Math.hypot(center.x - pos.x, center.y - pos.y)
                  if (d < bestD) {
                    bestD = d
                    best = index
                  }
                })
                if (bestD < 0.08) {
                  dragIndex.current = best
                  event.currentTarget.setPointerCapture(event.pointerId)
                }
              }}
              onPointerMove={(event) => {
                if (dragIndex.current === null) return
                const pos = locate(event)
                const index = dragIndex.current
                setCenters((prev) => prev.map((center, i) => (i === index ? pos : center)))
              }}
              onPointerUp={() => {
                dragIndex.current = null
              }}
            />
          </div>
          <div className="metrics">
            <Metric label="当前阶段" value={phaseText} />
            <Metric label="迭代轮次" value={String(iter)} />
            <Metric label="簇内平方和" value={labels[0] < 0 ? '—' : fmt(inertia(points, labels, centers), 3)} />
            <Metric label="样本数" value={String(points.length)} />
          </div>
        </>
      }
      side={
        <>
          <SliderField
            label="旗数 K"
            value={k}
            min={2}
            max={6}
            step={1}
            onChange={(value) => reset(preset, value, seed)}
          />
          <div className="field">
            <span className="label">数据预设</span>
            <div className="btn-row">
              <button type="button" className={`chip ${preset === 'blobs' ? 'active' : ''}`} onClick={() => reset('blobs', k, seed)}>
                团状簇
              </button>
              <button type="button" className={`chip ${preset === 'scattered' ? 'active' : ''}`} onClick={() => reset('scattered', k, seed)}>
                散点
              </button>
              <button type="button" className={`chip ${preset === 'rings' ? 'active' : ''}`} onClick={() => reset('rings', 2, seed)}>
                圆环
              </button>
            </div>
          </div>
          <button type="button" className="ghost-btn" onClick={() => reset(preset, k, seed + 1)}>
            换一组初始旗
          </button>
          <p className="hint">彩旗是中心，小人是同学。初始化阶段可拖动旗的位置。圆环数据上，K-Means 往往会按角度切开，而不是分成内外圈。</p>
        </>
      }
    />
  )
}
