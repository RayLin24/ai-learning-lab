import type { ReactNode } from 'react'

export function LabChrome({
  toolbar,
  stage,
  side,
}: {
  toolbar: ReactNode
  stage: ReactNode
  side: ReactNode
}) {
  return (
    <div className="lab">
      <div className="lab-stage">
        <div className="toolbar">{toolbar}</div>
        {stage}
      </div>
      <aside className="lab-side">{side}</aside>
    </div>
  )
}

export function PlayButtons({
  playing,
  onPlay,
  onStep,
  onBack,
  onReset,
}: {
  playing: boolean
  onPlay: () => void
  onStep: () => void
  onBack?: () => void
  onReset: () => void
}) {
  return (
    <>
      <button type="button" className="solid-btn" onClick={onPlay}>
        {playing ? '暂停' : '播放'}
      </button>
      {onBack ? (
        <button type="button" className="ghost-btn" onClick={onBack}>
          上一步
        </button>
      ) : null}
      <button type="button" className="ghost-btn" onClick={onStep}>
        下一步
      </button>
      <button type="button" className="ghost-btn" onClick={onReset}>
        重置
      </button>
    </>
  )
}

export function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

export function SliderField({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  display?: string
  onChange: (value: number) => void
}) {
  return (
    <div className="field">
      <label>
        <span>{label}</span>
        <span>{display ?? String(value)}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}
