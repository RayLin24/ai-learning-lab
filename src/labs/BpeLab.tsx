import { useMemo, useState } from 'react'
import { LabChrome, Metric, PlayButtons } from '../components/LabChrome.tsx'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'

const SAMPLES = [
  { id: 'zh', label: '中文：学习', text: '学习学习机器学习再学习' },
  { id: 'en', label: '英文：lower', text: 'low lower lowest newer newer' },
  { id: 'mix', label: '中英混合', text: 'AI 学习 lab 学习 AI' },
]

const COLORS = ['#e7f4f2', '#ecebff', '#f8efe3', '#fdecef', '#e0f2fe', '#f3f4e8', '#fae8ff']

type MergeStep = {
  pair: [string, string]
  freq: number
  tokens: string[]
  counts: Array<{ pair: string; freq: number }>
}

function pairCounts(tokens: string[]) {
  const map = new Map<string, number>()
  for (let i = 0; i < tokens.length - 1; i += 1) {
    const key = `${tokens[i]} ${tokens[i + 1]}`
    map.set(key, (map.get(key) ?? 0) + 1)
  }
  return [...map.entries()]
    .map(([pair, freq]) => ({ pair, freq }))
    .sort((a, b) => b.freq - a.freq || a.pair.localeCompare(b.pair))
}

function mergeTokens(tokens: string[], a: string, b: string) {
  const out: string[] = []
  for (let i = 0; i < tokens.length; i += 1) {
    if (i < tokens.length - 1 && tokens[i] === a && tokens[i + 1] === b) {
      out.push(a + b)
      i += 1
    } else {
      out.push(tokens[i])
    }
  }
  return out
}

function buildHistory(text: string, maxMerges: number): { initial: string[]; steps: MergeStep[] } {
  const initial = Array.from(text.replace(/\s+/g, ' ').trim())
  const steps: MergeStep[] = []
  let tokens = initial
  for (let i = 0; i < maxMerges; i += 1) {
    const counts = pairCounts(tokens)
    if (!counts.length || counts[0].freq < 2) break
    const [a, b] = counts[0].pair.split(' ')
    tokens = mergeTokens(tokens, a, b)
    steps.push({ pair: [a, b], freq: counts[0].freq, tokens: [...tokens], counts: counts.slice(0, 6) })
  }
  return { initial, steps }
}

export function BpeLab() {
  const [text, setText] = useState(SAMPLES[0].text)
  const [maxMerges, setMaxMerges] = useState(8)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const history = useMemo(() => buildHistory(text, maxMerges), [maxMerges, text])
  const tokens = step === 0 ? history.initial : history.steps[step - 1]?.tokens ?? history.initial
  const current = step === 0 ? null : history.steps[step - 1]
  const previewCounts = pairCounts(tokens)

  const reset = () => {
    setPlaying(false)
    setStep(0)
  }

  const go = (dir: 1 | -1) => {
    setPlaying(false)
    setStep((value) => Math.max(0, Math.min(history.steps.length, value + dir)))
  }

  usePlayLoop(playing, () => {
    setStep((value) => {
      if (value >= history.steps.length) {
        setPlaying(false)
        return value
      }
      return value + 1
    })
  }, 650)

  return (
    <LabChrome
      toolbar={
        <PlayButtons
          playing={playing}
          onPlay={() => {
            if (step >= history.steps.length) setStep(0)
            setPlaying((value) => !value)
          }}
          onStep={() => go(1)}
          onBack={() => go(-1)}
          onReset={reset}
        />
      }
      stage={
        <>
          <div className="token-row">
            {tokens.map((token, index) => (
              <span
                className="token"
                key={`${token}-${index}`}
                style={{ background: COLORS[token.length % COLORS.length] }}
              >
                {token === ' ' ? '␣' : token}
              </span>
            ))}
          </div>
          <div className="metrics">
            <Metric label="当前 token 数" value={String(tokens.length)} />
            <Metric label="已完成合并" value={`${step} / ${history.steps.length}`} />
            <Metric label="本轮最高频对" value={previewCounts[0] ? `${previewCounts[0].pair} ×${previewCounts[0].freq}` : '无'} />
            <Metric label="字符数" value={String(history.initial.length)} />
          </div>
          {current ? (
            <p className="ok">
              合并 ({current.pair[0]} + {current.pair[1]})，出现 {current.freq} 次
            </p>
          ) : (
            <p className="hint">当前是字符级初始状态。点下一步开始统计并合并最高频相邻对。</p>
          )}
          <div className="hint">当前相邻对频率</div>
          <div className="pill-row">
            {previewCounts.slice(0, 8).map((item) => (
              <span className="pill" key={item.pair}>
                {item.pair} · {item.freq}
              </span>
            ))}
          </div>
        </>
      }
      side={
        <>
          <div className="field">
            <span className="label">示例文本</span>
            <div className="btn-row">
              {SAMPLES.map((sample) => (
                <button
                  type="button"
                  key={sample.id}
                  className="chip"
                  onClick={() => {
                    setText(sample.text)
                    setStep(0)
                    setPlaying(false)
                  }}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>
              <span>输入文本</span>
            </label>
            <textarea
              rows={4}
              value={text}
              onChange={(event) => {
                setText(event.target.value)
                setStep(0)
                setPlaying(false)
              }}
            />
          </div>
          <div className="field">
            <label>
              <span>最多合并次数</span>
              <span>{maxMerges}</span>
            </label>
            <input
              type="range"
              min={1}
              max={16}
              value={maxMerges}
              onChange={(event) => {
                setMaxMerges(Number(event.target.value))
                setStep(0)
              }}
            />
          </div>
          <div className="hint">合并历史</div>
          <ol className="notes">
            {history.steps.slice(0, step).map((item, index) => (
              <li key={`${item.pair.join('-')}-${index}`}>
                {item.pair[0]} + {item.pair[1]} → {item.pair[0] + item.pair[1]}（{item.freq}）
              </li>
            ))}
          </ol>
        </>
      }
    />
  )
}
