import { useMemo, useState } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { cosine, fmt } from '../lib/math.ts'

const DOC =
  '检索增强生成先把长文档切成较小的块。块太大时主题混杂，向量会变得含糊。块太小时关键句子容易被切断，所以常常保留重叠。每个块会被编码成向量。用户提问后，系统计算问题向量与各块向量的余弦相似度，取出最相近的若干块，再把这些资料和问题一起写入提示词，交给语言模型作答。'

const QUERIES = ['为什么要保留重叠', '余弦相似度做什么', '提示词里会放入什么']
const COLORS = ['#d1fae5', '#fde68a', '#ddd6fe', '#fecdd3', '#bae6fd', '#fbcfe8', '#e7e5e4']

function chunkText(text: string, size: number, overlap: number) {
  const chunks: Array<{ text: string; start: number; end: number }> = []
  const step = Math.max(1, size - overlap)
  for (let i = 0; i < text.length; i += step) {
    const end = Math.min(text.length, i + size)
    chunks.push({ text: text.slice(i, end), start: i, end })
    if (end >= text.length) break
  }
  return chunks
}

function embed(text: string, dim = 12) {
  const vec = Array.from({ length: dim }, () => 0)
  Array.from(text).forEach((ch, i) => {
    vec[(ch.charCodeAt(0) + i * 3) % dim] += 1
  })
  const norm = Math.hypot(...vec) || 1
  return vec.map((v) => v / norm)
}

function project(vec: number[]) {
  return {
    x: 0.5 + 0.38 * Math.tanh(vec[0] * 1.6 + vec[3] - vec[5]),
    y: 0.5 + 0.38 * Math.tanh(vec[1] * 1.4 - vec[4] + vec[7]),
  }
}

export function RagLab() {
  const [size, setSize] = useState(28)
  const [overlap, setOverlap] = useState(8)
  const [topK, setTopK] = useState(3)
  const [query, setQuery] = useState(QUERIES[0])
  const [playing, setPlaying] = useState(false)

  const chunks = useMemo(() => chunkText(DOC, size, Math.min(overlap, size - 1)), [overlap, size])
  const ranked = useMemo(() => {
    const q = embed(query)
    return chunks
      .map((chunk, index) => ({
        index,
        chunk,
        score: cosine(q, embed(chunk.text)),
        point: project(embed(chunk.text)),
      }))
      .sort((a, b) => b.score - a.score)
  }, [chunks, query])
  const top = ranked.slice(0, topK)
  const queryPoint = project(embed(query))

  const prompt = `你是一名助教。请只根据下列资料回答问题。

资料：
${top.map((item, i) => `[${i + 1}] ${item.chunk.text}`).join('\n')}

问题：${query}`

  usePlayLoop(playing, () => {
    setQuery((current) => {
      const index = QUERIES.indexOf(current)
      return QUERIES[(index + 1 + QUERIES.length) % QUERIES.length]
    })
  }, 1100)

  return (
    <LabChrome
      toolbar={
        <>
          <PlayButtons
            playing={playing}
            onPlay={() => setPlaying((value) => !value)}
            onStep={() => {
              setPlaying(false)
              setQuery((current) => {
                const index = QUERIES.indexOf(current)
                return QUERIES[(Math.max(index, 0) + 1) % QUERIES.length]
              })
            }}
            onBack={() => {
              setPlaying(false)
              setQuery((current) => {
                const index = QUERIES.indexOf(current)
                const safe = index < 0 ? 0 : index
                return QUERIES[(safe - 1 + QUERIES.length) % QUERIES.length]
              })
            }}
            onReset={() => {
              setPlaying(false)
              setSize(28)
              setOverlap(8)
              setTopK(3)
              setQuery(QUERIES[0])
            }}
          />
          {QUERIES.map((item) => (
            <button type="button" key={item} className={`chip ${query === item ? 'active' : ''}`} onClick={() => setQuery(item)}>
              {item}
            </button>
          ))}
        </>
      }
      stage={
        <>
          <p className="hint">彩色片段是当前分块。重叠区会同时属于相邻两块的文字范围。</p>
          <p style={{ lineHeight: 1.9 }}>
            {chunks.map((chunk, index) => (
              <span
                className="chunk"
                key={`${chunk.start}-${chunk.end}`}
                style={{ background: COLORS[index % COLORS.length] }}
                title={`块 ${index + 1}: ${chunk.start}-${chunk.end}`}
              >
                {chunk.text}
              </span>
            ))}
          </p>
          <svg viewBox="0 0 100 70" width="100%" height="220" style={{ background: '#fff', border: '1px solid #e4ddd0', borderRadius: 12 }}>
            {ranked.map((item) => (
              <g key={item.index}>
                <circle
                  cx={item.point.x * 100}
                  cy={item.point.y * 70}
                  r={top.some((hit) => hit.index === item.index) ? 3.2 : 2.2}
                  fill={COLORS[item.index % COLORS.length]}
                  stroke="#1c1917"
                />
                <text x={item.point.x * 100 + 3} y={item.point.y * 70} fontSize="3.2">
                  {item.index + 1}
                </text>
              </g>
            ))}
            <circle cx={queryPoint.x * 100} cy={queryPoint.y * 70} r="3.4" fill="#1c1917" />
            <text x={queryPoint.x * 100 + 3} y={queryPoint.y * 70 - 2} fontSize="3.2">
              问
            </text>
          </svg>
          <div className="metrics">
            <Metric label="块数" value={String(chunks.length)} />
            <Metric label="Top-K" value={String(topK)} />
            <Metric label="最高相似度" value={ranked[0] ? fmt(ranked[0].score, 3) : '—'} />
            <Metric label="查询" value={query} />
          </div>
        </>
      }
      side={
        <>
          <SliderField label="块大小" value={size} min={12} max={48} step={1} onChange={setSize} />
          <SliderField label="重叠" value={overlap} min={0} max={16} step={1} onChange={setOverlap} />
          <SliderField label="Top-K" value={topK} min={1} max={5} step={1} onChange={setTopK} />
          <div className="field">
            <label>
              <span>编辑查询</span>
            </label>
            <input type="text" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>
          <div className="hint">相似度排序</div>
          <ol className="notes">
            {ranked.map((item) => (
              <li key={item.index}>
                块 {item.index + 1} · {fmt(item.score, 3)} · {item.chunk.text}
              </li>
            ))}
          </ol>
          <div className="hint">最终增强提示</div>
          <pre className="scratch">{prompt}</pre>
        </>
      }
    />
  )
}
