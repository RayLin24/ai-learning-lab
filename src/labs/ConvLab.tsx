import { useMemo, useState } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { fmt } from '../lib/math.ts'

type KernelName = 'edge' | 'sharpen' | 'blur' | 'custom'

const INPUT = [
  [1, 2, 0, 1, 3, 2],
  [0, 1, 3, 2, 1, 0],
  [2, 2, 1, 0, 1, 3],
  [1, 0, 2, 3, 2, 1],
  [0, 1, 1, 2, 0, 2],
  [3, 2, 0, 1, 1, 0],
]

const PRESETS: Record<Exclude<KernelName, 'custom'>, number[][]> = {
  edge: [
    [-1, 0, 1],
    [-2, 0, 2],
    [-1, 0, 1],
  ],
  sharpen: [
    [0, -1, 0],
    [-1, 5, -1],
    [0, -1, 0],
  ],
  blur: [
    [1 / 9, 1 / 9, 1 / 9],
    [1 / 9, 1 / 9, 1 / 9],
    [1 / 9, 1 / 9, 1 / 9],
  ],
}

function padMatrix(src: number[][], padding: number) {
  if (!padding) return src.map((row) => [...row])
  const n = src.length + padding * 2
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => {
      const x = i - padding
      const y = j - padding
      if (x < 0 || y < 0 || x >= src.length || y >= src.length) return 0
      return src[x][y]
    }),
  )
}

export function ConvLab() {
  const [kernelName, setKernelName] = useState<KernelName>('edge')
  const [custom, setCustom] = useState<number[][]>(PRESETS.edge.map((row) => [...row]))
  const [padding, setPadding] = useState(0)
  const [stride, setStride] = useState(1)
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)

  const kernel = kernelName === 'custom' ? custom : PRESETS[kernelName]
  const padded = useMemo(() => padMatrix(INPUT, padding), [padding])
  const outSize = Math.floor((padded.length - 3) / stride) + 1
  const total = outSize * outSize
  const row = Math.floor(index / outSize)
  const col = index % outSize
  const originR = row * stride
  const originC = col * stride

  const patch = useMemo(() => {
    return Array.from({ length: 3 }, (_, i) => Array.from({ length: 3 }, (_, j) => padded[originR + i]?.[originC + j] ?? 0))
  }, [originC, originR, padded])

  const products = patch.map((r, i) => r.map((v, j) => v * kernel[i][j]))
  const sum = products.flat().reduce((a, b) => a + b, 0)

  const output = useMemo(() => {
    const grid = Array.from({ length: outSize }, () => Array<number | null>(outSize).fill(null))
    for (let t = 0; t <= index && t < total; t += 1) {
      const r = Math.floor(t / outSize)
      const c = t % outSize
      let acc = 0
      for (let i = 0; i < 3; i += 1) {
        for (let j = 0; j < 3; j += 1) {
          acc += padded[r * stride + i][c * stride + j] * kernel[i][j]
        }
      }
      grid[r][c] = acc
    }
    return grid
  }, [index, kernel, outSize, padded, stride, total])

  const reset = () => {
    setPlaying(false)
    setIndex(0)
  }

  const step = (dir: 1 | -1) => {
    setPlaying(false)
    setIndex((value) => Math.max(0, Math.min(total - 1, value + dir)))
  }

  usePlayLoop(playing, () => {
    setIndex((value) => {
      if (value >= total - 1) {
        setPlaying(false)
        return value
      }
      return value + 1
    })
  }, 380)

  return (
    <LabChrome
      toolbar={
        <PlayButtons
          playing={playing}
          onPlay={() => {
            if (index >= total - 1) setIndex(0)
            setPlaying((value) => !value)
          }}
          onStep={() => step(1)}
          onBack={() => step(-1)}
          onReset={reset}
        />
      }
      stage={
        <>
          <p className="hint">高亮窗口正在滑动。下方展示当前窗口的逐元素乘法与求和。</p>
          <div className="btn-row" style={{ alignItems: 'start' }}>
            <div>
              <div className="hint">输入 {padded.length}×{padded.length}</div>
              <div className="matrix" style={{ gridTemplateColumns: `repeat(${padded.length}, 42px)` }}>
                {padded.flatMap((r, i) =>
                  r.map((v, j) => {
                    const inWin = i >= originR && i < originR + 3 && j >= originC && j < originC + 3
                    return (
                      <div className={`cell ${inWin ? 'window' : ''}`} key={`${i}-${j}`}>
                        {fmt(v, 0)}
                      </div>
                    )
                  }),
                )}
              </div>
            </div>
            <div>
              <div className="hint">输出 {outSize}×{outSize}</div>
              <div className="matrix" style={{ gridTemplateColumns: `repeat(${outSize}, 42px)` }}>
                {output.flatMap((r, i) =>
                  r.map((v, j) => (
                    <div className={`cell ${v !== null ? 'filled' : ''}`} key={`${i}-${j}`}>
                      {v === null ? '' : fmt(v, 1)}
                    </div>
                  )),
                )}
              </div>
            </div>
          </div>
          <div className="metrics">
            <Metric label="窗口位置" value={`(${row}, ${col})`} />
            <Metric label="当前求和" value={fmt(sum, 2)} />
            <Metric label="已填格子" value={`${Math.min(index + 1, total)} / ${total}`} />
            <Metric label="步幅 / 填充" value={`${stride} / ${padding}`} />
          </div>
          <div className="hint">乘积矩阵</div>
          <div className="matrix" style={{ gridTemplateColumns: 'repeat(3, 52px)' }}>
            {products.flatMap((r, i) => r.map((v, j) => <div className="cell" key={`${i}-${j}`}>{fmt(v, 1)}</div>))}
          </div>
        </>
      }
      side={
        <>
          <div className="field">
            <span className="label">卷积核预设</span>
            <div className="btn-row">
              {(['edge', 'sharpen', 'blur', 'custom'] as KernelName[]).map((name) => (
                <button
                  type="button"
                  key={name}
                  className={`chip ${kernelName === name ? 'active' : ''}`}
                  onClick={() => {
                    setKernelName(name)
                    if (name !== 'custom') setCustom(PRESETS[name].map((row) => [...row]))
                    setIndex(0)
                    setPlaying(false)
                  }}
                >
                  {name === 'edge' ? '边缘' : name === 'sharpen' ? '锐化' : name === 'blur' ? '模糊' : '自定义'}
                </button>
              ))}
            </div>
          </div>
          <div className="matrix" style={{ gridTemplateColumns: 'repeat(3, 64px)' }}>
            {custom.flatMap((r, i) =>
              r.map((v, j) => (
                <input
                  key={`${i}-${j}`}
                  className="num-input"
                  type="number"
                  step="0.1"
                  value={v}
                  onChange={(event) => {
                    const next = custom.map((row) => [...row])
                    next[i][j] = Number(event.target.value)
                    setCustom(next)
                    setKernelName('custom')
                    setIndex(0)
                    setPlaying(false)
                  }}
                />
              )),
            )}
          </div>
          <SliderField
            label="Padding"
            value={padding}
            min={0}
            max={1}
            step={1}
            onChange={(value) => {
              setPadding(value)
              setIndex(0)
              setPlaying(false)
            }}
          />
          <SliderField
            label="Stride"
            value={stride}
            min={1}
            max={2}
            step={1}
            onChange={(value) => {
              setStride(value)
              setIndex(0)
              setPlaying(false)
            }}
          />
        </>
      }
    />
  )
}
