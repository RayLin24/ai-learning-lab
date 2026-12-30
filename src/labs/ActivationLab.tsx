import { useEffect, useMemo, useRef, useState } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { useCanvasSize } from '../hooks/useCanvas.ts'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { fmt } from '../lib/math.ts'

type ActName = 'sigmoid' | 'tanh' | 'relu' | 'leaky' | 'gelu'

const ACTS: Record<ActName, { f: (x: number) => number; df: (x: number) => number; color: string; label: string }> = {
  sigmoid: {
    label: 'Sigmoid',
    color: '#0f766e',
    f: (x) => 1 / (1 + Math.exp(-x)),
    df: (x) => {
      const s = 1 / (1 + Math.exp(-x))
      return s * (1 - s)
    },
  },
  tanh: {
    label: 'Tanh',
    color: '#4338ca',
    f: (x) => Math.tanh(x),
    df: (x) => 1 - Math.tanh(x) ** 2,
  },
  relu: {
    label: 'ReLU',
    color: '#b45309',
    f: (x) => Math.max(0, x),
    df: (x) => (x > 0 ? 1 : 0),
  },
  leaky: {
    label: 'Leaky ReLU',
    color: '#be123c',
    f: (x) => (x > 0 ? x : 0.1 * x),
    df: (x) => (x > 0 ? 1 : 0.1),
  },
  gelu: {
    label: 'GELU',
    color: '#0369a1',
    f: (x) => 0.5 * x * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (x + 0.044715 * x ** 3))),
    df: (x) => {
      const c = Math.sqrt(2 / Math.PI)
      const u = c * (x + 0.044715 * x ** 3)
      const t = Math.tanh(u)
      const sech2 = 1 - t * t
      const du = c * (1 + 3 * 0.044715 * x ** 2)
      return 0.5 * (1 + t) + 0.5 * x * sech2 * du
    },
  },
}

