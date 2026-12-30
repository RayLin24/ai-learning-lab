import type { ScrollyStep, StoryPanel } from '../../types.ts'

function HillScene({
  mood,
}: {
  mood: 'stand' | 'feel' | 'step' | 'ask' | 'loss' | 'grad' | 'lr' | 'momentum'
}) {
  const personX = mood === 'step' || mood === 'lr' ? 168 : mood === 'momentum' ? 198 : 120
  const personY = mood === 'step' || mood === 'lr' ? 108 : mood === 'momentum' ? 122 : 86
  const blindfold = mood === 'stand' || mood === 'feel' || mood === 'ask' || mood === 'loss'
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label="蒙眼下山示意图">
      <rect width="320" height="200" fill="#f4efe4" />
      <circle cx="268" cy="36" r="16" fill="#f2d48a" />
      <path d="M0 150 C60 70, 120 40, 170 78 C220 116, 260 150, 320 128 L320 200 L0 200 Z" fill="#d7c4a3" />
      <path d="M0 168 C70 120, 130 108, 180 132 C230 156, 270 170, 320 154 L320 200 L0 200 Z" fill="#c4ae88" />
      <ellipse cx="214" cy="158" rx="46" ry="16" fill="#b7d3b0" />
      <path d="M40 150 C90 96, 140 78, 188 108" fill="none" stroke="#8a7352" strokeWidth="2" strokeDasharray="5 5" />
      {mood === 'grad' ? (
        <g>
          <path d="M120 96 L88 72" stroke="#b42318" strokeWidth="3" />
          <path d="M120 96 L154 124" stroke="#0f766e" strokeWidth="3" />
          <text x="70" y="64" fontSize="11" fill="#b42318">
            上坡
          </text>
          <text x="156" y="140" fontSize="11" fill="#0f766e">
            下坡
          </text>
        </g>
      ) : null}
      <g transform={`translate(${personX} ${personY})`}>
        <circle cx="0" cy="-18" r="9" fill="#1c1917" />
        {blindfold ? <rect x="-10" y="-21" width="20" height="5" rx="2" fill="#f6f1e7" /> : null}
        <rect x="-7" y="-8" width="14" height="18" rx="5" fill="#1c1917" />
        <path d="M-7 8 L-12 22" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
        <path d="M7 8 L12 22" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
        <path d="M-7 -2 L-16 8" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
        <path d="M7 -2 L16 6" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" />
      </g>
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
