import { useMemo, useState } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { fmt, softmax } from '../lib/math.ts'

const VOCAB = ['晴朗', '下雨', '出门', '散步', '带伞', '加班', '睡觉', '写代码']
const LOGITS = [2.4, 1.7, 1.5, 1.1, 0.6, 0.2, -0.3, -0.8]

function applyFilters(probs: number[], topK: number, topP: number) {
  const order = probs.map((p, i) => ({ p, i })).sort((a, b) => b.p - a.p)
  const keep = new Set<number>()
  const kLimit = topK <= 0 ? order.length : Math.min(topK, order.length)
  let cum = 0
  for (let n = 0; n < order.length; n += 1) {
    if (n >= kLimit) break
    keep.add(order[n].i)
    cum += order[n].p
    if (cum >= topP) break
  }
  const filtered = probs.map((p, i) => (keep.has(i) ? p : 0))
  const sum = filtered.reduce((a, b) => a + b, 0)
  return filtered.map((p) => (sum ? p / sum : 0))
}

export function SamplingLab() {
  const [temperature, setTemperature] = useState(1)
  const [topK, setTopK] = useState(5)
  const [topP, setTopP] = useState(0.9)
  const [history, setHistory] = useState<string[]>([])
  const [last, setLast] = useState<string>('尚未采样')
  const [playing, setPlaying] = useState(false)

  const rawProbs = useMemo(() => softmax(LOGITS), [])
  const scaled = useMemo(() => softmax(LOGITS.map((logit) => logit / Math.max(temperature, 0.05))), [temperature])
  const filtered = useMemo(() => applyFilters(scaled, topK, topP), [scaled, topK, topP])

  const sample = () => {
    let r = Math.random()
    let pick = filtered.length - 1
    for (let i = 0; i < filtered.length; i += 1) {
      r -= filtered[i]
      if (r <= 0) {
        pick = i
        break
      }
    }
    const token = VOCAB[pick]
    setLast(token)
    setHistory((prev) => [...prev.slice(-11), token])
  }

  usePlayLoop(playing, sample, 650)

  return (
    <LabChrome
      toolbar={
        <>
          <PlayButtons
            playing={playing}
            onPlay={() => setPlaying((value) => !value)}
            onStep={() => {
              setPlaying(false)
              sample()
            }}
            onReset={() => {
              setPlaying(false)
              setHistory([])
              setLast('尚未采样')
              setTemperature(1)
              setTopK(5)
              setTopP(0.9)
            }}
          />
          <button type="button" className="solid-btn" onClick={sample}>
            采样生成
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              setHistory([])
              setLast('尚未采样')
            }}
          >
            清空历史
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              setTemperature(1)
              setTopK(5)
              setTopP(0.9)
            }}
          >
            重置参数
          </button>
        </>
      }
      stage={
        <>
          <p className="hint">提示：今天天气不错，我打算 ____。下面是下一个 token 的分布。</p>
          <div className="bars">
            {VOCAB.map((token, index) => (
              <div className="bar-row" key={token}>
                <span>{token}</span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${filtered[index] * 100}%`,
                      background: filtered[index] > 0 ? '#b45309' : '#d6d3d1',
                    }}
                  />
                </div>
                <span>{fmt(filtered[index], 2)}</span>
              </div>
            ))}
          </div>
          <div className="metrics">
            <Metric label="最近一次采样" value={last} />
            <Metric label="候选池大小" value={String(filtered.filter((p) => p > 0).length)} />
            <Metric label="温度" value={fmt(temperature, 2)} />
            <Metric label="Top-K / Top-P" value={`${topK} / ${fmt(topP, 2)}`} />
          </div>
          <div className="hint">原始 logits → 温度缩放后概率 → 过滤后概率</div>
          <div className="pill-row">
            {VOCAB.map((token, index) => (
              <span className="pill" key={token}>
                {token}: {fmt(LOGITS[index], 1)} → {fmt(scaled[index], 2)} → {fmt(filtered[index], 2)}
              </span>
            ))}
          </div>
          <p className="hint">未缩放概率仅作对照：{rawProbs.map((p, i) => `${VOCAB[i]} ${fmt(p, 2)}`).join(' · ')}</p>
        </>
      }
      side={
        <>
          <SliderField label="Temperature" value={temperature} min={0.1} max={2} step={0.05} display={fmt(temperature, 2)} onChange={setTemperature} />
          <SliderField label="Top-K（0 表示不限制）" value={topK} min={0} max={8} step={1} onChange={setTopK} />
          <SliderField label="Top-P" value={topP} min={0.1} max={1} step={0.01} display={fmt(topP, 2)} onChange={setTopP} />
          <div className="hint">采样历史</div>
          <div className="token-row">
            {history.map((token, index) => (
              <span className="token" key={`${token}-${index}`}>
                {token}
              </span>
            ))}
          </div>
          <p className="hint">连续点击“采样生成”。低温更常抽到“晴朗”，高温和宽松的 Top-P 会让冷门词偶尔出现。</p>
        </>
      }
    />
  )
}
