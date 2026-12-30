import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { useCanvasSize } from '../hooks/useCanvas.ts'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { clamp, fmt } from '../lib/math.ts'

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

export function GradientDescentLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { wrapRef, size } = useCanvasSize(canvasRef)
  const [kind, setKind] = useState<Landscape>('bowl')
  const [lr, setLr] = useState(0.18)
  const [momentum, setMomentum] = useState(0.6)
  const [start, setStart] = useState<Point>({ x: -3.2, y: 2.4 })
  const [pos, setPos] = useState<Point>(start)
  const [vel, setVel] = useState<Point>({ x: 0, y: 0 })
  const [history, setHistory] = useState<Point[]>([start])
  const [playing, setPlaying] = useState(false)
  const [status, setStatus] = useState('准备就绪')

  const metrics = useMemo(() => evalLand(kind, pos.x, pos.y), [kind, pos])

  const reset = (nextStart = start, nextKind = kind) => {
    setPlaying(false)
    setPos(nextStart)
    setVel({ x: 0, y: 0 })
    setHistory([nextStart])
    setKind(nextKind)
    setStatus('已重置')
  }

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
      setStatus('发散：步长过大，点已冲出可视区域')
    } else if (Math.hypot(gx, gy) < 0.03) {
      setPlaying(false)
      setStatus('接近谷底，梯度已经很小')
    } else if (nextHist.length > 3) {
      const prev = nextHist[nextHist.length - 3]
      const flipped = Math.sign(next.x - current.pos.x) !== Math.sign(current.pos.x - prev.x)
      setStatus(flipped && current.lr > 0.45 ? '出现震荡：学习率偏大' : '正在下降')
    } else {
      setStatus('正在下降')
    }
  }

  usePlayLoop(playing, () => stepOnce(1), 90)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { width, height } = size
    ctx.clearRect(0, 0, width, height)
    const toX = (x: number) => ((x + RANGE) / (RANGE * 2)) * width
    const toY = (y: number) => ((RANGE - y) / (RANGE * 2)) * height

    const img = ctx.createImageData(width, height)
    let maxL = 0.001
    const losses: number[] = []
    for (let py = 0; py < height; py += 1) {
      for (let px = 0; px < width; px += 1) {
        const x = (px / width) * RANGE * 2 - RANGE
        const y = RANGE - (py / height) * RANGE * 2
        const loss = evalLand(kind, x, y).loss
        losses.push(loss)
        if (loss > maxL) maxL = loss
      }
    }
    let i = 0
    for (let p = 0; p < losses.length; p += 1) {
      const t = clamp(losses[p] / maxL, 0, 1)
      img.data[i] = 244 - t * 90
      img.data[i + 1] = 241 - t * 70
      img.data[i + 2] = 232 - t * 40
      img.data[i + 3] = 255
      i += 4
    }
    ctx.putImageData(img, 0, 0)

    ctx.strokeStyle = 'rgba(28,25,23,0.18)'
    ctx.beginPath()
    ctx.moveTo(toX(0), 0)
    ctx.lineTo(toX(0), height)
    ctx.moveTo(0, toY(0))
    ctx.lineTo(width, toY(0))
    ctx.stroke()

    ctx.strokeStyle = '#0f766e'
    ctx.lineWidth = 2
    ctx.beginPath()
    history.forEach((point, index) => {
      const x = toX(point.x)
      const y = toY(point.y)
      if (index === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    })
    ctx.stroke()

    ctx.fillStyle = '#1c1917'
    ctx.beginPath()
    ctx.arc(toX(pos.x), toY(pos.y), 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#b45309'
    ctx.beginPath()
    ctx.arc(toX(start.x), toY(start.y), 4, 0, Math.PI * 2)
    ctx.fill()
  }, [history, kind, pos, size, start])

  const onPointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * RANGE * 2 - RANGE
    const y = RANGE - ((event.clientY - rect.top) / rect.height) * RANGE * 2
    const next = { x: clamp(x, -RANGE, RANGE), y: clamp(y, -RANGE, RANGE) }
    setStart(next)
    reset(next, kind)
  }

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
        <>
          <div className="canvas-wrap" ref={wrapRef}>
            <canvas ref={canvasRef} onPointerDown={onPointer} />
          </div>
          <p className="hint">点击曲面可改起点。黑点是当前位置，橙点是起点，绿线是下降轨迹。</p>
          <div className="metrics">
            <Metric label="损失 L" value={fmt(metrics.loss, 4)} />
            <Metric label="梯度 |∇L|" value={fmt(Math.hypot(metrics.gx, metrics.gy), 4)} />
            <Metric label="位置 (x, y)" value={`${fmt(pos.x, 2)}, ${fmt(pos.y, 2)}`} />
            <Metric label="步数" value={String(history.length - 1)} />
          </div>
          <p className={status.includes('发散') ? 'warn' : 'ok'}>{status}</p>
        </>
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
          <SliderField label="动量 β" value={momentum} min={0} max={0.95} step={0.01} display={fmt(momentum, 2)} onChange={setMomentum} />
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
          <p className="hint">把学习率拉到 0.9 以上，椭圆碗上通常会左右横跳；动量能减轻这种震荡。</p>
        </>
      }
    />
  )
}
