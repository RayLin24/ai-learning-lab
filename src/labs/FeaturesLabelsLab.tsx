import { useEffect, useMemo, useState } from 'react'
import { LabChrome, Metric, PlayButtons } from '../components/LabChrome.tsx'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { publishLabStatus, subscribeLabCommand } from '../lib/labBridge.ts'

type Fruit = {
  id: string
  name: string
  color: string
  shape: string
  size: string
  fill: string
}

const FRUITS: Fruit[] = [
  { id: 'apple', name: '苹果', color: '红', shape: '圆', size: '中', fill: '#e35d5d' },
  { id: 'banana', name: '香蕉', color: '黄', shape: '长', size: '中', fill: '#f2d48a' },
  { id: 'lemon', name: '柠檬', color: '黄', shape: '圆', size: '小', fill: '#f0d24a' },
  { id: 'grape', name: '葡萄', color: '紫', shape: '圆', size: '小', fill: '#7c3aed' },
]

const SLUG = 'features-labels'

function predict(query: Fruit, useColor: boolean, useShape: boolean, useSize: boolean): Fruit | undefined {
  return FRUITS.find((fruit) => {
    if (useColor && fruit.color !== query.color) return false
    if (useShape && fruit.shape !== query.shape) return false
    if (useSize && fruit.size !== query.size) return false
    return useColor || useShape || useSize
  })
}

export function FeaturesLabelsLab() {
  const [queryId, setQueryId] = useState('lemon')
  const [useColor, setUseColor] = useState(true)
  const [useShape, setUseShape] = useState(true)
  const [useSize, setUseSize] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [challengeTick, setChallengeTick] = useState(0)
  const query = FRUITS.find((item) => item.id === queryId) ?? FRUITS[2]
  const guess = useMemo(() => predict(query, useColor, useShape, useSize), [query, useColor, useShape, useSize])
  const correct = guess?.name === query.name
  const lemonGuess = predict(FRUITS[2], useColor, useShape, useSize)
  const outcome = lemonGuess?.name === '柠檬' ? 'separated' : 'confused'

  usePlayLoop(playing, () => {
    setQueryId((current) => {
      const index = FRUITS.findIndex((item) => item.id === current)
      return FRUITS[(index + 1) % FRUITS.length].id
    })
  }, 1200)

  useEffect(() => {
    return subscribeLabCommand(SLUG, (command) => {
      if (command.type === 'prepare-challenge') {
        setPlaying(false)
        setQueryId('lemon')
        setUseColor(Boolean(command.prepare.color))
        setUseShape(Boolean(command.prepare.shape))
        setUseSize(Boolean(command.prepare.size))
        setChallengeTick((value) => value + 1)
      }
      if (command.type === 'play') setPlaying(true)
      if (command.type === 'reset') {
        setPlaying(false)
        setQueryId('lemon')
        setUseColor(true)
        setUseShape(true)
        setUseSize(false)
        setChallengeTick(0)
      }
    })
  }, [])

  useEffect(() => {
    publishLabStatus({
      slug: SLUG,
      outcome,
      status: `柠檬被认成了 ${lemonGuess?.name ?? '不确定'}`,
      terminal: challengeTick > 0 && queryId === 'lemon' && useColor && !useShape && !useSize,
    })
  }, [challengeTick, lemonGuess?.name, outcome, queryId, useColor, useShape, useSize])

  return (
    <LabChrome
      toolbar={
        <PlayButtons
          playing={playing}
          onPlay={() => setPlaying((value) => !value)}
          onStep={() => {
            setPlaying(false)
            setQueryId((current) => {
              const index = FRUITS.findIndex((item) => item.id === current)
              return FRUITS[(index + 1) % FRUITS.length].id
            })
          }}
          onReset={() => {
            setPlaying(false)
            setQueryId('lemon')
            setUseColor(true)
            setUseShape(true)
            setUseSize(false)
            setChallengeTick(0)
          }}
        />
      }
      stage={
        <div className="fruit-lab">
          <div className="fruit-grid">
            {FRUITS.map((fruit) => (
              <button
                key={fruit.id}
                type="button"
                className={`fruit-card ${fruit.id === query.id ? 'active' : ''}`}
                onClick={() => {
                  setPlaying(false)
                  setQueryId(fruit.id)
                }}
              >
                <span className="fruit-dot" style={{ background: fruit.fill, borderRadius: fruit.shape === '长' ? '40%' : '999px' }} />
                <strong>{fruit.name}</strong>
                <span>
                  {fruit.color} · {fruit.shape} · {fruit.size}
                </span>
              </button>
            ))}
          </div>
          <div className="metrics">
            <Metric label="当前卡片" value={query.name} />
            <Metric label="模型看见" value={[useColor ? query.color : null, useShape ? query.shape : null, useSize ? query.size : null].filter(Boolean).join(' / ') || '无特征'} />
            <Metric label="预测标签" value={guess?.name ?? '不确定'} />
            <Metric label="是否正确" value={guess ? (correct ? '正确' : '认错了') : '—'} />
          </div>
          <p className={correct ? 'ok' : 'warn'}>
            {correct ? '当前特征足够把这张卡片认对。' : '当前特征不够，模型把不同水果看成了同一类。'}
          </p>
        </div>
      }
      side={
        <>
          <div className="field">
            <span className="label">允许机器看见的特征</span>
            <label className="check-row">
              <input type="checkbox" checked={useColor} onChange={(event) => setUseColor(event.target.checked)} />
              颜色
            </label>
            <label className="check-row">
              <input type="checkbox" checked={useShape} onChange={(event) => setUseShape(event.target.checked)} />
              形状
            </label>
            <label className="check-row">
              <input type="checkbox" checked={useSize} onChange={(event) => setUseSize(event.target.checked)} />
              大小
            </label>
          </div>
          <p className="hint">名字是标签，不会出现在输入特征里。只勾选颜色时，黄柠檬和黄香蕉会共用同一条线索。</p>
        </>
      }
    />
  )
}
