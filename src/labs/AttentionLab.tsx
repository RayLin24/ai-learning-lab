import { useMemo, useState } from 'react'
import { LabChrome, Metric, PlayButtons } from '../components/LabChrome.tsx'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { fmt, softmax } from '../lib/math.ts'

type Head = 'syntax' | 'coref'

const SENTENCES = [
  {
    id: 'cat',
    label: '小猫与它',
    tokens: ['小猫', '坐', '在', '垫子', '上', '它', '很', '舒服'],
  },
  {
    id: 'bank',
    label: '银行与河岸',
    tokens: ['河岸', '旁边', '的', '银行', '今天', '关门'],
  },
]

const DK = 4

function embed(token: string, index: number, tokens: string[], head: Head): { q: number[]; k: number[]; v: number[] } {
  const role: Record<string, number[]> = {
    小猫: [1.4, 0.2, 0.1, 0.3],
    坐: [0.2, 1.3, 0.2, 0.1],
    在: [0.1, 0.4, 1.2, 0.2],
    垫子: [0.8, 0.2, 0.3, 1.1],
    上: [0.1, 0.3, 1.1, 0.4],
    它: [1.3, 0.1, 0.2, 0.2],
    很: [0.2, 0.2, 0.3, 1.2],
    舒服: [0.7, 0.3, 0.2, 1.0],
    河岸: [0.2, 0.3, 1.4, 0.2],
    旁边: [0.1, 1.1, 0.4, 0.2],
    的: [0.1, 0.8, 0.3, 0.2],
    银行: [0.3, 0.2, 0.4, 1.3],
    今天: [0.2, 0.4, 0.2, 0.9],
    关门: [0.2, 1.2, 0.2, 0.7],
  }
  const v = role[token] ?? [0.4, 0.4, 0.4, 0.4]
  if (head === 'syntax') {
    const prev = index === 0 ? 0.2 : 1.2
    return {
      q: [prev, 0.3, index / tokens.length, 0.2],
      k: [index === 0 ? 0.2 : 1.1, 0.2, (index - 1) / tokens.length, 0.1],
      v,
    }
  }
  const corefQuery = token === '它' || token === '舒服' ? [1.6, 0.1, 0.1, 0.2] : token === '银行' ? [0.2, 0.2, 1.5, 0.8] : v
  const corefKey = token === '小猫' ? [1.7, 0.1, 0.1, 0.2] : token === '河岸' ? [0.2, 0.2, 1.6, 0.3] : token === '关门' ? [0.2, 0.3, 0.2, 1.4] : v
  return { q: corefQuery, k: corefKey, v }
}

function dot(a: number[], b: number[]) {
  return a.reduce((sum, value, i) => sum + value * b[i], 0)
}

export function AttentionLab() {
  const [sentenceId, setSentenceId] = useState(SENTENCES[0].id)
  const [head, setHead] = useState<Head>('coref')
  const [selected, setSelected] = useState(5)
  const [playing, setPlaying] = useState(false)
  const sentence = SENTENCES.find((item) => item.id === sentenceId) ?? SENTENCES[0]

  const model = useMemo(() => {
    const packed = sentence.tokens.map((token, index) => embed(token, index, sentence.tokens, head))
    const scores = packed.map((row) => packed.map((col) => dot(row.q, col.k) / Math.sqrt(DK)))
    const weights = scores.map((row) => softmax(row))
    return { packed, scores, weights }
  }, [head, sentence.tokens])

  const focus = Math.min(selected, sentence.tokens.length - 1)
  const row = model.weights[focus] ?? []

  usePlayLoop(playing, () => {
    setSelected((value) => (value + 1) % sentence.tokens.length)
  }, 700)

  return (
    <LabChrome
      toolbar={
        <>
          <PlayButtons
            playing={playing}
            onPlay={() => setPlaying((value) => !value)}
            onStep={() => {
              setPlaying(false)
              setSelected((value) => (value + 1) % sentence.tokens.length)
            }}
            onBack={() => {
              setPlaying(false)
              setSelected((value) => (value - 1 + sentence.tokens.length) % sentence.tokens.length)
            }}
            onReset={() => {
              setPlaying(false)
              setSentenceId(SENTENCES[0].id)
              setHead('coref')
              setSelected(5)
            }}
          />
          {SENTENCES.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`chip ${sentenceId === item.id ? 'active' : ''}`}
              onClick={() => {
                setSentenceId(item.id)
                setSelected(item.tokens.length > 5 ? 5 : 0)
              }}
            >
              {item.label}
            </button>
          ))}
          <button type="button" className={`chip ${head === 'syntax' ? 'active' : ''}`} onClick={() => setHead('syntax')}>
            句法头
          </button>
          <button type="button" className={`chip ${head === 'coref' ? 'active' : ''}`} onClick={() => setHead('coref')}>
            语义 / 指代头
          </button>
        </>
      }
      stage={
        <>
          <div className="token-row">
            {sentence.tokens.map((token, index) => (
              <button
                type="button"
                key={`${token}-${index}`}
                className={`token ${focus === index ? 'active' : ''}`}
                onClick={() => setSelected(index)}
              >
                {token}
              </button>
            ))}
          </div>
          <p className="hint">点击 token 查看它作为 Query 时的注意力分配。热力图行是 Query，列是 Key。</p>
          <div
            className="heat"
            style={{ gridTemplateColumns: `72px repeat(${sentence.tokens.length}, minmax(36px, 1fr))` }}
          >
            <div />
            {sentence.tokens.map((token) => (
              <div className="hint" key={`h-${token}`}>
                {token}
              </div>
            ))}
            {model.weights.map((weights, i) => (
              <div key={`r-${sentence.tokens[i]}`} style={{ display: 'contents' }}>
                <div className="hint">{sentence.tokens[i]}</div>
                {weights.map((weight, j) => (
                  <div
                    className="heat-cell"
                    key={`${i}-${j}`}
                    style={{ background: `rgba(180, 83, 9, ${0.12 + weight * 0.85})` }}
                    title={fmt(weight, 3)}
                  >
                    {fmt(weight, 2)}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div className="bars" style={{ marginTop: 12 }}>
            {row.map((weight, index) => (
              <div className="bar-row" key={`${sentence.tokens[index]}-${index}`}>
                <span>{sentence.tokens[index]}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${weight * 100}%`, background: '#b45309' }} />
                </div>
                <span>{fmt(weight, 2)}</span>
              </div>
            ))}
          </div>
        </>
      }
      side={
        <>
          <Metric label="当前 Query" value={sentence.tokens[focus]} />
          <Metric label="头类型" value={head === 'syntax' ? '句法头' : '语义 / 指代头'} />
          <Metric
            label="最高注意力"
            value={
              row.length
                ? `${sentence.tokens[row.indexOf(Math.max(...row))]} · ${fmt(Math.max(...row), 2)}`
                : '—'
            }
          />
          <Metric label="√d_k" value={fmt(Math.sqrt(DK), 2)} />
          <p className="hint">
            指代头会让“它”更关注“小猫”，也会让“银行”更多看向“河岸”和“关门”；句法头更关注邻近位置。分数矩阵先算 Q·Kᵀ / √d_k，再对每一行做 Softmax。
          </p>
          <div className="hint">当前行原始分数</div>
          <div className="pill-row">
            {(model.scores[focus] ?? []).map((score, index) => (
              <span className="pill" key={`${index}-${score}`}>
                {sentence.tokens[index]} {fmt(score, 2)}
              </span>
            ))}
          </div>
        </>
      }
    />
  )
}
