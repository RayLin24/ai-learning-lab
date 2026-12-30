import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { canvasDpr, useCanvasSize } from '../hooks/useCanvas.ts'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.ts'
import { publishLabStatus, subscribeLabCommand, type LabOutcome } from '../lib/labBridge.ts'
import { clamp, fmt, lerp } from '../lib/math.ts'
import './gradientDescentLab.css'

type Landscape = 'bowl' | 'valley'
type Point = { x: number; y: number }

function evalLand(kind: Landscape, x: number, y: number) {
  if (kind === 'bowl') {
    return { loss: 0.5 * (x * x + 2.4 * y * y), gx: x, gy: 2.4 * y }
  }
  const loss = (1 - x) ** 2 + 8 * (y - x * x) ** 2
  const gx = -2 * (1 - x) - 32 * x * (y - x * x)
  const gy = 16 * (y - x * x)
  return { loss, gx, gy }
}

const RANGE = 4
const SLUG = 'gradient-descent'
const DEFAULT_KIND: Landscape = 'bowl'
const DEFAULT_START: Point = { x: -3.2, y: 2.4 }

function outcomeFromStatus(status: string, playing: boolean, steps: number): LabOutcome {
  if (status.includes('发散') || status.includes('冲出')) return 'escaped'
  if (status.includes('谷底')) return 'settled'
  if (status.includes('震荡')) return 'oscillate'
  if (playing || steps > 0) return 'running'
  return 'idle'
}

function paintHeatmap(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  kind: Landscape,
  cssWidth: number,
) {
  const pixelWidth = canvas.width
  const pixelHeight = canvas.height
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  const img = ctx.createImageData(pixelWidth, pixelHeight)
  let maxL = 0.001
  const losses = new Float32Array(pixelWidth * pixelHeight)
  let index = 0
  for (let py = 0; py < pixelHeight; py += 1) {
    for (let px = 0; px < pixelWidth; px += 1) {
      const x = (px / pixelWidth) * RANGE * 2 - RANGE
      const y = RANGE - (py / pixelHeight) * RANGE * 2
      const loss = evalLand(kind, x, y).loss
      losses[index] = loss
      if (loss > maxL) maxL = loss
      index += 1
    }
  }
  let offset = 0
  for (let p = 0; p < losses.length; p += 1) {
    const t = clamp(losses[p] / maxL, 0, 1)
    img.data[offset] = 214 - t * 78
    img.data[offset + 1] = 196 - t * 86
    img.data[offset + 2] = 148 - t * 52
    img.data[offset + 3] = 255
    offset += 4
  }
  ctx.putImageData(img, 0, 0)
  const dpr = canvasDpr(canvas, cssWidth)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function drawContours(
  ctx: CanvasRenderingContext2D,
  kind: Landscape,
  width: number,
  height: number,
) {
  const cols = 42
  const rows = 32
  const grid: number[][] = []
  let maxL = 0.001
  for (let r = 0; r <= rows; r += 1) {
    grid[r] = []
    for (let c = 0; c <= cols; c += 1) {
      const x = (c / cols) * RANGE * 2 - RANGE
      const y = RANGE - (r / rows) * RANGE * 2
      const loss = evalLand(kind, x, y).loss
      grid[r][c] = loss
      if (loss > maxL) maxL = loss
    }
  }

  const lerpPoint = (x1: number, y1: number, v1: number, x2: number, y2: number, v2: number, level: number) => {
    const t = v1 === v2 ? 0.5 : (level - v1) / (v2 - v1)
    return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t }
  }

  ctx.strokeStyle = 'rgba(68, 52, 32, 0.28)'
  ctx.lineWidth = 1
  for (let i = 1; i <= 7; i += 1) {
    const level = (i / 8) * maxL
    ctx.beginPath()
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x0 = (c / cols) * width
        const x1 = ((c + 1) / cols) * width
        const y0 = (r / rows) * height
        const y1 = ((r + 1) / rows) * height
        const v00 = grid[r][c]
        const v10 = grid[r][c + 1]
        const v01 = grid[r + 1][c]
        const v11 = grid[r + 1][c + 1]
        const bits =
          (v00 >= level ? 1 : 0) | (v10 >= level ? 2 : 0) | (v11 >= level ? 4 : 0) | (v01 >= level ? 8 : 0)
        if (bits === 0 || bits === 15) continue
        const top = lerpPoint(x0, y0, v00, x1, y0, v10, level)
        const right = lerpPoint(x1, y0, v10, x1, y1, v11, level)
        const bottom = lerpPoint(x0, y1, v01, x1, y1, v11, level)
        const left = lerpPoint(x0, y0, v00, x0, y1, v01, level)
        const segs: Array<[{ x: number; y: number }, { x: number; y: number }]> = []
        if (bits === 1 || bits === 14) segs.push([left, top])
        else if (bits === 2 || bits === 13) segs.push([top, right])
        else if (bits === 3 || bits === 12) segs.push([left, right])
        else if (bits === 4 || bits === 11) segs.push([right, bottom])
        else if (bits === 6 || bits === 9) segs.push([top, bottom])
        else if (bits === 7 || bits === 8) segs.push([left, bottom])
        else if (bits === 5) segs.push([left, top], [right, bottom])
        else if (bits === 10) segs.push([top, right], [left, bottom])
        segs.forEach(([a, b]) => {
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
        })
      }
    }
    ctx.stroke()
  }
}

