import type { Lesson } from '../../types.ts'

export const mlLessons: Lesson[] = [
  {
    slug: 'gradient-descent',
    trackId: 'ml',
    index: 1,
    title: '梯度下降',
    english: 'Gradient Descent',
    summary: '把训练看成在损失曲面上往低处走：学习率、动量和起点会决定你是稳步下山，还是来回震荡甚至冲出山谷。',
    minutes: 18,
    intuition: [
      '模型先随便猜一组参数，再用损失函数衡量“猜得有多差”。梯度告诉你：此刻往哪个方向走，损失上升得最快。所以训练时要沿着梯度的反方向走，这就是梯度下降。',
      '学习率是每一步迈多大。太小学得很慢；太大则会在谷底两侧来回跳，甚至越走越高。动量像给小球加惯性：它记住最近几步的方向，能冲过狭窄的沟壑，也能减轻震荡。',
      '起点也很重要。凸的碗状曲面从哪里出发最终都能到底；更弯曲的山谷则可能因为起点和步长不同，走出完全不同的轨迹。',
    ],
    mentalModel: '把损失想成山地高度。你蒙着眼，只能感觉脚下哪边更陡。每一步都朝下坡最陡的方向迈，步子大小就是学习率。',
    teach: {
      storyTitle: '先看一个下山故事',
      storyPanels: [
        { id: 'stand', caption: '夜里你站在山坡上，眼睛被蒙住。你不知道谷底在哪，只知道自己想走到最低处。' },
        { id: 'feel', caption: '你只能用脚感觉：哪一边更陡、哪一边更缓。最陡的上坡方向，后面会叫做梯度。' },
        { id: 'step', caption: '于是你朝下坡最陡的方向迈一步。步子迈多大，就是学习率。' },
        { id: 'ask', caption: '问题来了：步子太小会走很久，步子太大又可能在谷底两侧横跳，甚至冲出山谷。这就是本课要亲手试的事。' },
      ],
      analogyTitle: '生活类比 · 蒙眼下山',
      scrollyTitle: '分步看懂下山',
      scrollySteps: [
        {
          id: 'loss',
          title: '山地高度就是损失',
          body: '模型先随便猜一组参数，再用损失函数衡量“猜得有多差”。把损失画成高度，训练就像从山坡走到谷底。',
        },
        {
          id: 'grad',
          title: '梯度指向上坡最陡处',
          body: '梯度告诉你此刻往哪个方向走，损失上升得最快。所以要沿着梯度的反方向走，这就是梯度下降。',
        },
        {
          id: 'lr',
          title: '学习率是步子大小',
          body: '学习率太小，下山又慢又稳；太大则会一步迈过谷底。动量为 0 时，把学习率拉到 0.90，椭圆碗上的小球会左右横跳并冲出山谷。',
        },
        {
          id: 'momentum',
          title: '动量像惯性，起点也会改路线',
          body: '动量记住最近几步的方向，能减轻震荡。起点同样重要：碗状曲面从哪里出发通常都能到底，弯曲山谷则可能走出完全不同的轨迹。',
        },
      ],
      pitfall: '动量保持默认 0.60 时，学习率 0.90 仍可能慢慢到底；要看到“冲出山谷”，先把动量调到 0，再把学习率拉到 0.90。',
      challenge: {
        id: 'gd-predict-lr',
        prompt: '先猜后看：如果动量是 0、学习率是 0.90，椭圆碗上的小球会怎样？',
        options: [
          { id: 'settled', label: '平稳滚到谷底' },
          { id: 'oscillate', label: '在谷底两侧来回震荡，但还能留下' },
          { id: 'escaped', label: '左右横跳，最后冲出山谷' },
        ],
        answerId: 'escaped',
        explanation: '动量为 0、学习率为 0.90 时，小球会越过谷底，而且一次比一次更远，最终冲出可视区域。',
        verifyHint: '先选出预测，再点下面的按钮。实验台会自动设好参数；然后请你亲手点播放或下一步来验证。',
        prepareLabel: '按挑战设好参数，去实验台验证',
        expectedOutcome: 'escaped',
        outcomeLabels: {
          settled: '平稳到底',
          oscillate: '来回震荡',
          escaped: '冲出山谷',
        },
        prepare: { lr: 0.9, momentum: 0 },
      },
    },
    formula: 'θ ← θ − η ∇L(θ)    动量：v ← βv + ∇L(θ),  θ ← θ − η v',
    python: `import numpy as np

def loss(xy):
    x, y = xy
    return 0.5 * (x ** 2 + 2.4 * y ** 2)

def grad(xy):
    x, y = xy
    return np.array([x, 2.4 * y])

xy = np.array([-3.2, 2.4])  # 起点
lr = 0.18                   # 学习率
beta = 0.6                  # 动量系数
velocity = np.zeros(2)

for step in range(25):
    g = grad(xy)
    velocity = beta * velocity + g
    xy = xy - lr * velocity
    print(f"{step:02d}  xy={xy.round(3)}  L={loss(xy):.4f}  |g|={np.linalg.norm(g):.3f}")
`,
    pythonNotes: [
      'loss 是椭圆碗：y 方向更陡，所以同样步长更容易在 y 上震荡。',
      'velocity 累积历史梯度，beta 越大惯性越强。',
      '把 lr 改成 0.9，观察损失是否不再单调下降。',
    ],
    quiz: [
      {
        id: 'gd-1',
        prompt: '梯度 ∇L 指向的是？',
        options: ['损失下降最快的方向', '损失上升最快的方向', '参数的随机扰动方向', '学习率本身'],
        answer: 1,
        explanation: '梯度指向函数上升最快的方向。梯度下降要减去梯度，才会朝损失更低处走。',
      },
      {
        id: 'gd-2',
        prompt: '学习率过大时，最常见的现象是？',
        options: ['损失立刻变成 0', '参数更新过猛，可能震荡或发散', '梯度自动变成 0', '动量失效，步长变小'],
        answer: 1,
        explanation: '步子迈过谷底后，下一步梯度反向且更大，轨迹会左右横跳，严重时损失越来越大。',
      },
      {
        id: 'gd-3',
        prompt: '动量在梯度下降里主要起什么作用？',
        options: ['把学习率固定为 1', '累积历史方向，减轻震荡并加速穿越平坦区', '直接计算全局最小值', '替代损失函数'],
        answer: 1,
        explanation: '动量把近期梯度做指数滑动平均，方向更稳，也更容易冲过狭长山谷。',
      },
    ],
  },
  {
    slug: 'knn',
    trackId: 'ml',
    index: 2,
    title: 'KNN 与决策边界',
    english: 'K-Nearest Neighbors',
    summary: '新住户搬来了。它不问公式，只问最近几户挂什么旗。旗多的那边，就是它的答案。',
    minutes: 16,
    intuition: [
      '村子里每户人家门口都插着旗。青绿一拨，朱红一拨。新住户站到地图上，先找离自己最近的几户。',
      '它问这几户：你们挂什么旗？哪边人多，它就跟哪边。问几户，这个数叫 K。这种办法叫 K 近邻。',
      'K=1 时，它只听最近那一户。旁边要是站着一个走错门的人，它也会跟着错。K 变大，投票更稳，细碎的弯也可能被抹平。量距离也有两种走法：直线过去，或者沿街拐弯。',
    ],
    mentalModel: '站在地图上，问最近的 K 户人家挂什么旗。旗多的那一类，就是答案。',
    teach: {
      storyTitle: '一座小村子',
      storyPanels: [
        { id: 'village', caption: '左边多挂青绿旗。右边多挂朱红旗。' },
        { id: 'newcomer', caption: '新住户搬来了。门口还空着，不知道挂哪一种。' },
        { id: 'ask', caption: '它去问最近的几户：你们挂的是什么旗？' },
        { id: 'vote', caption: '哪一种旗更多，它就跟哪一类。你拖动它，看投票怎么改颜色。' },
      ],
      analogyTitle: '问邻居挂什么旗',
      scrollyTitle: '从问路到投票',
      scrollySteps: [
        {
          id: 'store',
          title: '先把人家记住',
          body: '平时它几乎只记下每户的位置和旗色。真要判断时，才开始量距离。后来有人叫它懒惰学习。',
        },
        {
          id: 'distance',
          title: '先量谁更近',
          body: '直线距离叫欧氏距离。沿街拐弯叫曼哈顿距离。走法一换，最近的几户也可能换。',
        },
        {
          id: 'vote',
          title: '旗多的赢',
          body: '最近这几户里，哪种旗更多，新住户就挂哪种。两边一样多时，这个实验按约定偏向朱红旗。',
        },
        {
          id: 'k',
          title: '只问一户会跟着跑偏',
          body: 'K=1 时，边界贴着每一户。旁边一个走错门的人，就能把颜色拽过去。K 变大，颜色更整，细弯也可能没了。',
        },
      ],
      pitfall: 'K 不是越大越好。太大时，远处另一拨人家也会挤进来投票。门口那一小块颜色会被抹平。',
      challenge: {
        id: 'knn-predict-query',
        prompt: '新住户站在地图正中。问最近 3 户，走直线。它会挂哪一种旗？先猜。',
        options: [
          { id: 'class-a', label: 'A 类 · 青绿旗' },
          { id: 'class-b', label: 'B 类 · 朱红旗' },
          { id: 'tie', label: '无法判断，因为没有邻居' },
        ],
        answerId: 'class-b',
        explanation: '正中最近的 3 户里，1 户青绿、2 户朱红。朱红更多。',
        verifyHint: '先选一个答案。再点下面的按钮。实验台会把新住户放回正中，K 设成 3。你看连线和投票。',
        prepareLabel: '把新住户放到正中',
        expectedOutcome: 'class-b',
        outcomeLabels: {
          'class-a': 'A 类 · 青绿旗',
          'class-b': 'B 类 · 朱红旗',
        },
        prepare: { k: 3, metric: 'euclidean', qx: 0.5, qy: 0.52 },
      },
    },
    formula: 'ŷ = mode{ y_i | i ∈ N_K(x) }    d₂=√Σ(Δ)²    d₁=Σ|Δ|',
    python: `import numpy as np

def knn_predict(X, y, query, k=3, metric="euclidean"):
    diff = X - query
    if metric == "manhattan":
        dist = np.abs(diff).sum(axis=1)
    else:
        dist = np.sqrt((diff ** 2).sum(axis=1))
    idx = np.argsort(dist)[:k]
    votes = y[idx]
    return int(np.round(votes.mean())), idx, dist[idx]

# 两类二维点
X = np.array([[0.2, 0.3], [0.3, 0.25], [0.7, 0.8], [0.8, 0.7], [0.55, 0.45]])
y = np.array([0, 0, 1, 1, 0])
query = np.array([0.5, 0.5])
pred, neighbors, dist = knn_predict(X, y, query, k=3)
print("预测类别", pred)
print("邻居下标", neighbors, "距离", dist.round(3))
`,
    pythonNotes: [
      '先量距离，再挑出最近的 K 户。这就是全部步骤。',
      '两类时，把票数平均再四舍五入，就是多数说了算。',
      '把 metric 换成 manhattan，看最近的几户会不会换人。',
    ],
    quiz: [
      {
        id: 'knn-1',
        prompt: 'KNN 在训练阶段主要做什么？',
        options: ['迭代更新权重', '存储样本，几乎不显式拟合参数', '计算卷积核', '做反向传播'],
        answer: 1,
        explanation: '它平时只记住样本。真要判断时才开始算。所以有人叫它懒惰学习。',
      },
      {
        id: 'knn-2',
        prompt: '把 K 从 1 调到较大值，通常会怎样？',
        options: ['边界更碎、更容易过拟合', '边界更平滑，对噪声更不敏感', '距离度量失效', '只能处理一维数据'],
        answer: 1,
        explanation: '问的人多了，旁边一个走错门的人就不容易带偏。边界会更整。',
      },
      {
        id: 'knn-3',
        prompt: '曼哈顿距离与欧氏距离的差别是？',
        options: ['前者沿坐标轴累计绝对差，后者是直线距离', '前者只能用于文本', '后者不能用于二维', '两者永远给出相同邻居'],
        answer: 0,
        explanation: '曼哈顿距离是沿街走的 |Δx|+|Δy|。欧氏距离是直线。最近的几户可能因此换人。',
      },
    ],
  },
  {
    slug: 'kmeans',
    trackId: 'ml',
    index: 3,
    title: 'K-Means 聚类',
    english: 'K-Means Clustering',
    summary: '操场上先插几面旗。同学跑向最近的旗。旗再挪到队伍中间。来回几次，队伍就站稳了。',
    minutes: 16,
    intuition: [
      '没有人告诉你这些点该叫什么名字。你只看见操场上站着一堆同学。你想知道他们自然分成几堆。',
      '先插 K 面旗。哨响，每人跑向最近的旗。然后每面旗挪到自己队伍的中间。再跑，再挪。挪不动了，就停。这套办法叫 K-Means。',
      '旗一开始插哪儿，结果可能不一样。K 太大，一堆人会被拆开。K 太小，两堆人会被揉在一起。同学要是站成内外两圈，这办法常常按角度切开，不会老老实实分成内圈和外圈。',
    ],
    mentalModel: '操场上插 K 面旗。同学跑向最近的旗。旗再挪到队伍中间。重复几次，队伍就站稳了。',
    teach: {
      storyTitle: '操场分组',
      storyPanels: [
        { id: 'flags', caption: '体育老师先插下几面旗。一开始插哪儿，可以比较随意。' },
        { id: 'run', caption: '哨响。每个同学跑向离自己最近的那面旗。' },
        { id: 'move', caption: '旗再挪到自己队伍的中间。队伍形状跟着变。' },
        { id: 'repeat', caption: '跑、挪，重复几次，几乎不再动。你去播放这两步。再换成站成圆环的同学看看。' },
      ],
      analogyTitle: '操场上的旗',
      scrollyTitle: '跑旗，再挪旗',
      scrollySteps: [
        {
          id: 'init',
          title: '先插旗',
          body: 'K 是你事先说好的队伍数。旗一开始插的位置不同，最后分出来的队伍也可能不同。',
        },
        {
          id: 'assign',
          title: '跑向最近的旗',
          body: '每个同学站到当前最近的旗下面。这一步叫分配。',
        },
        {
          id: 'update',
          title: '旗挪到中间',
          body: '每面旗改站到自己队伍的平均位置。名字里的 Means，说的就是这个平均。',
        },
        {
          id: 'rings',
          title: '圆环常常分不好',
          body: '它按离旗远近切块，适合一团一团的人。内外两圈，往往被按角度切开，不会分成内圈和外圈。',
        },
      ],
      pitfall: '圆环被切开，多半不是程序坏了。这办法更适合一团一团的队伍。',
      challenge: {
        id: 'kmeans-predict-rings',
        prompt: '同学站成内外两圈。只插 2 面旗。队伍更可能怎么分？先猜。',
        options: [
          { id: 'inout', label: '分成内圈和外圈' },
          { id: 'angle', label: '按角度切成两块，内外圈被拆开' },
          { id: 'single', label: '所有同学站成一队' },
        ],
        answerId: 'angle',
        explanation: '它按离旗远近切。圆环这种站法，通常会被按角度切开。',
        verifyHint: '先选一个答案。再点下面的按钮。实验台会换成圆环，K 设成 2。你播放到队伍站稳，再看分组。',
        prepareLabel: '换成圆环，插两面旗',
        expectedOutcome: 'angle',
        outcomeLabels: {
          inout: '分成了内圈和外圈',
          angle: '按角度切开，内外圈被拆开',
        },
        prepare: { preset: 'rings', k: 2 },
      },
    },
    formula: 'assign: c_i = argmin_j ||x_i − μ_j||²    update: μ_j = mean{ x_i | c_i = j }',
    python: `import numpy as np

rng = np.random.default_rng(0)
X = np.vstack([
    rng.normal([0, 0], 0.35, size=(40, 2)),
    rng.normal([2.2, 2.0], 0.35, size=(40, 2)),
    rng.normal([0.2, 2.4], 0.35, size=(40, 2)),
])
k = 3
centers = X[rng.choice(len(X), size=k, replace=False)]

for step in range(12):
    dist = ((X[:, None, :] - centers[None, :, :]) ** 2).sum(axis=2)
    labels = dist.argmin(axis=1)
    new_centers = np.vstack([X[labels == j].mean(axis=0) for j in range(k)])
    shift = np.linalg.norm(new_centers - centers)
    centers = new_centers
    print(f"step {step}: 中心移动 {shift:.4f}")
    if shift < 1e-4:
        break
`,
    pythonNotes: [
      'dist 用广播一次算出每个点到每个中心的平方距离。',
      '更新中心时取簇内均值，这正是“Means”的来源。',
      'shift 足够小就停止，说明分配几乎不再变化。',
    ],
    quiz: [
      {
        id: 'km-1',
        prompt: 'K-Means 每一轮的两个核心步骤是？',
        options: ['前向传播与反向传播', '分配样本到最近中心，再把中心更新为簇均值', '随机森林投票', '计算注意力分数'],
        answer: 1,
        explanation: '先让同学站队，再把旗挪到中间。两步轮流做，直到旗几乎不再动。',
      },
      {
        id: 'km-2',
        prompt: '为什么圆环数据上 K-Means 常常失败？',
        options: ['它不能处理二维点', '它按到中心的距离划分，难以切开非凸的环形结构', '它必须有标签', '它只能用曼哈顿距离'],
        answer: 1,
        explanation: '它按离中心远近切块，适合一团一团的人。圆环的内外圈常常被切开。',
      },
      {
        id: 'km-3',
        prompt: 'K 选得过大时，常见结果是？',
        options: ['所有点变成一类', '本来紧密的一簇被拆成多块', '损失变成负数', '距离不再可计算'],
        answer: 1,
        explanation: 'K 是你事先说好的队伍数。太大时，它仍会插那么多面旗，一堆人就被拆开。',
      },
    ],
  },
]
