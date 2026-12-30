import { useMemo, useState } from 'react'
import { LabChrome, Metric, PlayButtons } from '../components/LabChrome.tsx'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'

type StepKind = 'thought' | 'action' | 'observation' | 'final'

interface TraceStep {
  kind: StepKind
  title: string
  body: string
}

interface Scenario {
  id: string
  label: string
  steps: TraceStep[]
  failAt?: number
  retry?: TraceStep[]
}

const SCENARIOS: Scenario[] = [
  {
    id: 'research',
    label: '工具辅助调研',
    steps: [
      { kind: 'thought', title: 'Thought', body: '用户想知道 RAG 为什么要分块。我先检索定义，再组织成简短解释。' },
      { kind: 'action', title: 'Action', body: '{\n  "tool": "search",\n  "args": { "q": "RAG chunking overlap" }\n}' },
      { kind: 'observation', title: 'Observation', body: '检索摘要：分块把长文档切成可检索片段；重叠用于避免句子在边界被切断。' },
      { kind: 'thought', title: 'Thought', body: '信息已经够用，可以给出面向初学者的最终回答。' },
      { kind: 'final', title: 'Final Answer', body: 'RAG 先把文档切成小块再检索。块太大主题混杂，块太小容易切断句子，所以常加一点重叠。' },
    ],
  },
  {
    id: 'calc',
    label: '计算 + 查询',
    steps: [
      { kind: 'thought', title: 'Thought', body: '要算折后价，必须先查商品原价和折扣。' },
      { kind: 'action', title: 'Action', body: '{\n  "tool": "lookup",\n  "args": { "sku": "KB-19", "field": "price" }\n}' },
      { kind: 'observation', title: 'Observation', body: 'KB-19 原价 399 元，会员折扣 0.85。' },
      { kind: 'thought', title: 'Thought', body: '现在可以调用计算器：399 * 0.85。' },
      { kind: 'action', title: 'Action', body: '{\n  "tool": "calc",\n  "args": { "expr": "399 * 0.85" }\n}' },
      { kind: 'observation', title: 'Observation', body: '339.15' },
      { kind: 'final', title: 'Final Answer', body: '会员价是 339.15 元。' },
    ],
  },
  {
    id: 'recover',
    label: '失败后重试',
    failAt: 2,
    steps: [
      { kind: 'thought', title: 'Thought', body: '需要查询上海明天的天气，先调用天气工具。' },
      { kind: 'action', title: 'Action', body: '{\n  "tool": "weather",\n  "args": { "city": "上海", "day": "tomorrow" }\n}' },
      { kind: 'observation', title: 'Observation', body: '工具超时：upstream timeout。' },
      { kind: 'thought', title: 'Thought', body: '第一次失败，不应编造天气。改为重试，并缩短超时等待。' },
      { kind: 'action', title: 'Action', body: '{\n  "tool": "weather",\n  "args": { "city": "上海", "day": "tomorrow", "retry": true }\n}' },
      { kind: 'observation', title: 'Observation', body: '明天多云，最高 18°C，北风 3 级。' },
      { kind: 'final', title: 'Final Answer', body: '上海明天多云，大约 18°C，出门带一件薄外套即可。' },
    ],
    retry: [
      { kind: 'thought', title: 'Thought', body: '工具失败了。我先记录错误，再决定是否重试。' },
      { kind: 'action', title: 'Action', body: '{\n  "tool": "weather",\n  "args": { "city": "上海", "day": "tomorrow", "retry": true }\n}' },
      { kind: 'observation', title: 'Observation', body: '重试成功：明天多云，最高 18°C。' },
      { kind: 'final', title: 'Final Answer', body: '重试后确认：上海明天多云，约 18°C。' },
    ],
  },
]

export function ReactLoopLab() {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id)
  const [failMode, setFailMode] = useState(false)
  const [index, setIndex] = useState(-1)
  const [playing, setPlaying] = useState(false)

  const scenario = SCENARIOS.find((item) => item.id === scenarioId) ?? SCENARIOS[0]
  const steps = useMemo(() => {
    if (failMode && scenario.failAt !== undefined && scenario.retry) {
      return [...scenario.steps.slice(0, scenario.failAt + 1), ...scenario.retry]
    }
    return scenario.steps
  }, [failMode, scenario])

  const visible = steps.slice(0, index + 1)
  const scratch = visible
    .map((step, i) => `#${i + 1} ${step.title}\n${step.body}`)
    .join('\n\n')

  const reset = () => {
    setPlaying(false)
    setIndex(-1)
  }

  const step = (dir: 1 | -1) => {
    setPlaying(false)
    setIndex((value) => Math.max(-1, Math.min(steps.length - 1, value + dir)))
  }

  usePlayLoop(playing, () => {
    setIndex((value) => {
      if (value >= steps.length - 1) {
        setPlaying(false)
        return value
      }
      return value + 1
    })
  }, 700)

  return (
    <LabChrome
      toolbar={
        <PlayButtons
          playing={playing}
          onPlay={() => {
            if (index >= steps.length - 1) setIndex(-1)
            setPlaying((value) => !value)
          }}
          onStep={() => step(1)}
          onBack={() => step(-1)}
          onReset={reset}
        />
      }
      stage={
        <>
          <div className="btn-row">
            {SCENARIOS.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`chip ${scenarioId === item.id ? 'active' : ''}`}
                onClick={() => {
                  setScenarioId(item.id)
                  setFailMode(false)
                  setIndex(-1)
                  setPlaying(false)
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="graph" style={{ marginTop: 12 }}>
            {visible.length === 0 ? <p className="hint">点“下一步”开始追踪 Thought → Action → Observation。</p> : null}
            {visible.map((item, i) => (
              <div className={`node ${i === visible.length - 1 ? 'hot' : ''}`} key={`${item.title}-${i}`}>
                <strong>
                  {i + 1}. {item.title}
                </strong>
                <pre className="tiny" style={{ whiteSpace: 'pre-wrap', margin: '6px 0 0' }}>
                  {item.body}
                </pre>
              </div>
            ))}
          </div>
          <div className="metrics">
            <Metric label="当前步" value={`${Math.max(0, index + 1)} / ${steps.length}`} />
            <Metric label="场景" value={scenario.label} />
            <Metric label="失败模拟" value={failMode ? '开启' : '关闭'} />
            <Metric label="最新阶段" value={visible.at(-1)?.title ?? '未开始'} />
          </div>
        </>
      }
      side={
        <>
          <label className="field">
            <span className="label">模拟工具失败并重试</span>
            <button
              type="button"
              className={`chip ${failMode ? 'active' : ''}`}
              onClick={() => {
                setFailMode((value) => !value)
                setIndex(-1)
                setPlaying(false)
              }}
            >
              {failMode ? '已开启失败重试' : '开启失败重试'}
            </button>
          </label>
          <div className="hint">草稿本 / 状态面板</div>
          <div className="scratch">{scratch || '（空）'}</div>
        </>
      }
    />
  )
}
