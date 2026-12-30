import { useMemo, useRef, useState } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'

type Strategy = 'sliding' | 'summary' | 'pin'
type Role = 'system' | 'user' | 'assistant' | 'tool' | 'fact'

interface Msg {
  id: number
  role: Role
  text: string
  tokens: number
  pin?: boolean
}

const BUDGET = 180

const SEED: Msg[] = [
  { id: 1, role: 'system', text: '你是严谨的助教，回答必须依据已知事实。', tokens: 22, pin: true },
  { id: 2, role: 'fact', text: '关键事实：学员名叫阿宁，目标是学会 RAG。', tokens: 20, pin: true },
  { id: 3, role: 'user', text: '什么是上下文窗口？', tokens: 12 },
  { id: 4, role: 'assistant', text: '它是模型一次能看见的 token 上限。', tokens: 18 },
]

function classify(messages: Msg[], strategy: Strategy, budget: number) {
  const usedAll = messages.reduce((sum, msg) => sum + msg.tokens, 0)
  if (strategy === 'sliding') {
    const kept: Msg[] = []
    let used = 0
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (used + messages[i].tokens > budget) break
      kept.push(messages[i])
      used += messages[i].tokens
    }
    const keepIds = new Set(kept.map((msg) => msg.id))
    return {
      used,
      items: messages.map((msg) => ({ msg, state: keepIds.has(msg.id) ? 'keep' : 'evict' as const })),
    }
  }
  if (strategy === 'pin') {
    const pinned = messages.filter((msg) => msg.pin)
    const rest = messages.filter((msg) => !msg.pin)
    let used = pinned.reduce((sum, msg) => sum + msg.tokens, 0)
    const keptRest: Msg[] = []
    for (let i = rest.length - 1; i >= 0; i -= 1) {
      if (used + rest[i].tokens > budget) break
      keptRest.push(rest[i])
      used += rest[i].tokens
    }
    const keepIds = new Set([...pinned, ...keptRest].map((msg) => msg.id))
    return {
      used,
      items: messages.map((msg) => ({ msg, state: keepIds.has(msg.id) ? 'keep' : 'evict' as const })),
    }
  }
  // summary: keep pins + recent, compress the middle into one summary message if needed
  const pinned = messages.filter((msg) => msg.pin)
  const rest = messages.filter((msg) => !msg.pin)
  const recent: Msg[] = []
  let used = pinned.reduce((sum, msg) => sum + msg.tokens, 0)
  for (let i = rest.length - 1; i >= 0; i -= 1) {
    if (used + rest[i].tokens + 16 > budget && recent.length >= 1) break
    if (used + rest[i].tokens > budget) break
    recent.push(rest[i])
    used += rest[i].tokens
  }
  const recentIds = new Set(recent.map((msg) => msg.id))
  const compressed = rest.filter((msg) => !recentIds.has(msg.id))
  if (compressed.length && used + 16 <= budget) used += 16
  return {
    used,
    items: messages.map((msg) => {
      if (msg.pin || recentIds.has(msg.id)) return { msg, state: 'keep' as const }
      return { msg, state: 'compress' as const }
    }),
    summary: compressed.length ? `摘要：此前讨论了 ${compressed.length} 条较早消息，保留主题与未决问题。` : '',
    overflow: usedAll > budget,
  }
}

export function ContextWindowLab() {
  const [messages, setMessages] = useState<Msg[]>(SEED)
  const [strategy, setStrategy] = useState<Strategy>('sliding')
  const [budget, setBudget] = useState(BUDGET)
  const [nextId, setNextId] = useState(5)
  const [playing, setPlaying] = useState(false)
  const turnRef = useRef(0)
  const view = useMemo(() => classify(messages, strategy, budget), [budget, messages, strategy])
  const ratio = Math.min(1, view.used / budget)

  const append = (role: Role, text: string, tokens: number) => {
    setMessages((prev) => [...prev, { id: nextId, role, text, tokens }])
    setNextId((value) => value + 1)
  }

  const stepTurn = () => {
    const cycle = turnRef.current % 3
    turnRef.current += 1
    if (cycle === 0) append('user', '那如果对话继续变长呢？', 16)
    else if (cycle === 1) append('assistant', '需要决定保留、压缩还是丢弃旧内容。', 20)
    else append('tool', '工具输出：检索到三段很长的文档片段……', 36)
  }

  usePlayLoop(playing, stepTurn, 800)

  return (
    <LabChrome
      toolbar={
        <>
          <PlayButtons
            playing={playing}
            onPlay={() => setPlaying((value) => !value)}
            onStep={() => {
              setPlaying(false)
              stepTurn()
            }}
            onReset={() => {
              setPlaying(false)
              setMessages(SEED)
              setNextId(5)
              setBudget(BUDGET)
              setStrategy('sliding')
              turnRef.current = 0
            }}
          />
          <button type="button" className="ghost-btn" onClick={() => append('user', '那如果对话继续变长呢？', 16)}>
            追加用户消息
          </button>
          <button type="button" className="ghost-btn" onClick={() => append('assistant', '需要决定保留、压缩还是丢弃旧内容。', 20)}>
            追加助手回复
          </button>
          <button type="button" className="ghost-btn" onClick={() => append('tool', '工具输出：检索到三段很长的文档片段……', 36)}>
            追加工具输出
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              setMessages(SEED)
              setNextId(5)
            }}
          >
            重置
          </button>
        </>
      }
      stage={
        <>
          <div className="hint">Token 预算 {view.used} / {budget}</div>
          <div className="bar-track" style={{ height: 14, margin: '8px 0 14px' }}>
            <div className="bar-fill" style={{ width: `${ratio * 100}%`, background: ratio > 0.9 ? '#be123c' : '#0f766e' }} />
          </div>
          <div className="graph">
            {view.items.map(({ msg, state }) => (
              <div className={`msg ${state}`} key={msg.id}>
                <strong>
                  {msg.role} · {msg.tokens} tokens · {state === 'keep' ? '保留' : state === 'compress' ? '压缩' : '淘汰'}
                </strong>
                <div>{msg.text}</div>
              </div>
            ))}
            {'summary' in view && view.summary ? <div className="msg compress">{view.summary}</div> : null}
          </div>
          <div className="metrics">
            <Metric label="策略" value={strategy === 'sliding' ? '滑动窗口' : strategy === 'summary' ? '滚动摘要' : '钉住关键事实'} />
            <Metric label="已用 token" value={String(view.used)} />
            <Metric label="消息数" value={String(messages.length)} />
            <Metric label="剩余预算" value={String(Math.max(0, budget - view.used))} />
          </div>
        </>
      }
      side={
        <>
          <div className="field">
            <span className="label">记忆策略</span>
            <div className="btn-row">
              <button type="button" className={`chip ${strategy === 'sliding' ? 'active' : ''}`} onClick={() => setStrategy('sliding')}>
                滑动窗口
              </button>
              <button type="button" className={`chip ${strategy === 'summary' ? 'active' : ''}`} onClick={() => setStrategy('summary')}>
                滚动摘要
              </button>
              <button type="button" className={`chip ${strategy === 'pin' ? 'active' : ''}`} onClick={() => setStrategy('pin')}>
                钉住系统与事实
              </button>
            </div>
          </div>
          <SliderField label="窗口上限" value={budget} min={80} max={260} step={4} onChange={setBudget} />
          <p className="hint">不断追加工具输出，观察滑动窗口如何丢掉系统提示；再切换到钉住策略，看关键事实是否还在。</p>
        </>
      }
    />
  )
}