export function ActivationLab() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const { wrapRef, size } = useCanvasSize(canvasRef)
  const [x, setX] = useState(0.4)
  const [enabled, setEnabled] = useState<Record<ActName, boolean>>({
    sigmoid: true,
    tanh: true,
    relu: true,
    leaky: false,
    gelu: true,
  })
  const [depth, setDepth] = useState(8)
  const [actForGrad, setActForGrad] = useState<ActName>('sigmoid')
  const [zSat, setZSat] = useState(2.2)
  const [playing, setPlaying] = useState(false)
  const dirRef = useRef(1)

  const grads = useMemo(() => {
    const local = ACTS[actForGrad].df(zSat)
    const series = Array.from({ length: depth }, (_, i) => local ** (i + 1))
    return { local, series, final: local ** depth }
  }, [actForGrad, depth, zSat])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { width, height } = size
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, width, height)
    const xMin = -6
    const xMax = 6
    const yMin = -1.4
    const yMax = 1.6
    const toX = (v: number) => ((v - xMin) / (xMax - xMin)) * width
    const toY = (v: number) => ((yMax - v) / (yMax - yMin)) * height
    ctx.strokeStyle = '#e4ddd0'
    ctx.beginPath()
    ctx.moveTo(toX(0), 0)
    ctx.lineTo(toX(0), height)
    ctx.moveTo(0, toY(0))
    ctx.lineTo(width, toY(0))
    ctx.stroke()

    ;(Object.keys(ACTS) as ActName[]).forEach((name) => {
      if (!enabled[name]) return
      const act = ACTS[name]
      ctx.strokeStyle = act.color
      ctx.lineWidth = 2
      ctx.beginPath()
      for (let px = 0; px <= width; px += 2) {
        const xv = xMin + (px / width) * (xMax - xMin)
        const yv = act.f(xv)
        if (px === 0) ctx.moveTo(px, toY(yv))
        else ctx.lineTo(px, toY(yv))
      }
      ctx.stroke()
      ctx.setLineDash([5, 4])
      ctx.beginPath()
      for (let px = 0; px <= width; px += 2) {
        const xv = xMin + (px / width) * (xMax - xMin)
        const yv = act.df(xv)
        if (px === 0) ctx.moveTo(px, toY(yv))
        else ctx.lineTo(px, toY(yv))
      }
      ctx.stroke()
      ctx.setLineDash([])
    })

    ctx.strokeStyle = '#1c1917'
    ctx.beginPath()
    ctx.moveTo(toX(x), 0)
    ctx.lineTo(toX(x), height)
    ctx.stroke()
  }, [enabled, size, x])

  usePlayLoop(playing, () => {
    setX((current) => {
      let next = current + dirRef.current * 0.12
      if (next >= 6) {
        next = 6
        dirRef.current = -1
      } else if (next <= -6) {
        next = -6
        dirRef.current = 1
      }
      return next
    })
  }, 50)

  return (
    <LabChrome
      toolbar={
        <>
          <PlayButtons
            playing={playing}
            onPlay={() => setPlaying((value) => !value)}
            onStep={() => {
              setPlaying(false)
              setX((value) => Math.min(6, Number((value + 0.25).toFixed(2))))
            }}
            onBack={() => {
              setPlaying(false)
              setX((value) => Math.max(-6, Number((value - 0.25).toFixed(2))))
            }}
            onReset={() => {
              setPlaying(false)
              setX(0.4)
              setDepth(8)
              setZSat(2.2)
              setActForGrad('sigmoid')
            }}
          />
          {(Object.keys(ACTS) as ActName[]).map((name) => (
            <button
              type="button"
              key={name}
              className={`chip ${enabled[name] ? 'active' : ''}`}
              onClick={() => setEnabled((prev) => ({ ...prev, [name]: !prev[name] }))}
            >
              {ACTS[name].label}
            </button>
          ))}
        </>
      }
      stage={
        <>
          <div className="canvas-wrap" ref={wrapRef}>
            <canvas
              ref={canvasRef}
              onPointerDown={(event) => {
                const rect = event.currentTarget.getBoundingClientRect()
                const xv = -6 + ((event.clientX - rect.left) / rect.width) * 12
                setX(Math.max(-6, Math.min(6, xv)))
              }}
              onPointerMove={(event) => {
                if (event.buttons !== 1) return
                const rect = event.currentTarget.getBoundingClientRect()
                const xv = -6 + ((event.clientX - rect.left) / rect.width) * 12
                setX(Math.max(-6, Math.min(6, xv)))
              }}
            />
          </div>
          <p className="hint">实线是 f(x)，虚线是导数 f′(x)。拖动竖线改变当前 x。</p>
          <div className="metrics">
            {(Object.keys(ACTS) as ActName[])
              .filter((name) => enabled[name])
              .map((name) => (
                <Metric key={name} label={`${ACTS[name].label}  f / f′`} value={`${fmt(ACTS[name].f(x), 3)} / ${fmt(ACTS[name].df(x), 3)}`} />
              ))}
          </div>
          <div className="block" style={{ marginTop: 12, padding: 12 }}>
            <strong>多层链式法则：梯度幅度</strong>
            <p className="hint">假设每层激活前的值都停在 z，反向时梯度连乘 f′(z)。</p>
            <div className="bars">
              {grads.series.map((value, index) => (
                <div className="bar-row" key={index}>
                  <span>第 {index + 1} 层</span>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${Math.min(100, Math.abs(value) * 100)}%`, background: ACTS[actForGrad].color }} />
                  </div>
                  <span>{fmt(value, 4)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      }
      side={
        <>
          <SliderField label="当前 x" value={x} min={-6} max={6} step={0.05} display={fmt(x, 2)} onChange={setX} />
          <div className="field">
            <span className="label">梯度模拟所用激活</span>
            <select value={actForGrad} onChange={(event) => setActForGrad(event.target.value as ActName)}>
              {(Object.keys(ACTS) as ActName[]).map((name) => (
                <option key={name} value={name}>
                  {ACTS[name].label}
                </option>
              ))}
            </select>
          </div>
          <SliderField label="网络深度" value={depth} min={1} max={20} step={1} onChange={setDepth} />
          <SliderField label="各层激活前的 z" value={zSat} min={-4} max={4} step={0.1} display={fmt(zSat, 1)} onChange={setZSat} />
          <Metric label="单层局部导数" value={fmt(grads.local, 4)} />
          <Metric label="传到第 1 层的梯度" value={fmt(grads.final, 6)} />
          <p className="hint">把激活换成 Sigmoid、z 拉到 3、深度拉到 16，梯度会几乎消失；换成 ReLU 且 z&gt;0，梯度可以保持。</p>
        </>
      }
    />
  )
}
