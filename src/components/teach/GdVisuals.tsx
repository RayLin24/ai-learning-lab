import type { ScrollyStep, StoryPanel } from '../../types.ts'

function HillScene({
  mood,
}: {
  mood: 'stand' | 'feel' | 'step' | 'ask' | 'loss' | 'grad' | 'lr' | 'momentum'
}) {
  const ballX = mood === 'step' || mood === 'lr' ? 168 : mood === 'momentum' ? 196 : 118
  const ballY = mood === 'step' || mood === 'lr' ? 118 : mood === 'momentum' ? 132 : 92
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label="蒙眼下山示意图">
      <rect width="320" height="200" fill="#f4efe4" />
      <path d="M0 150 C60 70, 120 40, 170 78 C220 116, 260 150, 320 128 L320 200 L0 200 Z" fill="#d7c4a3" />
      <path d="M0 168 C70 120, 130 108, 180 132 C230 156, 270 170, 320 154 L320 200 L0 200 Z" fill="#c4ae88" />
      <ellipse cx="214" cy="158" rx="46" ry="16" fill="#b7d3b0" />
      <path d="M40 150 C90 96, 140 78, 188 108" fill="none" stroke="#8a7352" strokeWidth="2" strokeDasharray="5 5" />
      {mood === 'grad' ? (
        <g>
          <path d="M118 92 L86 70" stroke="#b42318" strokeWidth="3" markerEnd="url(#arrow)" />
          <path d="M118 92 L150 118" stroke="#0f766e" strokeWidth="3" />
        </g>
      ) : null}
      <circle cx={ballX} cy={ballY} r="14" fill="#1c1917" />
      <circle cx={ballX - 4} cy={ballY - 4} r="4" fill="#f6f1e7" />
      {mood === 'stand' || mood === 'feel' || mood === 'ask' ? (
        <rect x={ballX - 16} y={ballY - 8} width="32" height="7" rx="3" fill="#f4efe4" />
      ) : null}
      {mood === 'ask' ? (
        <text x="236" y="42" fontSize="28" fill="#1c1917">
          ?
        </text>
      ) : null}
      {mood === 'loss' ? (
        <text x="18" y="28" fontSize="13" fill="#6f675f">
          越高 = 损失越大
        </text>
      ) : null}
      {mood === 'lr' ? (
        <text x="18" y="28" fontSize="13" fill="#6f675f">
          步子大小 = 学习率
        </text>
      ) : null}
      {mood === 'momentum' ? (
        <path d="M150 120 C170 108, 188 118, 206 132" fill="none" stroke="#0f766e" strokeWidth="3" />
      ) : null}
    </svg>
  )
}

export function GdStoryPanel({ panel }: { panel: StoryPanel }) {
  const mood = panel.id === 'stand' || panel.id === 'feel' || panel.id === 'step' || panel.id === 'ask' ? panel.id : 'stand'
  return <HillScene mood={mood} />
}

export function GdAnalogyArt() {
  return <HillScene mood="feel" />
}

export function GdScrollyVisual({ step }: { step: ScrollyStep }) {
  const mood =
    step.id === 'loss' || step.id === 'grad' || step.id === 'lr' || step.id === 'momentum' ? step.id : 'loss'
  return <HillScene mood={mood} />
}
