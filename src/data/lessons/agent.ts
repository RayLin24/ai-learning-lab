import type { Lesson } from '../../types.ts'

export const agentLessons: Lesson[] = [
  {
    slug: 'react-loop',
    trackId: 'agent',
    index: 10,
    title: 'ReAct 循环单步追踪',
    english: 'ReAct Agent Loop',
    summary: '智能体不是一次答完，而是交替写下思考、调用工具、读取观察，直到信息足够再给出最终答案。',
    minutes: 18,
    intuition: [
      '普通聊天模型只能根据已有上下文直接生成。ReAct 把 Reasoning 和 Acting 绑在一起：先写 Thought，说明下一步为什么要查资料或做计算；再发出 Action，也就是工具名和 JSON 参数。',
      '工具返回 Observation 后，这段结果会写进草稿本，成为下一轮思考的依据。如果工具失败，智能体可以改参数、换工具或重试，而不是假装已经知道答案。',
      '循环在两种情况下结束：信息已经足够，输出 Final Answer；或者达到步数上限，必须停下来承认不确定。看草稿本，比只看最终一句话更能理解智能体到底做了什么。',
    ],
    mentalModel: '像侦探办案：先提出假设，再去查档案或打电话，把线索记在本子上，证据够了才结案。',
    formula: 'Thought → Action(tool, args) → Observation → … → Final Answer',
    python: `trace = []

def call_tool(name, args):
    if name == "search":
        return f"检索结果：{args['q']} 的公开摘要……"
    if name == "calc":
        return str(eval(args["expr"], {"__builtins__": {}}))
    raise ValueError("unknown tool")

def react_once(thought, tool, args):
    trace.append({"thought": thought, "action": {"tool": tool, "args": args}})
    try:
        obs = call_tool(tool, args)
    except Exception as exc:
        obs = f"工具失败：{exc}"
    trace[-1]["observation"] = obs
    return obs

obs = react_once("需要先查天气再建议穿着", "search", {"q": "北京 明天 天气"})
print(obs)
print("草稿本", trace)
`,
    pythonNotes: [
      '每一步都把 thought / action / observation 记进 trace，方便回放。',
      '工具失败要变成 Observation，而不是让整个循环崩溃。',
      '真实系统里 Action 通常是受约束的 JSON，而不是任意代码。',
    ],
    quiz: [
      {
        id: 're-1',
        prompt: 'ReAct 中 Observation 的作用是？',
        options: ['替代模型权重', '把工具返回写回上下文，供下一轮思考使用', '直接当作最终答案', '删除历史消息'],
        answer: 1,
        explanation: '观察是外部世界给智能体的反馈，必须进入草稿本才能影响后续决策。',
      },
      {
        id: 're-2',
        prompt: '工具调用失败时，更合理的做法是？',
        options: ['立刻编造一个结果', '把失败信息作为观察，再决定重试或换策略', '清空全部记忆', '停止记录 Thought'],
        answer: 1,
        explanation: '失败本身也是信息。智能体应基于错误观察继续推理。',
      },
      {
        id: 're-3',
        prompt: 'Action 通常包含什么？',
        options: ['只有最终自然语言答案', '工具名和结构化参数', '完整训练数据', 'GPU 编号'],
        answer: 1,
        explanation: '可执行的一步必须说清楚调用哪个工具、传入什么参数。',
      },
    ],
  },
  {
    slug: 'rag',
    trackId: 'agent',
    index: 11,
    title: 'RAG 分块与向量检索',
    english: 'RAG Chunking & Vector Search',
    summary: '先把长文档切成带重叠的块，再把问题和文档块变成向量，按相似度找出最相关的几段，拼进提示词。',
    minutes: 20,
    intuition: [
      '大模型记不住你的全部私有文档，上下文窗口也装不下整本书。RAG 的做法是：先检索，再生成。检索质量很大程度取决于文档怎么切。',
      '块太大，一段里混进太多主题，向量会变得含糊；块太小，关键句子可能被切断。重叠能让跨边界的句子至少完整出现在某一块里。',
      '向量检索不靠关键词完全匹配，而靠语义接近。余弦相似度比较的是方向：问题和某块越同向，分数越高。Top-K 取出前几名后，把它们和问题一起写成增强提示，模型再据此作答。',
    ],
    mentalModel: '先把书拆成带页边重叠的卡片，再按“和问题有多像”抽出几张，摊在模型面前让它开卷回答。',
    formula: 'sim(q, d) = (q · d) / (||q|| ||d||)    prompt = 资料块 + 问题',
    python: `import numpy as np

def chunk_text(text, size=40, overlap=10):
    chunks, i = [], 0
    while i < len(text):
        chunks.append(text[i:i + size])
        i += max(1, size - overlap)
    return chunks

def embed(text, dim=16):
    vec = np.zeros(dim)
    for i, ch in enumerate(text):
        vec[(ord(ch) + i) % dim] += 1.0
    n = np.linalg.norm(vec)
    return vec / n if n else vec

def cosine(a, b):
    return float(a @ b)

doc = "检索增强生成先切分文档，再把问题和片段编码成向量，最后把最相似的片段写入提示词。"
chunks = chunk_text(doc, size=18, overlap=6)
q = embed("什么是向量检索")
ranked = sorted(((cosine(q, embed(c)), c) for c in chunks), reverse=True)
print("Top-2:")
for score, chunk in ranked[:2]:
    print(round(score, 3), chunk)
`,
    pythonNotes: [
      '步长是 size - overlap，重叠越大，块数越多。',
      '这里用字符哈希做教学向量，真实系统会换成语义嵌入模型。',
      '检索结果应原样放进提示词，并要求模型依据资料回答。',
    ],
    quiz: [
      {
        id: 'rag-1',
        prompt: '分块时保留 overlap 的主要原因是？',
        options: ['让文件体积变小', '减少句子在边界被切断后无法完整检索的情况', '提高温度', '替代向量模型'],
        answer: 1,
        explanation: '重叠让跨块信息至少完整落在某一块中，召回更稳。',
      },
      {
        id: 'rag-2',
        prompt: '余弦相似度更关注向量的？',
        options: ['方向是否一致', '文件名是否相同', 'token 是否完全相等', '文档页码'],
        answer: 0,
        explanation: '它比较夹角，长度被归一化后，更适合衡量语义方向。',
      },
      {
        id: 'rag-3',
        prompt: 'RAG 中“增强提示”指的是？',
        options: ['把检索到的资料和用户问题一起交给模型', '把模型温度调高', '删除系统提示', '只把向量发给用户'],
        answer: 0,
        explanation: '生成阶段仍然是语言模型在读提示词，只是提示词里多了检索到的证据。',
      },
    ],
  },
  {
    slug: 'context-memory',
    trackId: 'agent',
    index: 12,
    title: '上下文窗口与记忆管理',
    english: 'Context Window & Memory',
    summary: '窗口是有硬上限的。对话变长后，必须决定哪些消息留下、哪些压缩成摘要、哪些被挤出去。',
    minutes: 18,
    intuition: [
      '模型每次能看见的 token 数有上限。系统提示、历史对话、工具输出和本轮问题都要抢这块预算。超了之后，不是“模型突然忘了”，而是这些内容根本没被送进去。',
      '滑动窗口最简单：只保留最近若干条，旧消息直接丢弃。它反应快，但早期约定容易丢。滚动摘要则把旧对话压成一小段，省 token，但细节可能被抹平。',
      '更稳妥的做法是把系统规则和关键事实钉在窗口顶部，再让其余内容按策略进出。你要同时盯着两件事：预算条是否逼近上限，以及被钉住的事实有没有还在。',
    ],
    mentalModel: '桌面只有那么大。新文件不断放上来，你要么把旧纸抽走，要么把旧纸缩成一张目录，但墙上的规章必须一直留着。',
    formula: 'used = Σ tokens(message_i)  ≤  window    超限则按策略淘汰或压缩',
    python: `def sliding_window(messages, budget):
    kept = []
    used = 0
    for msg in reversed(messages):
        if used + msg["tokens"] > budget:
            break
        kept.append(msg)
        used += msg["tokens"]
    return list(reversed(kept)), used

def pin_system_and_facts(messages, budget):
    pinned = [m for m in messages if m["pin"]]
    rest = [m for m in messages if not m["pin"]]
    used = sum(m["tokens"] for m in pinned)
    kept_rest = []
    for msg in reversed(rest):
        if used + msg["tokens"] > budget:
            break
        kept_rest.append(msg)
        used += msg["tokens"]
    return pinned + list(reversed(kept_rest)), used

messages = [
    {"role": "system", "tokens": 24, "pin": True},
    {"role": "user", "tokens": 18, "pin": False},
    {"role": "assistant", "tokens": 30, "pin": False},
    {"role": "tool", "tokens": 40, "pin": False},
]
print(sliding_window(messages, budget=70))
print(pin_system_and_facts(messages, budget=70))
`,
    pythonNotes: [
      '滑动窗口从最新消息往回装，装不下就停。',
      '钉住策略先保证 system / 关键事实占位，再用剩余预算装近期对话。',
      '工具输出往往很长，是最容易把窗口挤爆的部分。',
    ],
    quiz: [
      {
        id: 'ctx-1',
        prompt: '上下文窗口超限时，模型通常会？',
        options: ['自动记住所有历史', '根本看不到被裁掉的内容', '把窗口永久扩大', '改用更大的学习率'],
        answer: 1,
        explanation: '没进入本次输入的 token，对当前这一步生成来说就是不存在。',
      },
      {
        id: 'ctx-2',
        prompt: '滑动窗口策略的主要缺点是？',
        options: ['实现太复杂', '早期但仍然重要的信息容易被挤出', '不能计算 token', '只能用于图像'],
        answer: 1,
        explanation: '它只保近处，远处的约束、姓名和约定可能消失。',
      },
      {
        id: 'ctx-3',
        prompt: '为什么要把系统提示和关键事实钉住？',
        options: ['它们通常最短', '它们定义行为边界和长期约束，不应被普通对话挤掉', '它们不占 token', '它们可以替代检索'],
        answer: 1,
        explanation: '角色规则和用户关键事实一旦丢失，后续回答会偏离约束。',
      },
    ],
  },
]
