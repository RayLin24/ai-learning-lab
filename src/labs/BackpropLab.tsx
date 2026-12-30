import { useMemo, useState } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { fmt } from '../lib/math.ts'

type Stage = 0 | 1 | 2 | 3 | 4 | 5 | 6

const STAGES = [
  '准备：尚未开始',
  '前向：计算 z = w1·x1 + w2·x2 + b',
  '前向：计算 a = σ(z)',
  '前向：计算损失 L = ½(a − y)²',
  '反向：∂L/∂a 与 ∂L/∂z',
  '反向：把梯度分给权重和偏置',
  '反向：把梯度分给输入',
]

function sigmoid(z: number) {
  return 1 / (1 + Math.exp(-z))
}

export function BackpropLab() {
  const [x1, setX1] = useState(0.8)
  const [x2, setX2] = useState(-0.4)
  const [w1, setW1] = useState(0.5)
  const [w2, setW2] = useState(-0.3)
  const [b, setB] = useState(0.1)
  const [y, setY] = useState(1)
  const [stage, setStage] = useState<Stage>(0)
  const [playing, setPlaying] = useState(false)

  const values = useMemo(() => {
    const z = w1 * x1 + w2 * x2 + b
    const a = sigmoid(z)
    const loss = 0.5 * (a - y) ** 2
    const dL_da = a - y
    const da_dz = a * (1 - a)
    const dL_dz = dL_da * da_dz
    return {
      z,
      a,
      loss,
      dL_da,
      da_dz,
      dL_dz,
      dL_dw1: dL_dz * x1,
      dL_dw2: dL_dz * x2,
      dL_db: dL_dz,
      dL_dx1: dL_dz * w1,
      dL_dx2: dL_dz * w2,
    }
  }, [b, w1, w2, x1, x2, y])

  const step = (dir: 1 | -1) => {
    setPlaying(false)
    setStage((current) => Math.max(0, Math.min(6, current + dir)) as Stage)
  }

  const reset = () => {
    setPlaying(false)
    setStage(0)
  }

  usePlayLoop(playing, () => {
    setStage((current) => {
      if (current >= 6) {
        setPlaying(false)
        return current
      }
      return (current + 1) as Stage
    })
  }, 700)

  const showForwardZ = stage >= 1
  const showA = stage >= 2
  const showL = stage >= 3
  const showDz = stage >= 4
  const showW = stage >= 5
  const showX = stage >= 6

  return (
    <LabChrome
      toolbar={
        <PlayButtons
          playing={playing}
          onPlay={() => {
            if (stage >= 6) setStage(0)
            setPlaying((value) => !value)
          }}
          onStep={() => step(1)}
          onBack={() => step(-1)}
          onReset={reset}
        />
      }
      stage={
        <>
          <p className="ok">{STAGES[stage]}</p>
          <div className="graph">
            <div className={`node ${stage === 1 ? 'hot' : ''}`}>
              <strong>输入与参数</strong>
              <div className="tiny">
                x1={fmt(x1, 2)} x2={fmt(x2, 2)} w1={fmt(w1, 2)} w2={fmt(w2, 2)} b={fmt(b, 2)} y={fmt(y, 2)}
              </div>
              {showW ? <div className="tiny">∂L/∂w1={fmt(values.dL_dw1, 4)} ∂L/∂w2={fmt(values.dL_dw2, 4)} ∂L/∂b={fmt(values.dL_db, 4)}</div> : null}
              {showX ? <div className="tiny">∂L/∂x1={fmt(values.dL_dx1, 4)} ∂L/∂x2={fmt(values.dL_dx2, 4)}</div> : null}
            </div>
            <div className={`node ${stage === 1 || stage === 4 ? 'hot' : ''}`}>
              <strong>线性组合 z</strong>
              <div className="tiny">{showForwardZ ? `z = ${fmt(values.z, 4)}` : '等待前向计算'}</div>
              {showDz ? <div className="tiny">局部 da/dz={fmt(values.da_dz, 4)} · 全局 ∂L/∂z={fmt(values.dL_dz, 4)}</div> : null}
            </div>
            <div className={`node ${stage === 2 || stage === 4 ? 'hot' : ''}`}>
              <strong>激活 a = σ(z)</strong>
              <div className="tiny">{showA ? `a = ${fmt(values.a, 4)}` : '等待前向计算'}</div>
              {showDz ? <div className="tiny">∂L/∂a={fmt(values.dL_da, 4)}</div> : null}
            </div>
            <div className={`node ${stage === 3 || stage === 4 ? 'hot' : ''}`}>
              <strong>损失 L</strong>
              <div className="tiny">{showL ? `L = ${fmt(values.loss, 4)}` : '等待前向计算'}</div>
            </div>
          </div>
          <div className="metrics">
            <Metric label="当前阶段" value={`${stage} / 6`} />
            <Metric label="损失" value={showL ? fmt(values.loss, 4) : '—'} />
            <Metric label="输出 a" value={showA ? fmt(values.a, 4) : '—'} />
            <Metric label="∂L/∂z" value={showDz ? fmt(values.dL_dz, 4) : '—'} />
          </div>
        </>
      }
      side={
        <>
          <SliderField label="输入 x1" value={x1} min={-1.5} max={1.5} step={0.05} display={fmt(x1, 2)} onChange={setX1} />
          <SliderField label="输入 x2" value={x2} min={-1.5} max={1.5} step={0.05} display={fmt(x2, 2)} onChange={setX2} />
          <SliderField label="权重 w1" value={w1} min={-1.5} max={1.5} step={0.05} display={fmt(w1, 2)} onChange={setW1} />
          <SliderField label="权重 w2" value={w2} min={-1.5} max={1.5} step={0.05} display={fmt(w2, 2)} onChange={setW2} />
          <SliderField label="偏置 b" value={b} min={-1} max={1} step={0.05} display={fmt(b, 2)} onChange={setB} />
          <SliderField label="目标 y" value={y} min={0} max={1} step={0.05} display={fmt(y, 2)} onChange={setY} />
          <p className="hint">先走完前向三步，再逐步回传。改参数后建议重置，避免新旧数值混在一起看。</p>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              setStage(0)
            }}
          >
            参数已改，重新逐步计算
          </button>
        </>
      }
    />
  )
}
