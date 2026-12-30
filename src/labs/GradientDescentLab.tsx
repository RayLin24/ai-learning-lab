import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { useCanvasSize } from '../hooks/useCanvas.ts'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.ts'
import { publishLabStatus, subscribeLabCommand, type LabOutcome } from '../lib/labBridge.ts'
import { paintLabFrame } from '../lib/labCanvas.ts'
import { clamp, fmt, lerp } from '../lib/math.ts'
import './gradientDescentLab.css'

type Landscape = 'bowl' | 'valley' | 'saddle'
type Point = { x: number; y: number }
type RunnerId = 'plain' | 'momentum'

type Runner = {
  id: RunnerId
  pos: Point
  vel: Point
  history: Point[]
}

const RANGE = 4
const SLUG = 'gradient-descent'
const DEFAULT_KIND: Landscape = 'bowl'
const DEFAULT_START: Point = { x: -3.2, y: 2.4 }
const SADDLE_START: Point = { x: 0.08, y: 0.03 }
const STEP_MS = 180
const PLAY_MS = 190
const PLAIN_COLOR = '#b45309'
const MOMENTUM_COLOR = '#0f766e'
const GRAD_COLOR = '#b42318'
const VEL_COLOR = '#1d4ed8'

function evalLand(kind: Landscape, x: number, y: number) {
  if (kind === 'bowl') {
    return { loss: 0.5 * (x * x + 2.4 * y * y), gx: x, gy: 2.4 * y }
  }
  if (kind === 'saddle') {
    return { loss: 0.5 * (x * x - y * y), gx: x, gy: -y }
  }
  const loss = (1 - x) ** 2 + 8 * (y - x * x) ** 2
  const gx = -2 * (1 - x) - 32 * x * (y - x * x)
  const gy = 16 * (y - x * x)
  return { loss, gx, gy }
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3
}

function outcomeFromStatus(status: string, playing: boolean, steps: number): LabOutcome {
  if (status.includes('发散') || status.includes('冲出')) return 'escaped'
  if (status.includes('谷底')) return 'settled'
  if (status.includes('震荡')) return 'oscillate'
  if (playing || steps > 0) return 'running'
  return 'idle'
}

function makeRunner(id: RunnerId, start: Point): Runner {
  return { id, pos: start, vel: { x: 0, y: 0 }, history: [start] }
}

function stepRunner(kind: Landscape, runner: Runner, lr: number, momentum: number): Runner {
  const { gx, gy } = evalLand(kind, runner.pos.x, runner.pos.y)
  const nextVel = { x: momentum * runner.vel.x + gx, y: momentum * runner.vel.y + gy }
  const next = { x: runner.pos.x - lr * nextVel.x, y: runner.pos.y - lr * nextVel.y }
  return { ...runner, pos: next, vel: nextVel, history: [...runner.history, next] }
}

function rewindRunner(runner: Runner): Runner {
  if (runner.history.length <= 1) return runner
  const history = runner.history.slice(0, -1)
  return { ...runner, history, pos: history[history.length - 1], vel: { x: 0, y: 0 } }
}

function jumpRunner(runner: Runner, step: number): Runner {
  const index = clamp(step, 0, runner.history.length - 1)
  const history = runner.history.slice(0, index + 1)
  return { ...runner, history, pos: history[history.length - 1], vel: { x: 0, y: 0 } }
}

