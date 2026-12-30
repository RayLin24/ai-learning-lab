import type { ReactNode } from 'react'
import type { ScrollyStep, StoryPanel } from '../../types.ts'
import { GdAnalogyArt, GdScrollyVisual, GdStoryPanel } from './GdVisuals.tsx'

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label={label}>
      <rect width="320" height="200" fill="#f4efe4" />
      {children}
    </svg>
  )
}

function NestScene({ mood }: { mood: string }) {
  const highlight = mood === 'llm' || mood === 'ask' || mood === 'chat' ? 'llm' : mood === 'dl' ? 'dl' : mood === 'ml' ? 'ml' : 'ai'
  return (
    <Frame label="人工智能套娃关系">
      <circle cx="160" cy="108" r="78" fill={highlight === 'ai' ? '#d7efe9' : '#e7f4f2'} stroke="#0f766e" strokeWidth="3" />
      <circle cx="160" cy="116" r="56" fill={highlight === 'ml' ? '#dbe7ff' : '#eef3ff'} stroke="#1d4ed8" strokeWidth="3" />
      <circle cx="160" cy="124" r="36" fill={highlight === 'dl' ? '#fde7c7' : '#fff4e5'} stroke="#b45309" strokeWidth="3" />
      <circle cx="160" cy="132" r="18" fill={highlight === 'llm' ? '#f9d0d8' : '#fdecef'} stroke="#be123c" strokeWidth="3" />
      <text x="160" y="42" textAnchor="middle" fontSize="13" fill="#0f766e">
        AI
      </text>
      <text x="160" y="72" textAnchor="middle" fontSize="12" fill="#1d4ed8">
        机器学习
      </text>
      <text x="160" y="104" textAnchor="middle" fontSize="12" fill="#b45309">
        深度学习
      </text>
      <text x="160" y="136" textAnchor="middle" fontSize="11" fill="#be123c">
        大模型
      </text>
    </Frame>
  )
}

function FruitScene({ mood }: { mood: string }) {
  return (
    <Frame label="看图识水果">
      <circle cx="78" cy="108" r="28" fill="#e35d5d" />
      <rect x="74" y="72" width="8" height="14" rx="3" fill="#3f6212" />
      <ellipse cx="168" cy="118" rx="42" ry="16" fill="#f2d48a" transform="rotate(-18 168 118)" />
      <circle cx="248" cy="112" r="24" fill="#f0d24a" />
      {mood === 'feature' || mood === 'choice' || mood === 'ask' ? (
        <text x="18" y="28" fontSize="13" fill="#6f675f">
          颜色 / 形状 = 特征
        </text>
      ) : null}
      {mood === 'label' ? (
        <text x="18" y="28" fontSize="13" fill="#6f675f">
          名字 = 标签
        </text>
      ) : null}
      {mood === 'basket' || mood === 'data' ? (
        <text x="18" y="28" fontSize="13" fill="#6f675f">
          一张卡片 = 一条数据
        </text>
      ) : null}
    </Frame>
  )
}

function OverfitScene({ mood }: { mood: string }) {
  const complex = mood === 'over' || mood === 'exam' || mood === 'memorize'
  const simple = mood === 'under' || mood === 'rule'
  return (
    <Frame label="训练误差与新题误差">
      <path d="M28 160 H292" stroke="#d3cbbd" />
      <path d="M28 160 V36" stroke="#d3cbbd" />
      <path d="M36 70 C90 78, 140 120, 200 128 S270 118, 292 96" fill="none" stroke="#0f766e" strokeWidth="3" />
      <path
        d={complex ? 'M36 132 C80 40, 120 170, 170 50 S240 160, 292 70' : simple ? 'M36 120 L292 88' : 'M36 128 C110 70, 190 150, 292 84'}
        fill="none"
        stroke="#b45309"
        strokeWidth="3"
      />
      <text x="36" y="28" fontSize="13" fill="#6f675f">
        {complex ? '死记硬背：练习很好，新题变差' : simple ? '太简单：两边都抓不住' : '抓住规律，新题也能做'}
      </text>
    </Frame>
  )
}

function KnnScene({ mood }: { mood: string }) {
  return (
    <Frame label="邻居投票">
      <rect x="24" y="40" width="272" height="140" rx="16" fill="#fffdf8" stroke="#e4ddd0" />
      {[
        [70, 90, '#0f766e'],
        [96, 128, '#0f766e'],
        [210, 86, '#be123c'],
        [238, 124, '#be123c'],
        [188, 142, '#be123c'],
      ].map(([x, y, color]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <rect x="-8" y="-6" width="16" height="14" fill={String(color)} />
          <path d="M0 -6 L0 -22 L12 -16 Z" fill={String(color)} />
        </g>
      ))}
      <circle cx="150" cy="112" r="8" fill="#1c1917" />
      {mood === 'ask' || mood === 'vote' || mood === 'distance' ? (
        <>
          <path d="M150 112 L96 128" stroke="#1c1917" strokeDasharray="4 3" />
          <path d="M150 112 L188 142" stroke="#1c1917" strokeDasharray="4 3" />
          <path d="M150 112 L210 86" stroke="#1c1917" strokeDasharray="4 3" />
        </>
      ) : null}
    </Frame>
  )
}

function KmeansScene({ mood }: { mood: string }) {
  return (
    <Frame label="操场小旗">
      <ellipse cx="160" cy="118" rx="120" ry="62" fill="#e7f4f2" stroke="#b7ddd8" />
      {[
        [90, 100, '#0f766e'],
        [160, 86, '#be123c'],
        [226, 112, '#4338ca'],
      ].map(([x, y, color]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <path d="M0 18 L0 -16 L14 -10 Z" fill={String(color)} />
        </g>
      ))}
      {[
        [78, 128],
        [108, 142],
        [150, 130],
        [176, 148],
        [214, 136],
        [240, 124],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#1c1917" />
      ))}
      {mood === 'rings' ? (
        <text x="24" y="28" fontSize="13" fill="#6f675f">
          圆环队伍常常被按角度切开
        </text>
      ) : (
        <text x="24" y="28" fontSize="13" fill="#6f675f">
          跑向最近的旗，再把旗移到中心
        </text>
      )}
    </Frame>
  )
}

function sceneFor(slug: string, mood: string) {
  if (slug === 'ai-family') return <NestScene mood={mood} />
  if (slug === 'features-labels') return <FruitScene mood={mood} />
  if (slug === 'rules-overfit') return <OverfitScene mood={mood} />
  if (slug === 'knn') return <KnnScene mood={mood} />
  if (slug === 'kmeans') return <KmeansScene mood={mood} />
  return null
}

export function LessonStoryPanel({ slug, panel }: { slug: string; panel: StoryPanel }) {
  if (slug === 'gradient-descent') return <GdStoryPanel panel={panel} />
  return sceneFor(slug, panel.id)
}

export function LessonAnalogyArt({ slug }: { slug: string }) {
  if (slug === 'gradient-descent') return <GdAnalogyArt />
  return sceneFor(slug, 'analogy')
}

export function LessonScrollyVisual({ slug, step }: { slug: string; step: ScrollyStep }) {
  if (slug === 'gradient-descent') return <GdScrollyVisual step={step} />
  return sceneFor(slug, step.id)
}
