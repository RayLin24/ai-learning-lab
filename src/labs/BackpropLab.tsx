import { useMemo, useState, type KeyboardEvent } from 'react'
import { LabChrome, Metric, PlayButtons, SliderField } from '../components/LabChrome.tsx'
import { useNarrowScreen } from '../hooks/useNarrowScreen.ts'
import { usePlayLoop } from '../hooks/usePlayLoop.ts'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion.ts'
import { fmt } from '../lib/math.ts'
import './backpropLab.css'

type Stage = 0 | 1 | 2 | 3 | 4 | 5 | 6
type WeightId = 'w1' | 'w2' | 'b'

const STAGES = [
  '准备：还没开始算',
  '前向：先把输入和权重加成 z',
  '前向：z 经过挤压，得到 a',
  '前向：拿 a 和目标 y 比，得到损失 L',
  '反向：先问 L 对 a、对 z 有多敏感',
  '反向：把梯度分给权重和偏置',
  '反向：把梯度分给输入',
]

function sigmoid(z: number) {
  return 1 / (1 + Math.exp(-z))
}

function weightStroke(weight: number) {
  return 1.6 + Math.min(5.2, Math.abs(weight) * 3.2)
}

type NodeBox = { id: string; x: number; y: number; w: number; h: number; label: string }

function layout(narrow: boolean): { width: number; height: number; nodes: Record<string, NodeBox> } {
  if (narrow) {
    return {
      width: 380,
      height: 860,
      nodes: {
        x1: { id: 'x1', x: 18, y: 20, w: 108, h: 66, label: 'x1' },
        w1: { id: 'w1', x: 136, y: 20, w: 108, h: 66, label: 'w1' },
        x2: { id: 'x2', x: 18, y: 108, w: 108, h: 66, label: 'x2' },
        w2: { id: 'w2', x: 136, y: 108, w: 108, h: 66, label: 'w2' },
        b: { id: 'b', x: 254, y: 64, w: 108, h: 66, label: 'b' },
        z: { id: 'z', x: 90, y: 292, w: 200, h: 72, label: 'z' },
        a: { id: 'a', x: 90, y: 430, w: 200, h: 72, label: 'a = σ(z)' },
        y: { id: 'y', x: 18, y: 568, w: 108, h: 66, label: 'y' },
        L: { id: 'L', x: 168, y: 556, w: 194, h: 72, label: 'L' },
      },
    }
  }
  return {
    width: 1168,
    height: 400,
    nodes: {
      x1: { id: 'x1', x: 28, y: 32, w: 112, h: 66, label: 'x1' },
      w1: { id: 'w1', x: 160, y: 32, w: 112, h: 66, label: 'w1' },
      x2: { id: 'x2', x: 28, y: 150, w: 112, h: 66, label: 'x2' },
      w2: { id: 'w2', x: 160, y: 150, w: 112, h: 66, label: 'w2' },
      b: { id: 'b', x: 94, y: 276, w: 112, h: 66, label: 'b' },
      z: { id: 'z', x: 448, y: 142, w: 140, h: 72, label: 'z' },
      a: { id: 'a', x: 728, y: 142, w: 140, h: 72, label: 'a = σ(z)' },
      y: { id: 'y', x: 1028, y: 276, w: 112, h: 66, label: 'y' },
      L: { id: 'L', x: 1012, y: 142, w: 140, h: 72, label: 'L' },
    },
  }
}

function edgeLabelPoint(id: string, narrow: boolean) {
  if (narrow) {
    const points: Record<string, { x: number; y: number }> = {
      'x1-z': { x: 72, y: 214 },
      'w1-z': { x: 190, y: 214 },
      'x2-z': { x: 72, y: 248 },
      'w2-z': { x: 190, y: 248 },
      'b-z': { x: 308, y: 214 },
      'z-a': { x: 268, y: 396 },
      'a-L': { x: 268, y: 528 },
    }
    return points[id] ?? { x: 190, y: 240 }
  }
  const points: Record<string, { x: number; y: number }> = {
    'x1-z': { x: 360, y: 78 },
    'w1-z': { x: 360, y: 112 },
    'x2-z': { x: 360, y: 196 },
    'w2-z': { x: 360, y: 230 },
    'b-z': { x: 360, y: 300 },
    'z-a': { x: 658, y: 122 },
    'a-L': { x: 940, y: 122 },
  }
  return points[id] ?? { x: 342, y: 160 }
}

