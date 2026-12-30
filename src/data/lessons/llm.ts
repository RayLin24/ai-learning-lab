import type { Lesson } from '../../types.ts'

export const llmLessons: Lesson[] = [
  {
    slug: 'bpe',
    trackId: 'llm',
    index: 7,
    title: 'BPE 分词器实验室',
    english: 'Byte Pair Encoding',
    summary: '从字符出发，反复把出现次数最多的相邻符号对合并成新 token，直到词表长到目标规模。',
    minutes: 18,
    intuition: [
      '模型不能直接吃汉字或英文单词，它吃的是 token 编号。BPE 是一种很实用的折中：常见片段合成一个 token，罕见词则拆成更小的零件，这样词表不会无限膨胀。',
      '训练从最小单位开始。每一轮统计所有相邻符号对的频率，把最高频的那一对合并成新符号，并写进合并规则。文本越长、重复越多，合并就越能抓住常见词根和常用词。',
      '同一句话，合并次数不同，token 数量也不同。合并充分时序列更短；几乎不合并时，中文接近一字一 token，英文则接近一字母一 token。',
    ],
    mentalModel: '先把句子拆成积木屑，再把总是粘在一起的两屑粘成更大的积木。粘得越多，句子越短。',
    formula: '每轮合并 (a,b)* = argmax count(a,b)    直到达到合并次数或词表上限',
    python: `from collections import Counter

def pair_counts(tokens):
    return Counter(zip(tokens, tokens[1:]))

def merge(tokens, pair):
    a, b = pair
    out, i = [], 0
    while i < len(tokens):
        if i < len(tokens) - 1 and tokens[i] == a and tokens[i + 1] == b:
            out.append(a + b)
            i += 2
        else:
            out.append(tokens[i])
            i += 1
    return out

text = "学习学习机器学习"
tokens = list(text)  # 从字符开始
for step in range(6):
    counts = pair_counts(tokens)
    if not counts:
        break
    pair, freq = counts.most_common(1)[0]
    tokens = merge(tokens, pair)
    print(f"merge {pair} x{freq} -> {tokens}")
`,
    pythonNotes: [
      'zip(tokens, tokens[1:]) 取出所有相邻对。',
      '合并时从左到右扫描，命中就把两个符号拼成一个。',
      '中文高频词如“学习”会很快被合成单个 token。',
    ],
    quiz: [
      {
        id: 'bpe-1',
        prompt: 'BPE 每一轮选择合并哪一对符号？',
        options: ['随机一对', '当前序列中出现次数最多的相邻对', '字典序最小的一对', '最长的一对'],
        answer: 1,
        explanation: 'BPE 的核心启发式就是反复合并最高频相邻对。',
      },
      {
        id: 'bpe-2',
        prompt: '为什么大模型很少直接用“整词词表”？',
        options: ['整词无法表示罕见词和拼写变化，词表也容易爆炸', '整词不能转成数字', '整词只能用于中文', '整词会让注意力失效'],
        answer: 0,
        explanation: '子词可以拼出未见过的词，同时把常见片段保持为较短 token。',
      },
      {
        id: 'bpe-3',
        prompt: '合并次数增加后，同一句话的 token 数通常会？',
        options: ['变多', '变少或保持，因为更多片段被合成', '永远不变', '变成与句子长度无关的常数 1'],
        answer: 1,
        explanation: '每次成功合并都会减少序列长度，直到没有可合并的对。',
      },
    ],
  },
  {
    slug: 'attention',
    trackId: 'llm',
    index: 8,
    title: 'Self-Attention 注意力热力图',
    english: 'Self-Attention',
    summary: '每个 token 用 Query 去问其他 token 的 Key，得到一张“该看谁”的权重表，再按权重汇总 Value。',
    minutes: 20,
    intuition: [
      '读句子时，一个词的意思往往取决于别的词。“它”要回头找“小猫”，“银行”要看旁边是“河岸”还是“存钱”。Self-Attention 让每个位置都能直接看到序列里的其他位置。',
      '每个 token 会投影出三份向量：Query 表示“我想找什么”，Key 表示“我能提供什么”，Value 表示“我真正交出的内容”。分数来自 Q 与 K 的点积，再除以 √d_k 防止数值过大，最后 Softmax 变成权重。',
      '多头注意力相当于多组不同的 Q/K/V。有的头更关心句法邻居，有的头更关心指代和语义。点一个 token，热力图和弧线会告诉你它把注意力分给了谁。',
    ],
    mentalModel: '开会时每个人先举手提问（Query），别人亮出工牌（Key）。问题与工牌越匹配，你就越认真听那个人发言（Value）。',
    formula: 'Attention(Q,K,V) = softmax(QKᵀ / √d_k) V',
    python: `import numpy as np

def softmax(x):
    z = x - x.max(axis=-1, keepdims=True)
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)

# 4 个 token，每个 4 维
rng = np.random.default_rng(1)
X = rng.normal(size=(4, 4))
Wq, Wk, Wv = rng.normal(size=(4, 4)), rng.normal(size=(4, 4)), rng.normal(size=(4, 4))
Q, K, V = X @ Wq, X @ Wk, X @ Wv
scores = Q @ K.T / np.sqrt(K.shape[-1])
weights = softmax(scores)
out = weights @ V
print("注意力权重:\\n", weights.round(3))
print("输出:\\n", out.round(3))
`,
    pythonNotes: [
      'K.T 让每个 Query 与所有 Key 做点积，得到 n×n 分数矩阵。',
      '除以 √d_k 是为了让 Softmax 不至于过早饱和。',
      'weights 的每一行和为 1，表示该 token 如何分配注意力。',
    ],
    quiz: [
      {
        id: 'att-1',
        prompt: 'Self-Attention 里，决定“看谁”的分数主要来自？',
        options: ['Query 与 Key 的匹配程度', 'Value 的长度', '学习率', '词表大小'],
        answer: 0,
        explanation: 'QKᵀ 衡量提问与被提问内容是否对得上，Value 只在加权汇总时使用。',
      },
      {
        id: 'att-2',
        prompt: '为什么要除以 √d_k？',
        options: ['让维度变成 1', '避免点积随维度增大而过大，Softmax 过于尖锐', '替代 Softmax', '把注意力变成卷积'],
        answer: 1,
        explanation: '维度越高，点积方差越大；缩放后梯度更稳定。',
      },
      {
        id: 'att-3',
        prompt: '多头注意力的意义更接近？',
        options: ['把同一句话复制多份', '让不同子空间关注不同关系，如句法或指代', '取消 Softmax', '把序列变成图像'],
        answer: 1,
        explanation: '每个头有自己的投影，可以专门捕捉一类依赖关系。',
      },
    ],
  },
  {
    slug: 'sampling',
    trackId: 'llm',
    index: 9,
    title: 'Decoding 采样实验台',
    english: 'Temperature, Top-K, Top-P',
    summary: '模型先给出每个候选词的 logits。温度、Top-K、Top-P 会改写概率分布，再从剩下的候选里抽出下一个 token。',
    minutes: 18,
    intuition: [
      '语言模型每一步都输出一张词表大小的分数表，叫 logits。Softmax 把它们变成概率。解码策略决定：是永远拿最大概率，还是按概率随机抽。',
      '温度 T 会缩放 logits。T 低时分布更尖，模型更保守；T 高时分布更平，冷门词也有机会出现。Top-K 只保留分数最高的 K 个；Top-P 则按概率从高到低累加，直到总和超过 P，也叫核采样。',
      '过滤之后要重新归一化，再抽样。所以你可能看到：同一个提示，点几次“采样生成”，得到不同续写。这不是模型突然改主意，而是分布本身允许随机。',
    ],
    mentalModel: '先把候选人按分数排队，再用温度拉开或压平差距，然后只让前排或累计概率够高的人留下，最后抽签。',
    formula: 'p_i = softmax(z_i / T)    Top-P: 最小集合使 Σp ≥ P',
    python: `import numpy as np

def softmax(z):
    z = z - np.max(z)
    e = np.exp(z)
    return e / e.sum()

def sample(logits, temperature=1.0, top_k=0, top_p=1.0, rng=None):
    rng = np.random.default_rng() if rng is None else rng
    probs = softmax(logits / max(temperature, 1e-6))
    idx = np.arange(len(probs))
    order = np.argsort(-probs)
    if top_k > 0:
        keep = order[:top_k]
        mask = np.zeros_like(probs, dtype=bool)
        mask[keep] = True
        probs = np.where(mask, probs, 0)
    if top_p < 1:
        sorted_p = probs[order]
        cdf = np.cumsum(sorted_p)
        cut = np.searchsorted(cdf, top_p)
        allowed = set(order[: cut + 1])
        probs = np.array([p if i in allowed else 0 for i, p in enumerate(probs)])
    probs = probs / probs.sum()
    return int(rng.choice(idx, p=probs)), probs

logits = np.array([2.2, 1.4, 0.7, 0.1, -0.4, -1.2])
token, probs = sample(logits, temperature=0.8, top_k=4, top_p=0.9)
print("抽中", token, "过滤后概率", probs.round(3))
`,
    pythonNotes: [
      '先除以温度再 Softmax，温度只改变分布形状，不改变排序。',
      'Top-K 与 Top-P 都是把不合格候选概率置 0，再重新归一化。',
      '把 temperature 调到 0.2 或 1.6，观察抽中结果是否更稳定或更跳跃。',
    ],
    quiz: [
      {
        id: 'sp-1',
        prompt: '温度升高时，下一个 token 的分布通常会？',
        options: ['更尖锐，更常抽到最高分词', '更平坦，冷门词机会增加', '全部变成均匀且与 logits 无关', '直接变成 one-hot'],
        answer: 1,
        explanation: '高温缩小 logits 差距，Softmax 后概率更接近，随机性更强。',
      },
      {
        id: 'sp-2',
        prompt: 'Top-P = 0.9 的含义是？',
        options: ['只保留概率大于 0.9 的词', '按概率从高到低累加，保留刚好覆盖 90% 质量的最小集合', '随机丢掉 90% 的词', '把温度固定为 0.9'],
        answer: 1,
        explanation: '核采样看的是累计概率，而不是单个词是否超过 P。',
      },
      {
        id: 'sp-3',
        prompt: '过滤之后为什么还要重新归一化？',
        options: ['为了让剩下候选的概率重新加成 1，才能按分布抽样', '为了提高温度', '为了计算梯度', '为了增加词表'],
        answer: 0,
        explanation: '置零后概率和小于 1，必须重新分配，抽样才合法。',
      },
    ],
  },
]
