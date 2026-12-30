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
    summary: '不训练显式公式，只问“离我最近的 K 个邻居多数属于哪一类”。改 K、改距离，边界会立刻变形。',
    minutes: 16,
    intuition: [
      'K 近邻是一种“懒惰学习”：训练阶段几乎只是把样本存下来。预测时，计算查询点到所有样本的距离，取出最近的 K 个，投票决定类别。',
      'K=1 时边界非常贴合局部噪声，容易过拟合；K 变大后投票更平滑，边界更稳，但也可能把细小结构抹掉。距离度量也会改写“谁算近”：欧氏距离看直线距离，曼哈顿距离看沿坐标轴走的折线距离。',
      '决策边界就是平面上“投票结果刚好翻转”的那些位置。把整张平面涂上颜色，你能直观看到分类器如何划分空间。',
    ],
    mentalModel: '站在地图上问周围最近的 K 户人家挂的是什么旗。旗多的那一类，就是你的预测。',
    teach: {
      storyTitle: '先看一座小村子',
      storyPanels: [
        { id: 'village', caption: '地图上住着两拨人家：左边多挂青绿旗，右边多挂朱红旗。' },
        { id: 'newcomer', caption: '新住户搬来了，还没决定挂哪一种旗。' },
        { id: 'ask', caption: '它去问最近的 K 户邻居：你们挂的是什么旗？' },
        { id: 'vote', caption: '哪一种旗更多，新住户就跟哪一类。本课要亲手拖动新住户，看投票如何改写边界。' },
      ],
      analogyTitle: '生活类比 · 问邻居挂什么旗',
      scrollyTitle: '分步看懂近邻投票',
      scrollySteps: [
        {
          id: 'store',
          title: '训练几乎只是把样本存下来',
          body: 'KNN 是懒惰学习：平时记住每户人家的位置和旗色，预测时才开始计算。',
        },
        {
          id: 'distance',
          title: '先量距离，再找出最近的 K 户',
          body: '欧氏距离看直线，曼哈顿距离看沿街走的折线。度量一换，谁算近邻也可能换。',
        },
        {
          id: 'vote',
          title: '少数服从多数',
          body: '最近 K 户里哪种旗更多，新住户就被判成哪一类。平票时本实验按约定偏向 B 类。',
        },
        {
          id: 'k',
          title: 'K 太小会跟着噪声跑',
          body: 'K=1 时边界贴着每一户人家，容易过拟合；K 变大后投票更平滑，细碎结构也可能被抹掉。',
        },
      ],
      pitfall: 'K 不是越大越好。太大时，远处另一类的人家也会挤进投票，局部边界会被抹平。',
      challenge: {
        id: 'knn-predict-query',
        prompt: '先猜后看：新住户站在地图正中、K=3、用欧氏距离时，它会被分到哪一类？',
        options: [
          { id: 'class-a', label: 'A 类 · 青绿旗' },
          { id: 'class-b', label: 'B 类 · 朱红旗' },
          { id: 'tie', label: '无法判断，因为没有邻居' },
        ],
        answerId: 'class-b',
        explanation: '默认样本里，地图中心最近的 3 户是 1 户青绿旗、2 户朱红旗，多数表决为 B 类。',
        verifyHint: '先选出预测，再点下面的按钮。实验台会把查询点放回中心并设 K=3，请你看邻居连线和投票结果。',
        prepareLabel: '按挑战放好新住户，去看投票',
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
      '先算距离，再 argsort 取前 K 个，这就是 KNN 的全部核心。',
      '二分类时用均值再四舍五入，等价于多数表决。',
      '把 metric 换成 manhattan，观察邻居是否变化。',
    ],
    quiz: [
      {
        id: 'knn-1',
        prompt: 'KNN 在训练阶段主要做什么？',
        options: ['迭代更新权重', '存储样本，几乎不显式拟合参数', '计算卷积核', '做反向传播'],
        answer: 1,
        explanation: 'KNN 把计算推迟到预测时，所以也叫懒惰学习。',
      },
      {
        id: 'knn-2',
        prompt: '把 K 从 1 调到较大值，通常会怎样？',
        options: ['边界更碎、更容易过拟合', '边界更平滑，对噪声更不敏感', '距离度量失效', '只能处理一维数据'],
        answer: 1,
        explanation: '更大的 K 让更多邻居参与投票，局部噪声被平均掉，边界更平滑。',
      },
      {
        id: 'knn-3',
        prompt: '曼哈顿距离与欧氏距离的差别是？',
        options: ['前者沿坐标轴累计绝对差，后者是直线距离', '前者只能用于文本', '后者不能用于二维', '两者永远给出相同邻居'],
        answer: 0,
        explanation: '曼哈顿距离是 |Δx|+|Δy|，欧氏距离是 √(Δx²+Δy²)，近邻集合可能因此改变。',
      },
    ],
  },
  {
    slug: 'kmeans',
    trackId: 'ml',
    index: 3,
    title: 'K-Means 聚类',
    english: 'K-Means Clustering',
    summary: '没有标签时，反复做两件事：把点分给最近的中心，再把中心移到簇的平均位置，直到不再变化。',
    minutes: 16,
    intuition: [
      '聚类要回答的是：这些点自然分成几堆？K-Means 先放下 K 个中心点，再让每个样本加入最近的中心。分完后，每个中心跳到自己簇的均值位置。这两步交替进行，簇内平方距离会不断下降。',
      '初始化会影响结果。中心如果一开始挤在一起，可能收敛到较差的划分。K 选大了会把一堆硬拆开，选小了会把不同结构揉在一起。',
      'K-Means 假设簇大致是凸的、大小相近。像圆环这种结构，它往往切不好——这不是实现 bug，而是算法假设本身的限制。',
    ],
    mentalModel: '操场上放 K 面旗。同学们跑向最近的旗，然后每面旗移到自己队伍的中心。重复几次，队伍就稳定了。',
    teach: {
      storyTitle: '先看一场操场分组',
      storyPanels: [
        { id: 'flags', caption: '体育老师在操场上插下 K 面旗，位置一开始可以是随意的。' },
        { id: 'run', caption: '哨声一响，每位同学跑向离自己最近的那面旗。' },
        { id: 'move', caption: '每面旗再被挪到自己队伍的中心。队伍形状立刻变了。' },
        { id: 'repeat', caption: '跑旗、移旗，重复几次后几乎不再变化。本课要亲手播放这两步，并试试圆环同学会怎样被切开。' },
      ],
      analogyTitle: '生活类比 · 操场上的 K 面旗',
      scrollyTitle: '分步看懂聚类迭代',
      scrollySteps: [
        {
          id: 'init',
          title: '先放下 K 面旗',
          body: 'K 是你事先指定的队伍数。初始旗的位置不同，最后分出来的队伍也可能不同。',
        },
        {
          id: 'assign',
          title: '同学跑向最近的旗',
          body: '每个样本被分给当前最近的中心。这一步叫分配。',
        },
        {
          id: 'update',
          title: '旗移到队伍中心',
          body: '每个中心改成自己簇里所有点的平均位置。这就是名字里 Means 的来源。',
        },
        {
          id: 'rings',
          title: '圆环队伍常常分不好',
          body: 'K-Means 按到中心的距离切块，适合团状队伍。内外两圈的圆环，往往会被按角度切开，而不是分成内圈和外圈。',
        },
      ],
      pitfall: '圆环数据上看到内外圈被切开，通常不是程序坏了，而是算法假设更适合团状簇。',
      challenge: {
        id: 'kmeans-predict-rings',
        prompt: '先猜后看：圆环数据、K=2 时，K-Means 更可能怎样分组？',
        options: [
          { id: 'inout', label: '分成内圈和外圈' },
          { id: 'angle', label: '按角度切成两块，内外圈被拆开' },
          { id: 'single', label: '所有同学站成一队' },
        ],
        answerId: 'angle',
        explanation: 'K-Means 用到中心的距离划分平面，圆环这种非凸结构通常会被按角度切开。',
        verifyHint: '先选出预测，再点下面的按钮。实验台会换成圆环数据并设 K=2，请你播放到收敛后观察分组。',
        prepareLabel: '按挑战换成圆环数据',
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
        explanation: 'Assign 与 Update 交替进行，直到中心几乎不再移动。',
      },
      {
        id: 'km-2',
        prompt: '为什么圆环数据上 K-Means 常常失败？',
        options: ['它不能处理二维点', '它按到中心的距离划分，难以切开非凸的环形结构', '它必须有标签', '它只能用曼哈顿距离'],
        answer: 1,
        explanation: 'K-Means 的 Voronoi 划分更适合团状簇，圆环的内外圈会被错误切开。',
      },
      {
        id: 'km-3',
        prompt: 'K 选得过大时，常见结果是？',
        options: ['所有点变成一类', '本来紧密的一簇被拆成多块', '损失变成负数', '距离不再可计算'],
        answer: 1,
        explanation: 'K 是你事先指定的簇数。过大时算法仍会给出 K 个中心，从而过度分割。',
      },
    ],
  },
]
