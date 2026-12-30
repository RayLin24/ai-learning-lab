import { useEffect, useMemo, useRef, useState } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { useCanvasSize } from '../hooks/useCanvas.ts'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { paintLabFrame } from '../lib/labCanvas.ts'
import { asNumber, publishLabStatus, subscribeLabCommand } from '../lib/labBridge.ts'
import { fmt, mulberry32 } from '../lib/math.ts'

type Point = { x: number; y: number }

const SLUG = 'rules-overfit'

function makeTrain(): Point[] {
  const rand = mulberry32(7)
  return Array.from({ length: 9 }, (_, index) => {
    const x = -1 + (2 * index) / 8
    const noise = (rand() - 0.5) * 0.24
    return { x, y: Math.sin(3 * x) + noise }
  })
}

function makeTest(): Point[] {
  return Array.from({ length: 8 }, (_, index) => {
    const x = -0.9 + (1.8 * index) / 7
    return { x, y: Math.sin(3 * x) }
  })
}

function solve(matrix: number[][], vector: number[]): number[] {
  const n = vector.length
  const a = matrix.map((row, i) => [...row, vector[i]])
  for (let col = 0; col < n; col += 1) {
    let pivot = col
    for (let row = col + 1; row < n; row += 1) {
      if (Math.abs(a[row][col]) > Math.abs(a[pivot][col])) pivot = row
    }
    const swap = a[col]
    a[col] = a[pivot]
    a[pivot] = swap
    const diag = a[col][col] || 1e-12
    for (let row = col + 1; row < n; row += 1) {
      const factor = a[row][col] / diag
      for (let k = col; k <= n; k += 1) a[row][k] -= factor * a[col][k]
    }
  }
  const coef = Array(n).fill(0)
  for (let row = n - 1; row >= 0; row -= 1) {
    let sum = a[row][n]
    for (let col = row + 1; col < n; col += 1) sum -= a[row][col] * coef[col]
    coef[row] = sum / (a[row][row] || 1e-12)
  }
  return coef
}

function polyfit(points: Point[], degree: number): number[] {
  const n = degree + 1
  const ata = Array.from({ length: n }, () => Array(n).fill(0))
  const aty = Array(n).fill(0)
  points.forEach((point) => {
    const powers = [1]
    for (let p = 1; p < n; p += 1) powers[p] = powers[p - 1] * point.x
    for (let r = 0; r < n; r += 1) {
      aty[r] += powers[r] * point.y
      for (let c = 0; c < n; c += 1) ata[r][c] += powers[r] * powers[c]
    }
  })
  return solve(ata, aty)
}

function polyval(coef: number[], x: number): number {
  return coef.reduce((sum, value, index) => sum + value * x ** index, 0)
}

function mse(points: Point[], coef: number[]): number {
  return points.reduce((sum, point) => sum + (point.y - polyval(coef, point.x)) ** 2, 0) / points.length
}

function outcomeFromDegree(degree: number, trainErr: number, testErr: number): string {
  if (degree <= 2) return 'underfit'
  if (degree >= 8 && testErr > trainErr) return 'overfit'
  return 'sweet'
}

const TRAIN = makeTrain()
const TEST = makeTest()

export function OverfitLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { wrapRef, size } = useCanvasSize(canvasRef)
  const [degree, setDegree] = useState(3)
  const [playing, setPlaying] = useState(false)
  const [challengeTick, setChallengeTick] = useState(0)
  const coef = useMemo(() => polyfit(TRAIN, degree), [degree])
  const trainErr = mse(TRAIN, coef)
  const testErr = mse(TEST, coef)
  const outcome = outcomeFromDegree(degree, trainErr, testErr)

  usePlayLoop(playing, () => {
    setDegree((value) => (value >= 9 ? 1 : value + 1))
  }, 700)

  useEffect(() => {
    return subscribeLabCommand(SLUG, (command) => {
      if (command.type === 'prepare-challenge') {
        setPlaying(false)
        setDegree(asNumber(command.prepare.degree, 9))
        setChallengeTick((value) => value + 1)
      }
      if (command.type === 'play') setPlaying(true)
      if (command.type === 'reset') {
        setPlaying(false)
        setDegree(3)
        setChallengeTick(0)
      }
    })
  }, [])

  useEffect(() => {
    publishLabStatus({
      slug: SLUG,
      outcome,
      status: `复杂度 ${degree}，训练误差 ${fmt(trainErr, 3)}，新题误差 ${fmt(testErr, 3)}`,
      terminal: challengeTick > 0 && (degree >= 8 || degree <= 2),
    })
  }, [challengeTick, degree, outcome, testErr, trainErr])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    paintLabFrame(
      canvas,
      size,
      () => [255, 253, 248, 255],
      (ctx, width, height) => {
        const toX = (x: number) => ((x + 1.2) / 2.4) * width
        const toY = (y: number) => ((1.6 - y) / 3.2) * height

        ctx.strokeStyle = '#e4ddd0'
        ctx.beginPath()
        ctx.moveTo(toX(-1.2), toY(0))
        ctx.lineTo(toX(1.2), toY(0))
        ctx.stroke()

        ctx.strokeStyle = '#0f766e'
        ctx.lineWidth = 2.4
        ctx.beginPath()
        for (let i = 0; i <= 80; i += 1) {
          const x = -1.15 + (2.3 * i) / 80
          const y = polyval(coef, x)
          if (i === 0) ctx.moveTo(toX(x), toY(y))
          else ctx.lineTo(toX(x), toY(y))
        }
        ctx.stroke()

        TRAIN.forEach((point) => {
          ctx.fillStyle = '#1c1917'
          ctx.beginPath()
          ctx.arc(toX(point.x), toY(point.y), 4.5, 0, Math.PI * 2)
          ctx.fill()
        })
        TEST.forEach((point) => {
          ctx.strokeStyle = '#be123c'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(toX(point.x), toY(point.y), 5, 0, Math.PI * 2)
          ctx.stroke()
        })
      },
    )
  }, [coef, size])

  return (
    <LabChrome
      toolbar={
        <PlayButtons
          playing={playing}
          onPlay={() => setPlaying((value) => !value)}
          onStep={() => {
            setPlaying(false)
            setDegree((value) => (value >= 9 ? 1 : value + 1))
          }}
          onReset={() => {
            setPlaying(false)
            setDegree(3)
            setChallengeTick(0)
          }}
        />
      }
      stage={
        <>
          <div className="canvas-wrap" ref={wrapRef}>
            <canvas ref={canvasRef} aria-label="训练点、新题点与拟合曲线" />
          </div>
          <div className="metrics">
            <Metric label="复杂度（多项式次数）" value={String(degree)} />
            <Metric label="训练误差" value={fmt(trainErr, 3)} />
            <Metric label="新题误差" value={fmt(testErr, 3)} />
            <Metric label="状态" value={outcome === 'overfit' ? '过拟合' : outcome === 'underfit' ? '欠拟合' : '较合适'} />
          </div>
          <p className="hint">黑点是练习题。红圈是没见过的新题。曲线扭得越厉害，越像把练习纸上的涂改也背下来了。</p>
        </>
      }
      side={
        <>
          <SliderField label="模型复杂度" value={degree} min={1} max={9} step={1} onChange={setDegree} />
          <p className="hint">这是教学用的曲线拟合。只拿来对比练习误差和新题误差。不是某个真大模型的训练记录。</p>
        </>
      }
    />
  )
}