function labelCapsuleWidth(text: string) {
  return Math.max(58, Math.ceil(text.length * 6.5 + 16))
}

function center(node: NodeBox) {
  return { x: node.x + node.w / 2, y: node.y + node.h / 2 }
}

function edgePath(from: NodeBox, to: NodeBox, narrow: boolean) {
  const a = center(from)
  const b = center(to)
  if (narrow) {
    const y1 = from.y + from.h
    const y2 = to.y
    return `M ${a.x} ${y1} C ${a.x} ${(y1 + y2) / 2}, ${b.x} ${(y1 + y2) / 2}, ${b.x} ${y2}`
  }
  const x1 = from.x + from.w
  const x2 = to.x
  return `M ${x1} ${a.y} C ${(x1 + x2) / 2} ${a.y}, ${(x1 + x2) / 2} ${b.y}, ${x2} ${b.y}`
}

export function BackpropLab() {
  const narrow = useNarrowScreen('(max-width: 720px)')
  const reducedMotion = usePrefersReducedMotion()
  const [x1, setX1] = useState(0.8)
  const [x2, setX2] = useState(-0.4)
  const [w1, setW1] = useState(0.5)
  const [w2, setW2] = useState(-0.3)
  const [b, setB] = useState(0.1)
  const [y, setY] = useState(1)
  const [stage, setStage] = useState<Stage>(0)
  const [playing, setPlaying] = useState(false)
  const [hoverWeight, setHoverWeight] = useState<WeightId | null>(null)
  const [pinnedWeight, setPinnedWeight] = useState<WeightId | null>(null)
  const focusWeight = pinnedWeight ?? hoverWeight

  const values = useMemo(() => {
    const z = w1 * x1 + w2 * x2 + b
    const a = sigmoid(z)
    const loss = 0.5 * (a - y) ** 2
    const dL_da = a - y
    const da_dz = a * (1 - a)
    const dL_dz = dL_da * da_dz
    return {
      z,
      a,
      loss,
      dL_da,
      da_dz,
      dL_dz,
      dL_dw1: dL_dz * x1,
      dL_dw2: dL_dz * x2,
      dL_db: dL_dz,
      dL_dx1: dL_dz * w1,
      dL_dx2: dL_dz * w2,
    }
  }, [b, w1, w2, x1, x2, y])

  const step = (dir: 1 | -1) => {
    setPlaying(false)
    setStage((current) => Math.max(0, Math.min(6, current + dir)) as Stage)
  }

  const reset = () => {
    setPlaying(false)
    setStage(0)
  }

  usePlayLoop(playing, () => {
    setStage((current) => {
      if (current >= 6) {
        setPlaying(false)
        return current
      }
      return (current + 1) as Stage
    })
  }, 700)

  const showForwardZ = stage >= 1
  const showA = stage >= 2
  const showL = stage >= 3
  const showDz = stage >= 4
  const showW = stage >= 5
  const showX = stage >= 6
  const graph = layout(narrow)

  const chain = useMemo(() => {
    if (!focusWeight) return null
    if (focusWeight === 'w1') {
      return {
        title: '从 L 回到 w1',
        parts: [
          { name: '∂L/∂a', value: values.dL_da },
          { name: '∂a/∂z', value: values.da_dz },
          { name: '∂z/∂w1=x1', value: x1 },
        ],
        product: values.dL_dw1,
      }
    }
    if (focusWeight === 'w2') {
      return {
        title: '从 L 回到 w2',
        parts: [
          { name: '∂L/∂a', value: values.dL_da },
          { name: '∂a/∂z', value: values.da_dz },
          { name: '∂z/∂w2=x2', value: x2 },
        ],
        product: values.dL_dw2,
      }
    }
    return {
      title: '从 L 回到 b',
      parts: [
        { name: '∂L/∂a', value: values.dL_da },
        { name: '∂a/∂z', value: values.da_dz },
        { name: '∂z/∂b=1', value: 1 },
      ],
      product: values.dL_db,
    }
  }, [focusWeight, values, x1, x2])

  const chainNodes = new Set(
    focusWeight === 'w1'
      ? ['w1', 'z', 'a', 'L']
      : focusWeight === 'w2'
        ? ['w2', 'z', 'a', 'L']
        : focusWeight === 'b'
          ? ['b', 'z', 'a', 'L']
          : [],
  )
  const chainEdges = new Set(
    focusWeight === 'w1'
      ? ['w1-z', 'z-a', 'a-L']
      : focusWeight === 'w2'
        ? ['w2-z', 'z-a', 'a-L']
        : focusWeight === 'b'
          ? ['b-z', 'z-a', 'a-L']
          : [],
  )

  const edges: Array<{
    id: string
    from: string
    to: string
    weight?: number
    local?: string
    forwardStage?: number
    backStage?: number
  }> = [
    { id: 'x1-z', from: 'x1', to: 'z', local: showX ? `∂z/∂x1=${fmt(w1, 2)}` : undefined, forwardStage: 1, backStage: 6 },
    { id: 'w1-z', from: 'w1', to: 'z', weight: w1, local: showW ? `∂z/∂w1=${fmt(x1, 2)}` : undefined, forwardStage: 1, backStage: 5 },
    { id: 'x2-z', from: 'x2', to: 'z', local: showX ? `∂z/∂x2=${fmt(w2, 2)}` : undefined, forwardStage: 1, backStage: 6 },
    { id: 'w2-z', from: 'w2', to: 'z', weight: w2, local: showW ? `∂z/∂w2=${fmt(x2, 2)}` : undefined, forwardStage: 1, backStage: 5 },
    { id: 'b-z', from: 'b', to: 'z', weight: b, local: showW ? '∂z/∂b=1' : undefined, forwardStage: 1, backStage: 5 },
    { id: 'z-a', from: 'z', to: 'a', local: showDz ? `∂a/∂z=${fmt(values.da_dz, 3)}` : undefined, forwardStage: 2, backStage: 4 },
    { id: 'a-L', from: 'a', to: 'L', local: showDz ? `∂L/∂a=${fmt(values.dL_da, 3)}` : undefined, forwardStage: 3, backStage: 4 },
    { id: 'y-L', from: 'y', to: 'L', forwardStage: 3 },
  ]

  const nodeValue = (id: string) => {
    if (id === 'x1') return fmt(x1, 2)
    if (id === 'x2') return fmt(x2, 2)
    if (id === 'w1') return fmt(w1, 2)
    if (id === 'w2') return fmt(w2, 2)
    if (id === 'b') return fmt(b, 2)
    if (id === 'y') return fmt(y, 2)
    if (id === 'z') return showForwardZ ? fmt(values.z, 3) : '—'
    if (id === 'a') return showA ? fmt(values.a, 3) : '—'
    if (id === 'L') return showL ? fmt(values.loss, 3) : '—'
    return ''
  }

  const nodeGrad = (id: string) => {
    if (id === 'z' && showDz) return `∂L/∂z=${fmt(values.dL_dz, 3)}`
    if (id === 'a' && showDz) return `∂L/∂a=${fmt(values.dL_da, 3)}`
    if (id === 'w1' && showW) return `∂L/∂w1=${fmt(values.dL_dw1, 3)}`
    if (id === 'w2' && showW) return `∂L/∂w2=${fmt(values.dL_dw2, 3)}`
    if (id === 'b' && showW) return `∂L/∂b=${fmt(values.dL_db, 3)}`
    if (id === 'x1' && showX) return `∂L/∂x1=${fmt(values.dL_dx1, 3)}`
    if (id === 'x2' && showX) return `∂L/∂x2=${fmt(values.dL_dx2, 3)}`
    return ''
  }

  const nodeHot = (id: string) => {
    if (stage === 1 && ['x1', 'x2', 'w1', 'w2', 'b', 'z'].includes(id)) return 'hot'
    if (stage === 2 && ['z', 'a'].includes(id)) return 'hot'
    if (stage === 3 && ['a', 'y', 'L'].includes(id)) return 'hot'
    if (stage >= 4 && ['L', 'a', 'z'].includes(id)) return 'back'
    if (stage >= 5 && ['w1', 'w2', 'b'].includes(id)) return 'back'
    if (stage >= 6 && ['x1', 'x2'].includes(id)) return 'back'
    return ''
  }

  const pickWeight = (id: WeightId) => {
    setPinnedWeight(id)
  }

  const onWeightKey = (event: KeyboardEvent<SVGGElement>, id: WeightId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      pickWeight(id)
    }
  }

  return (
    <LabChrome
      toolbar={
        <PlayButtons
          playing={playing}
          onPlay={() => {
            if (stage >= 6) setStage(0)
            setPlaying((value) => !value)
          }}
          onStep={() => step(1)}
          onBack={() => step(-1)}
          onReset={reset}
        />
      }
      stage={
        <>
          <p className="ok">{STAGES[stage]}</p>
          <div className="bp-graph-wrap">
            <svg
              className="bp-graph"
              viewBox={`0 0 ${graph.width} ${graph.height}`}
              role="img"
              aria-label="反向传播计算图：先从左到右算出数值，再从损失往回传梯度。本图只演示前向和回传，不改权重。"
            >
              <defs>
                <marker id="bp-arrow-fwd" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0 0 L8 4 L0 8 Z" fill="#4338ca" />
                </marker>
                <marker id="bp-arrow-back" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto-start-reverse">
                  <path d="M0 0 L8 4 L0 8 Z" fill="#b45309" />
                </marker>
              </defs>
              {edges.map((edge) => {
                const from = graph.nodes[edge.from]
                const to = graph.nodes[edge.to]
                const d = edgePath(from, to, narrow)
                const flowingFwd = !reducedMotion && edge.forwardStage === stage
                const flowingBack = !reducedMotion && edge.backStage === stage
                const staticFwd = reducedMotion && edge.forwardStage === stage
                const staticBack = reducedMotion && edge.backStage === stage
                const signed = edge.weight === undefined ? '' : edge.weight >= 0 ? 'pos' : 'neg'
                const classes = [
                  'bp-edge',
                  signed,
                  flowingFwd || staticFwd ? 'flow-fwd' : '',
                  flowingBack || staticBack ? 'flow-back' : '',
                  chainEdges.has(edge.id) ? 'chain' : '',
                  focusWeight && !chainEdges.has(edge.id) ? 'dim' : '',
                ]
                  .filter(Boolean)
                  .join(' ')
                return (
                  <g key={edge.id}>
                    <path
                      d={d}
                      className={classes}
                      style={{ strokeWidth: edge.weight === undefined ? 2 : weightStroke(edge.weight) }}
                      markerEnd={staticFwd ? 'url(#bp-arrow-fwd)' : undefined}
                      markerStart={staticBack ? 'url(#bp-arrow-back)' : undefined}
                    />
                  </g>
                )
              })}
              {Object.values(graph.nodes).map((node) => {
                const weightId = node.id === 'w1' || node.id === 'w2' || node.id === 'b' ? node.id : null
                const hot = nodeHot(node.id)
                const chained = chainNodes.has(node.id)
                return (
                  <g
                    key={node.id}
                    className={`bp-node ${hot} ${chained ? 'chain' : ''} ${weightId ? 'bp-weight' : ''}`}
                    transform={`translate(${node.x} ${node.y})`}
                    tabIndex={weightId ? 0 : undefined}
                    role={weightId ? 'button' : undefined}
                    aria-label={weightId ? `查看 ${weightId} 的链式法则路径` : undefined}
                    onMouseEnter={weightId ? () => setHoverWeight(weightId) : undefined}
                    onMouseLeave={weightId ? () => setHoverWeight(null) : undefined}
                    onClick={weightId ? () => pickWeight(weightId) : undefined}
                    onFocus={weightId ? () => setPinnedWeight(weightId) : undefined}
                    onBlur={
                      weightId
                        ? () => {
                            setPinnedWeight((current) => (current === weightId ? null : current))
                          }
                        : undefined
                    }
                    onKeyDown={weightId ? (event) => onWeightKey(event, weightId) : undefined}
                  >
                    <rect width={node.w} height={node.h} rx="10" />
                    <text className="bp-k" x={10} y={18}>
                      {node.label}
                    </text>
                    <text className="bp-v bp-fade" x={10} y={36} opacity={nodeValue(node.id) === '—' ? 0.45 : 1}>
                      {nodeValue(node.id)}
                    </text>
                    {nodeGrad(node.id) ? (
                      <text className="bp-local bp-fade" x={10} y={52}>
                        {nodeGrad(node.id)}
                      </text>
                    ) : null}
                  </g>
                )
              })}
              {edges.map((edge) => {
                if (!edge.local) return null
                const point = edgeLabelPoint(edge.id, narrow)
                const width = labelCapsuleWidth(edge.local)
                return (
                  <g key={`${edge.id}-label`} className="bp-edge-label bp-fade">
                    <rect
                      x={point.x - width / 2}
                      y={point.y - 11}
                      width={width}
                      height={18}
                      rx="9"
                    />
                    <text className="bp-local" x={point.x} y={point.y + 3} textAnchor="middle">
                      {edge.local}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>
          {chain ? (
            <div className="bp-chain-box">
              {chain.title}：
              {chain.parts.map((part) => `${part.name}=${fmt(part.value, 3)}`).join(' × ')}
              {' = '}
              <strong>{fmt(chain.product, 4)}</strong>
              。这几段乘起来，就是这个参数的梯度。本实验只算梯度，不改权重。
            </div>
          ) : (
            <p className="hint">把鼠标放上权重，或点一下、用 Tab 键选中，就能看到从损失回到它的那条路。</p>
          )}
          <div className="metrics">
            <Metric label="当前阶段" value={`${stage} / 6`} />
            <Metric label="损失" value={showL ? fmt(values.loss, 4) : '—'} />
            <Metric label="输出 a" value={showA ? fmt(values.a, 4) : '—'} />
            <Metric label="∂L/∂z" value={showDz ? fmt(values.dL_dz, 4) : '—'} />
          </div>
        </>
      }
      side={
        <>
          <SliderField label="输入 x1" value={x1} min={-1.5} max={1.5} step={0.05} display={fmt(x1, 2)} onChange={setX1} />
          <SliderField label="输入 x2" value={x2} min={-1.5} max={1.5} step={0.05} display={fmt(x2, 2)} onChange={setX2} />
          <SliderField label="权重 w1" value={w1} min={-1.5} max={1.5} step={0.05} display={fmt(w1, 2)} onChange={setW1} />
          <SliderField label="权重 w2" value={w2} min={-1.5} max={1.5} step={0.05} display={fmt(w2, 2)} onChange={setW2} />
          <SliderField label="偏置 b" value={b} min={-1} max={1} step={0.05} display={fmt(b, 2)} onChange={setB} />
          <SliderField label="目标 y" value={y} min={0} max={1} step={0.05} display={fmt(y, 2)} onChange={setY} />
          <p className="hint">先把前向三步走完，再一步步往回传。改了滑块，先点重置，免得新旧数字搅在一起。</p>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              setStage(0)
            }}
          >
            参数改过了，重新逐步算
          </button>
        </>
      }
    />
  )
}