function statusFor(kind: Landscape, runner: Runner, lr: number, gx: number, gy: number) {
  const mag = Math.hypot(runner.pos.x, runner.pos.y)
  if (!Number.isFinite(mag) || mag > 12) return '发散：步长过大，小球冲出山谷'
  if (kind === 'saddle' && mag < 0.22 && Math.hypot(gx, gy) < 0.12) {
    return '梯度接近 0，但不是谷底'
  }
  if (Math.hypot(gx, gy) < 0.03) {
    return '平稳到底：接近谷底，梯度已经很小'
  }
  if (runner.history.length > 3) {
    const prev = runner.history[runner.history.length - 3]
    const mid = runner.history[runner.history.length - 2]
    const flippedX = Math.sign(runner.pos.x - mid.x) !== Math.sign(mid.x - prev.x)
    const flippedY = Math.sign(runner.pos.y - mid.y) !== Math.sign(mid.y - prev.y)
    if ((flippedX || flippedY) && lr > 0.45) return '出现震荡：学习率偏大'
  }
  return '正在下降'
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
  let minL = Infinity
  let maxL = -Infinity
  for (let r = 0; r <= rows; r += 1) {
    grid[r] = []
    for (let c = 0; c <= cols; c += 1) {
      const x = (c / cols) * RANGE * 2 - RANGE
      const y = RANGE - (r / rows) * RANGE * 2
      const loss = evalLand(kind, x, y).loss
      grid[r][c] = loss
      if (loss < minL) minL = loss
      if (loss > maxL) maxL = loss
    }
  }
  const span = Math.max(1e-6, maxL - minL)

  const lerpPoint = (x1: number, y1: number, v1: number, x2: number, y2: number, v2: number, level: number) => {
    const t = v1 === v2 ? 0.5 : (level - v1) / (v2 - v1)
    return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t }
  }

  ctx.strokeStyle = 'rgba(68, 52, 32, 0.28)'
  ctx.lineWidth = 1
  for (let i = 1; i <= 7; i += 1) {
    const level = minL + (i / 8) * span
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

function drawBall(ctx: CanvasRenderingContext2D, x: number, y: number, fill: string, rim: string) {
  ctx.fillStyle = 'rgba(28,25,23,0.18)'
  ctx.beginPath()
  ctx.ellipse(x + 1, y + 8, 9, 3.5, 0, 0, Math.PI * 2)
  ctx.fill()
  const glow = ctx.createRadialGradient(x - 3, y - 4, 2, x, y, 11)
  glow.addColorStop(0, '#f6f1e7')
  glow.addColorStop(0.35, fill)
  glow.addColorStop(1, rim)
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(x, y, 9, 0, Math.PI * 2)
  ctx.fill()
}

function drawArrow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dx: number,
  dy: number,
  color: string,
  label?: string,
) {
  const len = Math.hypot(dx, dy)
  if (len < 1.5) return
  const ux = dx / len
  const uy = dy / len
  const tipX = x + dx
  const tipY = y + dy
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(tipX, tipY)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(tipX, tipY)
  ctx.lineTo(tipX - ux * 8 - uy * 4, tipY - uy * 8 + ux * 4)
  ctx.lineTo(tipX - ux * 8 + uy * 4, tipY - uy * 8 - ux * 4)
  ctx.closePath()
  ctx.fill()
  if (label) {
    ctx.font = '11px sans-serif'
    ctx.fillText(label, tipX + 6, tipY - 4)
  }
}

