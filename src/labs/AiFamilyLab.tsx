import { useEffect, useMemo, useState } from 'react'
import { LabChrome, Metric, PlayButtons } from '../components/LabChrome.tsx'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { asString, publishLabStatus, subscribeLabCommand } from '../lib/labBridge.ts'

type Circle = 'ai' | 'ml' | 'dl' | 'llm'

type Card = {
  id: string
  name: string
  hint: string
  answer: Circle
}

const CARDS: Card[] = [
  { id: 'rules', name: '规则专家系统', hint: '人事先写好如果…就…', answer: 'ai' },
  { id: 'spam', name: '垃圾邮件过滤', hint: '看许多邮件自己总结垃圾词', answer: 'ml' },
  { id: 'face', name: '人脸识别网络', hint: '多层网络提取边缘和五官', answer: 'dl' },
  { id: 'chat', name: '聊天助手', hint: '海量文本训练出的对话模型', answer: 'llm' },
]

const CIRCLES: { id: Circle; label: string }[] = [
  { id: 'ai', label: '只放进人工智能外圈' },
  { id: 'ml', label: '机器学习，但不是深度学习' },
  { id: 'dl', label: '深度学习，但不是大模型' },
  { id: 'llm', label: '大模型' },
]

const SLUG = 'ai-family'

export function AiFamilyLab() {
  const [index, setIndex] = useState(0)
  const [placed, setPlaced] = useState<Record<string, Circle>>({})
  const [playing, setPlaying] = useState(false)
  const card = CARDS[index] ?? CARDS[0]
  const chosen = placed[card.id]
  const correctCount = CARDS.filter((item) => placed[item.id] === item.answer).length

  usePlayLoop(playing, () => {
    setIndex((value) => (value + 1) % CARDS.length)
  }, 1400)

  useEffect(() => {
    return subscribeLabCommand(SLUG, (command) => {
      if (command.type === 'prepare-challenge') {
        const cardId = asString(command.prepare.cardId, 'chat')
        const nextIndex = Math.max(0, CARDS.findIndex((item) => item.id === cardId))
        setPlaying(false)
        setIndex(nextIndex)
        setPlaced((prev) => {
          const next = { ...prev }
          delete next[cardId]
          return next
        })
      }
      if (command.type === 'play') setPlaying(true)
      if (command.type === 'reset') {
        setPlaying(false)
        setIndex(0)
        setPlaced({})
      }
    })
  }, [])

  useEffect(() => {
    const chat = placed.chat
    publishLabStatus({
      slug: SLUG,
      outcome: chat ?? 'idle',
      status: chat ? `聊天助手被放进了 ${chat}` : '尚未给聊天助手选圈',
      terminal: Boolean(chat),
    })
  }, [placed.chat])

  const feedback = useMemo(() => {
    if (!chosen) return '先选一张卡片，再点它所属的最内层圈子。'
    return chosen === card.answer ? '放对了。记住：内圈同时也属于外面所有圈。' : '还不对。想想它是否从数据里学、是否用多层网络、是否主要处理语言。'
  }, [card.answer, chosen])

  return (
    <LabChrome
      toolbar={
        <PlayButtons
          playing={playing}
          onPlay={() => setPlaying((value) => !value)}
          onStep={() => {
            setPlaying(false)
            setIndex((value) => (value + 1) % CARDS.length)
          }}
          onReset={() => {
            setPlaying(false)
            setIndex(0)
            setPlaced({})
          }}
        />
      }
      stage={
        <div className="family-lab">
          <svg className="family-nest" viewBox="0 0 320 220" role="img" aria-label="套娃圈层">
            <circle cx="160" cy="118" r="92" fill="#e7f4f2" stroke="#0f766e" strokeWidth="3" />
            <circle cx="160" cy="128" r="68" fill="#eef3ff" stroke="#1d4ed8" strokeWidth="3" />
            <circle cx="160" cy="138" r="44" fill="#fff4e5" stroke="#b45309" strokeWidth="3" />
            <circle cx="160" cy="148" r="22" fill="#fdecef" stroke="#be123c" strokeWidth="3" />
            <text x="160" y="38" textAnchor="middle" fontSize="13" fill="#0f766e">
              人工智能
            </text>
            <text x="160" y="72" textAnchor="middle" fontSize="12" fill="#1d4ed8">
              机器学习
            </text>
            <text x="160" y="106" textAnchor="middle" fontSize="12" fill="#b45309">
              深度学习
            </text>
            <text x="160" y="152" textAnchor="middle" fontSize="11" fill="#be123c">
              大模型
            </text>
          </svg>
          <div className="family-cards">
            {CARDS.map((item, itemIndex) => (
              <button
                key={item.id}
                type="button"
                className={`family-card ${itemIndex === index ? 'active' : ''} ${placed[item.id] === item.answer ? 'ok' : placed[item.id] ? 'bad' : ''}`}
                onClick={() => {
                  setPlaying(false)
                  setIndex(itemIndex)
                }}
              >
                <strong>{item.name}</strong>
                <span>{item.hint}</span>
              </button>
            ))}
          </div>
          <div className="metrics">
            <Metric label="当前卡片" value={card.name} />
            <Metric label="已放对" value={`${correctCount} / ${CARDS.length}`} />
            <Metric label="当前选择" value={chosen ? CIRCLES.find((item) => item.id === chosen)?.label ?? chosen : '未选择'} />
            <Metric label="判定" value={chosen ? (chosen === card.answer ? '正确' : '再想想') : '—'} />
          </div>
          <p className={chosen && chosen !== card.answer ? 'warn' : 'ok'}>{feedback}</p>
        </div>
      }
      side={
        <>
          <div className="field">
            <span className="label">把当前卡片放进最贴切的一层</span>
            <div className="btn-row family-choice">
              {CIRCLES.map((circle) => (
                <button
                  key={circle.id}
                  type="button"
                  className={`chip ${chosen === circle.id ? 'active' : ''}`}
                  onClick={() => {
                    setPlaying(false)
                    setPlaced((prev) => ({ ...prev, [card.id]: circle.id }))
                  }}
                >
                  {circle.label}
                </button>
              ))}
            </div>
          </div>
          <p className="hint">这里只做教学归类，不会调用真实模型。内圈案例同时也属于外面的圈，但题目问的是最贴切的那一层。</p>
        </>
      }
    />
  )
}
