import type { Lesson } from '../../types.ts'

export const dlLessons: Lesson[] = [
  {
    slug: 'backprop',
    trackId: 'dl',
    index: 4,
    title: '反向传播计算图',
    english: 'Backpropagation',
    summary: '先从左到右把数算出来。再从损失往回问：这块积木动一点，塔顶晃多少。',
    minutes: 20,
    intuition: [
      '桌上摆着积木。输入和权重先乘、再加，挤一下，得到这次的猜测。拿猜测和目标比，差多少就是损失。从左算到右，这一趟叫前向。',
      '然后从损失往回走。问每一块积木：你抬高一点，损失会变多少？一段一段的局部变化乘起来，就是这个参数的梯度。这个乘法叫链式法则。',
      '每个节点记下两样东西：刚才算出的数，以及损失对它有多敏感。本课只算梯度，不改权重。改完滑块，重新走一遍就行。',
    ],
    mentalModel: '先把积木一块块搭到塔顶。再从塔顶往回问：这块积木抬高一点，塔顶晃多少。',
    formula: '∂L/∂w = (∂L/∂a) · (∂a/∂z) · (∂z/∂w)',
    python: `import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

x1, x2, y = 0.8, -0.4, 1.0
w1, w2, b = 0.5, -0.3, 0.1

# 前向
z = w1 * x1 + w2 * x2 + b
a = sigmoid(z)
loss = 0.5 * (a - y) ** 2
print("前向 z, a, L =", round(z, 4), round(a, 4), round(loss, 4))

# 反向：链式法则
dL_da = a - y
da_dz = a * (1 - a)
dL_dz = dL_da * da_dz
grads = {
    "w1": dL_dz * x1,
    "w2": dL_dz * x2,
    "b": dL_dz,
    "x1": dL_dz * w1,
    "x2": dL_dz * w2,
}
print("全局梯度", {k: round(v, 4) for k, v in grads.items()})
`,
    pythonNotes: [
      'sigmoid 挤完之后，局部变化是 a(1-a)。只看前向算出来的 a。',
      'dL_dz 是回到加法那一步的公共梯度。后面再分给每个输入和权重。',
      '权重梯度等于 dL_dz 乘上对应输入。输入越大，这块权重越敏感。这段代码只打印梯度，不改权重。',
    ],
    quiz: [
      {
        id: 'bp-1',
        prompt: '从损失往回算梯度，靠的是哪一招？',
        options: ['贝叶斯定理', '链式法则', '傅里叶变换', '主成分分析'],
        answer: 1,
        explanation: '一段一段的局部变化要乘起来。这一招叫链式法则。',
      },
      {
        id: 'bp-2',
        prompt: '前向这一趟，主要算出什么？',
        options: ['每个参数的梯度', '计算图中各节点的数值和最终损失', '最优学习率', '数据集的标签'],
        answer: 1,
        explanation: '前向只负责把中间值和损失算出来。梯度要等往回走的时候才出现。',
      },
      {
        id: 'bp-3',
        prompt: '如果路上某一段局部变化接近 0，往回传的梯度会怎样？',
        options: ['被放大', '被削弱，下游参数几乎收不到学习信号', '自动变成学习率', '只影响前向数值，不影响梯度'],
        answer: 1,
        explanation: '链式法则是连乘。某一段接近 0，整条路上的梯度都会变小。',
      },
    ],
  },
  {
    slug: 'convolution',
    trackId: 'dl',
    index: 5,
    title: 'CNN 卷积核滑窗',
    english: '2D Convolution',
    summary: '一个小窗口在图像上滑动，每次做逐元素相乘再求和，得到输出特征图上的一个格子。',
    minutes: 18,
    intuition: [
      '卷积核是一张很小的权重表，比如 3×3。它盖在输入矩阵的某个位置上，对应格子相乘后全部加起来，就得到输出的一个像素。窗口向右、向下滑动，整张特征图就被填满。',
      '不同的核会抽出不同模式：边缘核对比左右或上下差异，锐化核突出中心，模糊核做局部平均。所以卷积层学的其实是“什么样的局部图案值得被点亮”。',
      'padding 在四周补边，避免图像越卷越小；stride 是窗口每次跳几格，步子越大，输出越小、看得越粗。',
    ],
    mentalModel: '拿一块印章在纸上盖章。印章花纹固定，盖到哪里，就在哪里留下一个响应值。',
    formula: 'Y[i,j] = Σ_u Σ_v X[i·s+u, j·s+v] · K[u,v]',
    python: `import numpy as np

def conv2d(x, kernel, stride=1, padding=0):
    if padding:
        x = np.pad(x, padding)
    kh, kw = kernel.shape
    oh = (x.shape[0] - kh) // stride + 1
    ow = (x.shape[1] - kw) // stride + 1
    y = np.zeros((oh, ow))
    for i in range(oh):
        for j in range(ow):
            patch = x[i*stride:i*stride+kh, j*stride:j*stride+kw]
            y[i, j] = np.sum(patch * kernel)  # 逐元素乘再求和
    return y

image = np.array([
    [1, 2, 0, 1, 3, 2],
    [0, 1, 3, 2, 1, 0],
    [2, 2, 1, 0, 1, 3],
    [1, 0, 2, 3, 2, 1],
    [0, 1, 1, 2, 0, 2],
    [3, 2, 0, 1, 1, 0],
], dtype=float)
edge = np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=float)
print(conv2d(image, edge, stride=1, padding=0))
`,
    pythonNotes: [
      'patch * kernel 是对应位置相乘，sum 把 9 个乘积收成一个输出。',
      'padding 改变的是输入尺寸，stride 改变的是窗口跳跃。',
      '把 edge 换成全 1/9，就变成均值模糊。',
    ],
    quiz: [
      {
        id: 'cv-1',
        prompt: '卷积输出的一个格子，是怎么算出来的？',
        options: ['窗口内最大值', '窗口与核逐元素相乘后求和', '整张图的平均值', '随机采样一个像素'],
        answer: 1,
        explanation: '这就是互相关/卷积的基本运算：局部加权求和。',
      },
      {
        id: 'cv-2',
        prompt: '把 stride 从 1 改成 2，输出特征图通常会？',
        options: ['变得更大', '变得更小', '数值全部变成 0', '通道数自动加倍'],
        answer: 1,
        explanation: '窗口跳得更远，能放下的窗口数量变少，空间尺寸下降。',
      },
      {
        id: 'cv-3',
        prompt: 'padding 的主要作用是？',
        options: ['提高学习率', '在边缘补值，控制输出尺寸并保留边界信息', '替代激活函数', '把卷积变成全连接'],
        answer: 1,
        explanation: '补边后，角落像素也能被窗口覆盖，输出不必急剧缩小。',
      },
    ],
  },
  {
    slug: 'activations',
    trackId: 'dl',
    index: 6,
    title: '激活函数与梯度消失',
    english: 'Activations & Vanishing Gradients',
    summary: '激活函数给网络带来非线性；它的导数又决定梯度能不能穿过很多层。拖动 x、加深网络，对比会非常明显。',
    minutes: 18,
    intuition: [
      '如果每层只做线性变换，叠再多层仍是线性模型。激活函数把输出弯折或截断，网络才能拟合复杂边界。Sigmoid 把值压到 (0,1)，Tanh 压到 (-1,1)，ReLU 则是“负半轴关掉，正半轴照传”。',
      '训练时真正要紧的是导数。Sigmoid 在两端非常平坦，导数接近 0；很多层连乘之后，梯度会迅速消失，前面的层几乎学不动。ReLU 在正半轴导数为 1，梯度更容易保持健康。',
      'Leaky ReLU 给负半轴留一条小缝，减轻“神经元死掉”。GELU 则是平滑门控，现代 Transformer 里很常见。看 f(x) 和 f′(x) 两条曲线，比背公式更快建立直觉。',
    ],
    mentalModel: '激活像一道道闸门。闸门太平，后面的推力传不回去；闸门在工作区保持打开，信号才能一层层回到前面。',
    formula: 'σ(x)=1/(1+e^{-x})    ReLU(x)=max(0,x)    深层梯度 ≈ Π f′(z_l)',
    python: `import numpy as np

def sigmoid(x):
    return 1 / (1 + np.exp(-x))

def d_sigmoid(x):
    s = sigmoid(x)
    return s * (1 - s)

def relu(x):
    return np.maximum(0, x)

def d_relu(x):
    return (x > 0).astype(float)

x = 0.0
print("sigmoid", sigmoid(x), "导数", d_sigmoid(x))
print("relu", relu(x), "导数", d_relu(np.array([x]))[0])

# 模拟 12 层：假设每层激活前的值都落在饱和区附近
depth = 12
grad_sig = 1.0
grad_relu = 1.0
for _ in range(depth):
    grad_sig *= d_sigmoid(2.5)  # 饱和区，导数很小
    grad_relu *= 1.0            # 正半轴
print("深层后 sigmoid 梯度", grad_sig)
print("深层后 relu 梯度", grad_relu)
`,
    pythonNotes: [
      'Sigmoid 导数最大只有 0.25，层数一多连乘会迅速变小。',
      'ReLU 在正区间导数为 1，连乘后仍能保持量级。',
      '把 depth 改成 20，对比会更夸张。',
    ],
    quiz: [
      {
        id: 'act-1',
        prompt: '深层网络必须使用非线性激活，主要因为？',
        options: ['否则多层线性变换仍等价于一层线性变换', '否则无法存储权重', '否则不能使用 GPU', '否则损失函数不可写'],
        answer: 0,
        explanation: '线性函数的复合仍是线性的，激活函数才让网络具备弯曲的表达能力。',
      },
      {
        id: 'act-2',
        prompt: 'Sigmoid 容易造成梯度消失，是因为？',
        options: ['它的输出没有上界', '两端饱和区导数接近 0，多层连乘后梯度极小', '它不能求导', '它只用于回归'],
        answer: 1,
        explanation: '饱和区又平又滑，局部导数很小，反向传播时信号被层层削弱。',
      },
      {
        id: 'act-3',
        prompt: 'ReLU 相对 Sigmoid 的一个训练优势是？',
        options: ['输出一定在 0 到 1', '正半轴导数为 1，梯度更容易保持', '永远不会出现死神经元', '不需要学习率'],
        answer: 1,
        explanation: '正区间导数恒为 1，有助于缓解梯度消失；但负区间可能让神经元不再激活。',
      },
    ],
  },
]