function drawTrail(
  ctx: CanvasRenderingContext2D,
  history: Point[],
  toX: (x: number) => number,
  toY: (y: number) => number,
  color: string,
  dashed: boolean,
  dotRadius: number,
) {
  if (history.length === 0) return
  ctx.lineWidth = 2.4
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  if (dashed) ctx.setLineDash([7, 5])
  else ctx.setLineDash([])
  for (let i = 1; i < history.length; i += 1) {
    const t = history.length === 1 ? 1 : i / (history.length - 1)
    ctx.strokeStyle = color
    ctx.globalAlpha = 0.18 + 0.82 * t
    ctx.beginPath()
    ctx.moveTo(toX(history[i - 1].x), toY(history[i - 1].y))
    ctx.lineTo(toX(history[i].x), toY(history[i].y))
    ctx.stroke()
  }
  ctx.setLineDash([])
  history.forEach((point, index) => {
    const t = history.length === 1 ? 1 : index / (history.length - 1)
    ctx.globalAlpha = 0.28 + 0.72 * t
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.arc(toX(point.x), toY(point.y), dotRadius, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.globalAlpha = 1
}

function arrowScale(width: number) {
  return clamp(width / 640, 0.55, 1.2)
}

export function GradientDescentLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const lossRef = useRef<HTMLCanvasElement | null>(null)
  const { wrapRef, size } = useCanvasSize(canvasRef)
  const { wrapRef: lossWrapRef, size: lossSize } = useCanvasSize(lossRef)
  const reducedMotion = usePrefersReducedMotion()
  const [kind, setKind] = useState<Landscape>(DEFAULT_KIND)
  const [lr, setLr] = useState(0.18)
  const [momentum, setMomentum] = useState(0.6)
  const [race, setRace] = useState(false)
  const [start, setStart] = useState<Point>(DEFAULT_START)
  const [plain, setPlain] = useState<Runner>(() => makeRunner('plain', DEFAULT_START))
  const [mom, setMom] = useState<Runner>(() => makeRunner('momentum', DEFAULT_START))
  const [drawPlain, setDrawPlain] = useState<Point>(DEFAULT_START)
  const [drawMom, setDrawMom] = useState<Point>(DEFAULT_START)
  const [playing, setPlaying] = useState(false)
  const [status, setStatus] = useState('准备就绪')
  const [hoverStep, setHoverStep] = useState<number | null>(null)

  const raceMomentum = momentum > 0 ? momentum : 0.6
  const history = mom.history
  const pos = mom.pos
  const metrics = useMemo(() => evalLand(kind, pos.x, pos.y), [kind, pos])
  const outcome = outcomeFromStatus(status, playing, history.length - 1)

  const resetRunners = useCallback((nextStart: Point) => {
    setPlain(makeRunner('plain', nextStart))
    setMom(makeRunner('momentum', nextStart))
    setDrawPlain(nextStart)
    setDrawMom(nextStart)
  }, [])

  const reset = useCallback(
    (nextStart = start, nextKind = kind) => {
      setPlaying(false)
      setStart(nextStart)
      setKind(nextKind)
      resetRunners(nextStart)
      setStatus('已重置')
    },
    [kind, resetRunners, start],
  )
  const resetRef = useRef(reset)
  useEffect(() => {
    resetRef.current = reset
  }, [reset])

  const stateRef = useRef({ kind, lr, momentum, race, raceMomentum, plain, mom })
  useEffect(() => {
    stateRef.current = { kind, lr, momentum, race, raceMomentum, plain, mom }
  }, [kind, lr, mom, momentum, plain, race, raceMomentum])

  const applyStatus = (nextKind: Landscape, runner: Runner, nextLr: number) => {
    const { gx, gy } = evalLand(nextKind, runner.pos.x, runner.pos.y)
    const nextStatus = statusFor(nextKind, runner, nextLr, gx, gy)
    if (nextStatus.includes('发散') || nextStatus.includes('谷底')) {
      setPlaying(false)
    }
    setStatus(nextStatus)
  }

  const stepOnce = (direction: 1 | -1) => {
    const current = stateRef.current
    if (direction === -1) {
      if (current.mom.history.length <= 1) return
      const nextPlain = rewindRunner(current.plain)
      const nextMom = rewindRunner(current.mom)
      setPlain(nextPlain)
      setMom(nextMom)
      setDrawPlain(nextPlain.pos)
      setDrawMom(nextMom.pos)
      setStatus('回到上一步')
      return
    }
    const nextPlain = current.race ? stepRunner(current.kind, current.plain, current.lr, 0) : current.plain
    const nextMom = stepRunner(current.kind, current.mom, current.lr, current.race ? current.raceMomentum : current.momentum)
    stateRef.current = { ...current, plain: nextPlain, mom: nextMom }
    setPlain(nextPlain)
    setMom(nextMom)
    if (current.race) {
      const magA = Math.hypot(nextPlain.pos.x, nextPlain.pos.y)
      const magB = Math.hypot(nextMom.pos.x, nextMom.pos.y)
      if (!Number.isFinite(magA) || magA > 12 || !Number.isFinite(magB) || magB > 12) {
        setPlaying(false)
        setStatus('发散：有小球冲出山谷')
        return
      }
      const gA = evalLand(current.kind, nextPlain.pos.x, nextPlain.pos.y)
      const gB = evalLand(current.kind, nextMom.pos.x, nextMom.pos.y)
      if (current.kind === 'saddle' && Math.hypot(nextMom.pos.x, nextMom.pos.y) < 0.22 && Math.hypot(gB.gx, gB.gy) < 0.12) {
        setStatus('梯度接近 0，但不是谷底')
        return
      }
      if (Math.hypot(gA.gx, gA.gy) < 0.03 && Math.hypot(gB.gx, gB.gy) < 0.03 && current.kind !== 'saddle') {
        setPlaying(false)
        setStatus('平稳到底：接近谷底，梯度已经很小')
        return
      }
      setStatus('两球同时在下山')
      return
    }
    applyStatus(current.kind, nextMom, current.lr)
  }

  usePlayLoop(playing, () => stepOnce(1), PLAY_MS)

  useEffect(() => {
    return subscribeLabCommand(SLUG, (command) => {
      if (command.type === 'prepare-challenge') {
        setRace(false)
        setKind(DEFAULT_KIND)
        setStart(DEFAULT_START)
        setLr(typeof command.prepare.lr === 'number' ? command.prepare.lr : 0.9)
        setMomentum(typeof command.prepare.momentum === 'number' ? command.prepare.momentum : 0)
        setPlaying(false)
        resetRunners(DEFAULT_START)
        setStatus('挑战参数已设好，请点播放或下一步')
      }
      if (command.type === 'play') setPlaying(true)
      if (command.type === 'reset') resetRef.current()
    })
  }, [resetRunners])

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

  useEffect(() => {
    if (reducedMotion) return
    let frame = 0
    const fromPlain = drawPlain
    const fromMom = drawMom
    const started = performance.now()
    const tick = (now: number) => {
      const t = easeOutCubic(Math.min(1, (now - started) / STEP_MS))
      setDrawPlain({ x: lerp(fromPlain.x, plain.pos.x, t), y: lerp(fromPlain.y, plain.pos.y, t) })
      setDrawMom({ x: lerp(fromMom.x, mom.pos.x, t), y: lerp(fromMom.y, mom.pos.y, t) })
      if (t < 1) frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
    // draw positions are animation origins; including them would restart every frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mom.pos, plain.pos, reducedMotion])

  const shownPlain = reducedMotion ? plain.pos : drawPlain
  const shownMom = reducedMotion ? mom.pos : drawMom

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const pixelWidth = canvas.width
    const pixelHeight = canvas.height
    if (pixelWidth < 2 || pixelHeight < 2) return
    const losses = new Float32Array(pixelWidth * pixelHeight)
    let minL = Infinity
    let maxL = -Infinity
    let index = 0
    for (let py = 0; py < pixelHeight; py += 1) {
      for (let px = 0; px < pixelWidth; px += 1) {
        const x = (px / pixelWidth) * RANGE * 2 - RANGE
        const y = RANGE - (py / pixelHeight) * RANGE * 2
        const loss = evalLand(kind, x, y).loss
        losses[index] = loss
        if (loss < minL) minL = loss
        if (loss > maxL) maxL = loss
        index += 1
      }
    }
    const span = Math.max(1e-6, maxL - minL)
    const dotRadius = Math.max(2, size.width < 420 ? 2.4 : 2.8)
    const scale = arrowScale(size.width)

    paintLabFrame(
      canvas,
      size,
      (px, py, width) => {
        const t = clamp((losses[py * width + px] - minL) / span, 0, 1)
        return [Math.round(214 - t * 78), Math.round(196 - t * 86), Math.round(148 - t * 52), 255]
      },
      (ctx, width, height) => {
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

        if (race) {
          drawTrail(ctx, plain.history, toX, toY, PLAIN_COLOR, false, dotRadius)
          drawTrail(ctx, mom.history, toX, toY, MOMENTUM_COLOR, true, dotRadius)
        } else {
          drawTrail(ctx, mom.history, toX, toY, MOMENTUM_COLOR, false, dotRadius)
        }

        drawFlag(ctx, toX(start.x), toY(start.y))

        const paintArrows = (shown: Point, runner: Runner, showVel: boolean) => {
          const { gx, gy } = evalLand(kind, shown.x, shown.y)
          const gMag = Math.hypot(gx, gy)
          const gLen = clamp(12 + gMag * 6, 12, 52) * scale
          if (gMag > 1e-6) {
            drawArrow(ctx, toX(shown.x), toY(shown.y), (-gx / gMag) * gLen, (gy / gMag) * gLen, GRAD_COLOR)
          }
          if (showVel) {
            const vMag = Math.hypot(runner.vel.x, runner.vel.y)
            const vLen = clamp(10 + vMag * 5, 10, 48) * scale
            if (vMag > 1e-6) {
              drawArrow(
                ctx,
                toX(shown.x),
                toY(shown.y),
                (-runner.vel.x / vMag) * vLen,
                (runner.vel.y / vMag) * vLen,
                VEL_COLOR,
                '速度',
              )
            }
          }
        }

        if (race) {
          paintArrows(shownPlain, plain, false)
          paintArrows(shownMom, mom, raceMomentum > 0)
          drawBall(ctx, toX(shownPlain.x), toY(shownPlain.y), '#d97706', '#7c2d12')
          drawBall(ctx, toX(shownMom.x), toY(shownMom.y), '#0f766e', '#134e4a')
        } else {
          paintArrows(shownMom, mom, momentum > 0)
          drawBall(ctx, toX(shownMom.x), toY(shownMom.y), '#44403c', '#1c1917')
        }
      },
      { reducedMotion },
    )
  }, [kind, mom, plain, race, raceMomentum, reducedMotion, shownMom, shownPlain, size, start, momentum])

  const lossSeries = useMemo(() => {
    const momLoss = mom.history.map((point) => evalLand(kind, point.x, point.y).loss)
    const plainLoss = plain.history.map((point) => evalLand(kind, point.x, point.y).loss)
    return { momLoss, plainLoss }
  }, [kind, mom.history, plain.history])

  useEffect(() => {
    const canvas = lossRef.current
    if (!canvas) return
    paintLabFrame(
      canvas,
      lossSize,
      () => [255, 253, 248, 255],
      (ctx, width, height) => {
        const padL = 36
        const padR = 10
        const padT = 12
        const padB = 22
        const plotW = Math.max(1, width - padL - padR)
        const plotH = Math.max(1, height - padT - padB)
        const series = race ? [...lossSeries.plainLoss, ...lossSeries.momLoss] : lossSeries.momLoss
        const maxSteps = Math.max(1, mom.history.length - 1, race ? plain.history.length - 1 : 0)
        let minL = Math.min(...series, 0)
        let maxL = Math.max(...series, 0.001)
        if (!Number.isFinite(minL) || !Number.isFinite(maxL) || minL === maxL) {
          minL -= 0.5
          maxL += 0.5
        }
        const xOf = (step: number) => padL + (step / maxSteps) * plotW
        const yOf = (loss: number) => padT + (1 - (loss - minL) / (maxL - minL)) * plotH

        ctx.strokeStyle = '#e4ddd0'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(padL, padT)
        ctx.lineTo(padL, padT + plotH)
        ctx.lineTo(padL + plotW, padT + plotH)
        ctx.stroke()

        ctx.fillStyle = '#6f675f'
        ctx.font = '11px sans-serif'
        ctx.fillText('损失', 6, 14)
        ctx.fillText('步数', width - 36, height - 6)

        const drawLine = (values: number[], color: string, dashed: boolean) => {
          if (values.length === 0) return
          ctx.strokeStyle = color
          ctx.lineWidth = 2
          ctx.setLineDash(dashed ? [6, 4] : [])
          ctx.beginPath()
          values.forEach((loss, step) => {
            const x = xOf(step)
            const y = yOf(loss)
            if (step === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          })
          ctx.stroke()
          ctx.setLineDash([])
          values.forEach((loss, step) => {
            ctx.fillStyle = color
            ctx.beginPath()
            ctx.arc(xOf(step), yOf(loss), Math.max(2, width < 420 ? 2.2 : 2.6), 0, Math.PI * 2)
            ctx.fill()
          })
        }

        if (race) {
          drawLine(lossSeries.plainLoss, PLAIN_COLOR, false)
          drawLine(lossSeries.momLoss, MOMENTUM_COLOR, true)
        } else {
          drawLine(lossSeries.momLoss, MOMENTUM_COLOR, false)
        }

        const mark = hoverStep ?? mom.history.length - 1
        ctx.strokeStyle = 'rgba(28,25,23,0.35)'
        ctx.beginPath()
        ctx.moveTo(xOf(mark), padT)
        ctx.lineTo(xOf(mark), padT + plotH)
        ctx.stroke()
      },
    )
  }, [hoverStep, lossSeries, lossSize, mom.history.length, plain.history.length, race])

  const jumpToStep = (step: number) => {
    setPlaying(false)
    const nextPlain = jumpRunner(plain, step)
    const nextMom = jumpRunner(mom, step)
    setPlain(nextPlain)
    setMom(nextMom)
    setDrawPlain(nextPlain.pos)
    setDrawMom(nextMom.pos)
    setStatus(`跳回第 ${Math.min(step, mom.history.length - 1)} 步`)
  }

  const stepFromLossEvent = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const padL = 36
    const padR = 10
    const plotW = Math.max(1, rect.width - padL - padR)
    const maxSteps = Math.max(1, mom.history.length - 1)
    const x = event.clientX - rect.left
    return clamp(Math.round(((x - padL) / plotW) * maxSteps), 0, maxSteps)
  }

  const onPointer = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * RANGE * 2 - RANGE
    const y = RANGE - ((event.clientY - rect.top) / rect.height) * RANGE * 2
    const next = { x: clamp(x, -RANGE, RANGE), y: clamp(y, -RANGE, RANGE) }
    setStart(next)
    reset(next, kind)
  }

  const bannerClass =
    outcome === 'settled' || outcome === 'oscillate' || outcome === 'escaped'
      ? outcome
      : status.includes('不是谷底')
        ? 'saddle'
        : ''

  const landscapeHint =
    kind === 'saddle'
      ? '鞍点附近坡很缓。梯度接近 0，但不是谷底：一边往下掉，一边往上翘。'
      : '点击山地可改起点。等高线越密，坡越陡。红箭头指向下坡，蓝箭头是实际迈出的速度。'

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
          <div className="gd-loss-wrap" ref={lossWrapRef}>
            <canvas
              ref={lossRef}
              aria-label="损失随步数变化的曲线，点击可跳回对应步"
              onPointerMove={(event) => setHoverStep(stepFromLossEvent(event))}
              onPointerLeave={() => setHoverStep(null)}
              onPointerDown={(event) => jumpToStep(stepFromLossEvent(event))}
            />
          </div>
          <div className="gd-legend">
            {race ? (
              <>
                <span>
                  <i className="gd-swatch plain" /> 无动量 · 实线
                </span>
                <span>
                  <i className="gd-swatch mom" /> 有动量 · 虚线
                </span>
              </>
            ) : (
              <>
                <span>
                  <i className="gd-swatch ball" /> 下山小球
                </span>
                <span>
                  <i className="gd-swatch trail" /> 下降轨迹
                </span>
              </>
            )}
            <span>
              <i className="gd-swatch flag" /> 起点旗帜
            </span>
            <span>
              <i className="gd-swatch grad" /> 负梯度
            </span>
            <span>
              <i className="gd-swatch vel" /> 速度
            </span>
          </div>
          <p className="hint">{landscapeHint} 点下面的损失曲线，可以跳回那一步。</p>
          <div className="metrics">
            <Metric label="损失 L" value={fmt(metrics.loss, 4)} />
            <Metric label="梯度 |∇L|" value={fmt(Math.hypot(metrics.gx, metrics.gy), 4)} />
            <Metric label="位置 (x, y)" value={`${fmt(pos.x, 2)}, ${fmt(pos.y, 2)}`} />
            <Metric label="步数" value={String(history.length - 1)} />
          </div>
          {race ? (
            <div className="metrics">
              <Metric label="无动量损失" value={fmt(evalLand(kind, plain.pos.x, plain.pos.y).loss, 4)} />
              <Metric label="有动量损失" value={fmt(evalLand(kind, mom.pos.x, mom.pos.y).loss, 4)} />
            </div>
          ) : null}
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
              <button
                type="button"
                className={`chip ${kind === 'saddle' ? 'active' : ''}`}
                onClick={() => reset(SADDLE_START, 'saddle')}
              >
                鞍点
              </button>
            </div>
          </div>
          <div className="field">
            <span className="label">对比</span>
            <div className="btn-row">
              <button
                type="button"
                className={`chip ${race ? 'active' : ''}`}
                onClick={() => {
                  setRace((value) => !value)
                  reset(start, kind)
                }}
              >
                {race ? '双球对比：开' : '无动量 vs 有动量'}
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
          <p className="hint">
            动量先调到 0，再把学习率拉到 0.90。椭圆碗上的球会左右横跳，最后冲出去。加上动量，同样步长往往能稳住。
          </p>
          {race && momentum === 0 ? <p className="hint">动量滑块是 0，对比里的有动量小球先按 0.60 来跑。</p> : null}
        </>
      }
    />
  )
}