function drawFlag(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.strokeStyle = '#7c4a12'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x, y + 10)
  ctx.lineTo(x, y - 16)
  ctx.stroke()
  ctx.fillStyle = '#b45309'
  ctx.beginPath()
  ctx.moveTo(x, y - 16)
  ctx.lineTo(x + 14, y - 11)
  ctx.lineTo(x, y - 6)
  ctx.closePath()
  ctx.fill()
}

function drawBall(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(28,25,23,0.18)'
  ctx.beginPath()
  ctx.ellipse(x + 1, y + 8, 9, 3.5, 0, 0, Math.PI * 2)
  ctx.fill()
  const glow = ctx.createRadialGradient(x - 3, y - 4, 2, x, y, 11)
  glow.addColorStop(0, '#f6f1e7')
  glow.addColorStop(0.35, '#44403c')
  glow.addColorStop(1, '#1c1917')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(x, y, 9, 0, Math.PI * 2)
  ctx.fill()
}

export function GradientDescentLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { wrapRef, size } = useCanvasSize(canvasRef)
  const reducedMotion = usePrefersReducedMotion()
  const [kind, setKind] = useState<Landscape>(DEFAULT_KIND)
  const [lr, setLr] = useState(0.18)
  const [momentum, setMomentum] = useState(0.6)
  const [start, setStart] = useState<Point>(DEFAULT_START)
  const [pos, setPos] = useState<Point>(start)
  const [drawPos, setDrawPos] = useState<Point>(start)
  const [vel, setVel] = useState<Point>({ x: 0, y: 0 })
  const [history, setHistory] = useState<Point[]>([start])
  const [playing, setPlaying] = useState(false)
  const [status, setStatus] = useState('准备就绪')

  const metrics = useMemo(() => evalLand(kind, pos.x, pos.y), [kind, pos])
  const outcome = outcomeFromStatus(status, playing, history.length - 1)

  const reset = useCallback((nextStart = start, nextKind = kind) => {
    setPlaying(false)
    setPos(nextStart)
    setDrawPos(nextStart)
    setVel({ x: 0, y: 0 })
    setHistory([nextStart])
    setKind(nextKind)
    setStatus('已重置')
  }, [kind, start])
  const resetRef = useRef(reset)
  useEffect(() => {
    resetRef.current = reset
  }, [reset])

  const stateRef = useRef({ kind, lr, momentum, pos, vel, history })
  useEffect(() => {
    stateRef.current = { kind, lr, momentum, pos, vel, history }
  }, [history, kind, lr, momentum, pos, vel])

  const stepOnce = (direction: 1 | -1) => {
    const current = stateRef.current
    if (direction === -1) {
      if (current.history.length <= 1) return
      const nextHist = current.history.slice(0, -1)
      const last = nextHist[nextHist.length - 1]
      setHistory(nextHist)
      setPos(last)
      setVel({ x: 0, y: 0 })
      setStatus('回到上一步')
      return
    }
    const { gx, gy } = evalLand(current.kind, current.pos.x, current.pos.y)
    const nextVel = { x: current.momentum * current.vel.x + gx, y: current.momentum * current.vel.y + gy }
    const next = { x: current.pos.x - current.lr * nextVel.x, y: current.pos.y - current.lr * nextVel.y }
    const nextHist = [...current.history, next]
    stateRef.current = { ...current, pos: next, vel: nextVel, history: nextHist }
    setVel(nextVel)
    setPos(next)
    setHistory(nextHist)
    const mag = Math.hypot(next.x, next.y)
    if (!Number.isFinite(mag) || mag > 12) {
      setPlaying(false)
      setStatus('发散：步长过大，小球冲出山谷')
    } else if (Math.hypot(gx, gy) < 0.03) {
      setPlaying(false)
      setStatus('平稳到底：接近谷底，梯度已经很小')
    } else if (nextHist.length > 3) {
      const prev = nextHist[nextHist.length - 3]
      const flippedX = Math.sign(next.x - current.pos.x) !== Math.sign(current.pos.x - prev.x)
      const flippedY = Math.sign(next.y - current.pos.y) !== Math.sign(current.pos.y - prev.y)
      setStatus((flippedX || flippedY) && current.lr > 0.45 ? '出现震荡：学习率偏大' : '正在下降')
    } else {
      setStatus('正在下降')
    }
  }

  usePlayLoop(playing, () => stepOnce(1), 90)

  useEffect(() => {
    return subscribeLabCommand(SLUG, (command) => {
      if (command.type === 'prepare-challenge') {
        setKind(DEFAULT_KIND)
        setStart(DEFAULT_START)
        setLr(typeof command.prepare.lr === 'number' ? command.prepare.lr : 0.9)
        setMomentum(typeof command.prepare.momentum === 'number' ? command.prepare.momentum : 0)
        setPlaying(false)
        setPos(DEFAULT_START)
        setDrawPos(DEFAULT_START)
        setVel({ x: 0, y: 0 })
        setHistory([DEFAULT_START])
        setStatus('挑战参数已设好，请点播放或下一步')
      }
      if (command.type === 'play') setPlaying(true)
      if (command.type === 'reset') resetRef.current()
    })
  }, [])

  useEffect(() => {
    const steps = history.length - 1
    const terminal =
      outcome === 'escaped' || outcome === 'settled' || (outcome === 'oscillate' && !playing && steps >= 10)
    publishLabStatus({
      slug: SLUG,
      outcome,
      lr,
      momentum,
      steps,
      status,
      terminal,
    })
  }, [history.length, lr, momentum, outcome, playing, status])

  const shownPos = reducedMotion ? pos : drawPos

  useEffect(() => {
    if (reducedMotion) return
    let frame = 0
    const from = drawPos
    const started = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / 150)
      setDrawPos({ x: lerp(from.x, pos.x, t), y: lerp(from.y, pos.y, t) })
      if (t < 1) frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
    // drawPos is the animation origin; including it would restart every frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos, reducedMotion])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { width, height } = size
    if (width < 2 || height < 2 || canvas.width < 2 || canvas.height < 2) return

    paintHeatmap(ctx, canvas, kind, width)
    drawContours(ctx, kind, width, height)

    const toX = (x: number) => ((x + RANGE) / (RANGE * 2)) * width
    const toY = (y: number) => ((RANGE - y) / (RANGE * 2)) * height

    ctx.strokeStyle = 'rgba(28,25,23,0.18)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(toX(0), 0)
    ctx.lineTo(toX(0), height)
    ctx.moveTo(0, toY(0))
    ctx.lineTo(width, toY(0))
    ctx.stroke()

    ctx.strokeStyle = '#0f766e'
    ctx.lineWidth = 2.4
    ctx.beginPath()
    history.forEach((point, index) => {
      const x = toX(point.x)
      const y = toY(point.y)
      if (index === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()

    drawFlag(ctx, toX(start.x), toY(start.y))
    drawBall(ctx, toX(shownPos.x), toY(shownPos.y))
  }, [history, kind, shownPos, size, start])

  const onPointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * RANGE * 2 - RANGE
    const y = RANGE - ((event.clientY - rect.top) / rect.height) * RANGE * 2
    const next = { x: clamp(x, -RANGE, RANGE), y: clamp(y, -RANGE, RANGE) }
    setStart(next)
    reset(next, kind)
  }

  const bannerClass =
    outcome === 'settled' || outcome === 'oscillate' || outcome === 'escaped' ? outcome : ''

  return (
    <LabChrome
      toolbar={
        <PlayButtons
          playing={playing}
          onPlay={() => setPlaying((value) => !value)}
          onStep={() => {
            setPlaying(false)
            stepOnce(1)
          }}
          onBack={() => {
            setPlaying(false)
            stepOnce(-1)
          }}
          onReset={() => reset()}
        />
      }
      stage={
        <div className="gd-lab-stage">
          <div className={`gd-status-banner ${bannerClass}`}>{status}</div>
          <div className="canvas-wrap" ref={wrapRef}>
            <canvas ref={canvasRef} onPointerDown={onPointer} aria-label="山地等高线与下山小球" />
          </div>
          <div className="gd-legend">
            <span>
              <i className="gd-swatch ball" /> 下山小球
            </span>
            <span>
              <i className="gd-swatch flag" /> 起点旗帜
            </span>
            <span>
              <i className="gd-swatch trail" /> 下降轨迹
            </span>
          </div>
          <p className="hint">点击山地可改起点。等高线越密，坡越陡。可播放、暂停、单步或重置。</p>
          <div className="metrics">
            <Metric label="损失 L" value={fmt(metrics.loss, 4)} />
            <Metric label="梯度 |∇L|" value={fmt(Math.hypot(metrics.gx, metrics.gy), 4)} />
            <Metric label="位置 (x, y)" value={`${fmt(pos.x, 2)}, ${fmt(pos.y, 2)}`} />
            <Metric label="步数" value={String(history.length - 1)} />
          </div>
          <p className={status.includes('发散') || status.includes('冲出') ? 'warn' : 'ok'}>{status}</p>
        </div>
      }
      side={
        <>
          <div className="field">
            <span className="label">损失曲面</span>
            <div className="btn-row">
              <button type="button" className={`chip ${kind === 'bowl' ? 'active' : ''}`} onClick={() => reset(start, 'bowl')}>
                椭圆碗
              </button>
              <button type="button" className={`chip ${kind === 'valley' ? 'active' : ''}`} onClick={() => reset(start, 'valley')}>
                弯曲山谷
              </button>
            </div>
          </div>
          <SliderField label="学习率 η" value={lr} min={0.02} max={1.05} step={0.01} display={fmt(lr, 2)} onChange={setLr} />
          <SliderField
            label="动量 β"
            value={momentum}
            min={0}
            max={0.95}
            step={0.01}
            display={fmt(momentum, 2)}
            onChange={setMomentum}
          />
          <SliderField
            label="起点 x"
            value={start.x}
            min={-3.6}
            max={3.6}
            step={0.1}
            display={fmt(start.x, 1)}
            onChange={(x) => {
              const next = { ...start, x }
              setStart(next)
              reset(next, kind)
            }}
          />
          <SliderField
            label="起点 y"
            value={start.y}
            min={-3.6}
            max={3.6}
            step={0.1}
            display={fmt(start.y, 1)}
            onChange={(y) => {
              const next = { ...start, y }
              setStart(next)
              reset(next, kind)
            }}
          />
          <p className="hint">动量为 0 时，把学习率拉到 0.90，椭圆碗上通常会左右横跳并冲出山谷；加上动量后同样步长往往能稳住。</p>
        </>
      }
    />
  )
}
