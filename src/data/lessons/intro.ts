import type { Lesson } from '../../types.ts'

export const introLessons: Lesson[] = [
  {
    slug: 'ai-family',
    trackId: 'intro',
    index: 13,
    title: 'AI、机器学习、深度学习与大模型',
    english: 'AI, ML, DL and LLMs',
    summary: '用套娃分清四层关系：人工智能最大，机器学习在里面，深度学习更靠里，大模型是深度学习中专门吃海量文本的一大块。',
    minutes: 14,
    intuition: [
      '人工智能（AI）是最大的圈：凡是让机器表现出“聪明行为”的方法都算，包括手写规则的专家系统。它不一定要从数据里学。',
      '机器学习（ML）是 AI 里面的一圈：不把规则一条条写死，而是给例子，让程序自己找规律。线性回归、垃圾邮件过滤都属于这一圈。',
      '深度学习（DL）是机器学习里用多层神经网络的那一块。人脸识别、语音识别常常落在这里。大模型（LLM）又是深度学习里专门处理语言、参数量特别大的一支，比如聊天助手。',
    ],
    mentalModel: '像俄罗斯套娃：打开 AI，里面是机器学习；再打开，里面是深度学习；大模型是深度学习里一块很大的娃娃，但并不是全部深度学习。',
    teach: {
      storyTitle: '先看一套套娃',
      storyPanels: [
        { id: 'outer', caption: '桌上有一个大娃娃，名字叫人工智能。只要机器表现出聪明行为，都先放进这个圈。' },
        { id: 'ml', caption: '打开大娃娃，里面有一个叫机器学习的娃娃：它靠例子学规律，而不是靠人事先写死每一条规则。' },
        { id: 'dl', caption: '再打开，是深度学习。它用多层网络自己组合特征，人脸识别常常住在这里。' },
        { id: 'llm', caption: '最里面一块写着大模型。聊天助手属于这里，但图像识别的卷积网络通常不是大模型。本课要亲手把案例放回正确的圈。' },
      ],
      analogyTitle: '生活类比 · 俄罗斯套娃',
      scrollyTitle: '分步看懂四层关系',
      scrollySteps: [
        {
          id: 'ai',
          title: 'AI 是最外圈',
          body: '路径规划、规则专家系统都可以是 AI。它们聪明，但不一定从数据里学习。',
        },
        {
          id: 'ml',
          title: '机器学习靠例子',
          body: '垃圾邮件过滤会看许多封邮件，自己总结哪些词更像垃圾邮件。这是机器学习，还不必是深度学习。',
        },
        {
          id: 'dl',
          title: '深度学习是多层网络',
          body: '人脸识别常用卷积网络一层层提取边缘、部件和整脸。它属于深度学习，也属于机器学习和 AI。',
        },
        {
          id: 'llm',
          title: '大模型是深度学习里的语言巨兽',
          body: '聊天助手通常是大模型：参数很多，主要吃文本。它仍住在深度学习、机器学习和 AI 的圈里，只是更靠内。',
        },
      ],
      pitfall: '不要把“会聊天”当成全部 AI。很多有用的系统是规则或传统机器学习，并不需要大模型。',
      challenge: {
        id: 'ai-family-predict-chat',
        prompt: '先猜后看：聊天助手应该放进哪一层最贴切？',
        options: [
          { id: 'ai-only', label: '只算人工智能，不算机器学习' },
          { id: 'ml-not-dl', label: '算机器学习，但不是深度学习' },
          { id: 'llm', label: '深度学习里的大模型' },
        ],
        answerId: 'llm',
        explanation: '聊天助手通常是大模型：它属于深度学习，也因此属于机器学习和 AI。',
        verifyHint: '先选出预测，再点下面的按钮。实验台会把“聊天助手”这张卡片准备好，请你亲手把它放进正确的圈。',
        prepareLabel: '按挑战准备聊天助手卡片',
        expectedOutcome: 'llm',
        outcomeLabels: {
          'ai-only': '放进了只属于人工智能的外圈',
          'ml-not-dl': '放进了机器学习但非深度学习',
          dl: '放进了深度学习，但没放到大模型',
          llm: '放进了大模型',
        },
        prepare: { cardId: 'chat' },
      },
    },
    formula: 'LLM ⊂ 深度学习 ⊂ 机器学习 ⊂ 人工智能',
    python: `# 教学用归类表：只演示集合关系，不是真实模型。
cases = [
    ("规则专家系统", "ai"),
    ("垃圾邮件过滤", "ml"),
    ("人脸识别网络", "dl"),
    ("聊天助手", "llm"),
]

rank = {"ai": 0, "ml": 1, "dl": 2, "llm": 3}

def belongs(label, circle):
    return rank[label] >= rank[circle]

for name, label in cases:
    print(name, "属于机器学习?", belongs(label, "ml"))
`,
    pythonNotes: [
      'rank 越大，圈越靠里。大模型同时属于外面所有圈。',
      'belongs(label, "ml") 用来问：这个案例算不算机器学习。',
      '这只是教学标签，不会调用任何真实大模型。',
    ],
    quiz: [
      {
        id: 'ai-family-1',
        prompt: '下面哪一句最准确？',
        options: [
          '大模型等于全部人工智能',
          '深度学习是机器学习的一种，机器学习是人工智能的一种',
          '机器学习必须使用神经网络',
          '人工智能只能靠手写规则',
        ],
        answer: 1,
        explanation: '四层是包含关系：大模型 ⊂ 深度学习 ⊂ 机器学习 ⊂ 人工智能。',
      },
      {
        id: 'ai-family-2',
        prompt: '垃圾邮件过滤更常见的归类是？',
        options: ['只属于大模型', '机器学习，但不一定是深度学习', '只属于计算机图形学', '不属于人工智能'],
        answer: 1,
        explanation: '传统垃圾邮件过滤常用词频等特征，属于机器学习，不必是深度网络。',
      },
      {
        id: 'ai-family-3',
        prompt: '人脸识别卷积网络通常位于哪一层？',
        options: ['只在人工智能外圈、与机器学习无关', '深度学习', '只能算数据库系统', '只算提示词工程'],
        answer: 1,
        explanation: '卷积网络是深度学习方法，因此也属于机器学习和人工智能。',
      },
    ],
  },
  {
    slug: 'features-labels',
    trackId: 'intro',
    index: 14,
    title: '数据、特征与标签',
    english: 'Data, Features and Labels',
    summary: '机器从例子里学习：一张水果卡片是一条数据，颜色和形状是特征，名字是标签。特征选得不同，分类对错会立刻变化。',
    minutes: 14,
    intuition: [
      '数据是一条条例子。看图识水果时，每一张卡片就是一条数据。',
      '特征是你允许机器看见的线索，比如颜色、形状、大小。标签是你希望它猜出来的答案，比如“柠檬”或“香蕉”。',
      '如果只给颜色，黄色的柠檬和香蕉会搅在一起；把形状也给它，长条和圆就能分开。特征不够，再聪明的规则也会认错。',
    ],
    mentalModel: '像给小朋友看图识水果：你指出“黄的、长的”这些线索，再告诉他名字。线索选错，名字就会猜错。',
    teach: {
      storyTitle: '先看一筐水果',
      storyPanels: [
        { id: 'basket', caption: '桌上有苹果、香蕉、柠檬。每张卡片都是一条数据。' },
        { id: 'feature', caption: '颜色、形状、大小是特征。它们是机器被允许看见的线索。' },
        { id: 'label', caption: '卡片背面的名字是标签。学习，就是根据特征去猜标签。' },
        { id: 'ask', caption: '如果只许看颜色，黄柠檬和黄香蕉还能分开吗？本课要亲手勾选特征，看对错如何变化。' },
      ],
      analogyTitle: '生活类比 · 看图识水果',
      scrollyTitle: '分步看懂数据三件套',
      scrollySteps: [
        {
          id: 'data',
          title: '一张卡片就是一条数据',
          body: '苹果、香蕉、柠檬各是一条例子。没有例子，机器学习无从学起。',
        },
        {
          id: 'feature',
          title: '特征是看得见的线索',
          body: '颜色、形状、大小都可以当特征。你勾选哪些，机器就只能用哪些。',
        },
        {
          id: 'label',
          title: '标签是要猜的答案',
          body: '名字“柠檬”是标签。训练时把特征和标签成对给模型；考试时只给特征，让它猜标签。',
        },
        {
          id: 'choice',
          title: '特征不够就会认错',
          body: '只看颜色时，黄柠檬容易被叫成香蕉。加上形状后，长条和圆形就能分开。',
        },
      ],
      pitfall: '标签不是特征。不要把“名字”也勾进输入，否则等于考试时偷看答案。',
      challenge: {
        id: 'features-predict-color',
        prompt: '先猜后看：如果只允许看颜色，黄色柠檬最容易被认成什么？',
        options: [
          { id: 'lemon', label: '仍然能稳定认成柠檬' },
          { id: 'banana', label: '容易和香蕉搅在一起' },
          { id: 'apple', label: '会被认成红苹果' },
        ],
        answerId: 'banana',
        explanation: '柠檬和香蕉都是黄色。只看颜色时，模型分不清它们。',
        verifyHint: '先选出预测，再点下面的按钮。实验台会只勾选颜色，请你看柠檬卡片的分类结果。',
        prepareLabel: '按挑战只打开颜色特征',
        expectedOutcome: 'confused',
        outcomeLabels: {
          confused: '只看颜色时，柠檬被认错了',
          separated: '加上形状后，柠檬被认对了',
        },
        prepare: { color: true, shape: false, size: false },
      },
    },
    formula: '一条样本：(特征 x, 标签 y)    预测：ŷ = f(x)',
    python: `fruits = [
    {"name": "苹果", "color": "红", "shape": "圆"},
    {"name": "香蕉", "color": "黄", "shape": "长"},
    {"name": "柠檬", "color": "黄", "shape": "圆"},
]

def predict(card, use_color, use_shape):
    votes = []
    for fruit in fruits:
        same = True
        if use_color and fruit["color"] != card["color"]:
            same = False
        if use_shape and fruit["shape"] != card["shape"]:
            same = False
        if same:
            votes.append(fruit["name"])
    return votes[0] if votes else "不确定"

query = {"color": "黄", "shape": "圆"}
print("只看颜色", predict(query, True, False))
print("颜色+形状", predict(query, True, True))
`,
    pythonNotes: [
      'query 模拟一张只露出特征的柠檬卡片。',
      '只看颜色时，黄色水果会投出不止一个名字。',
      '把形状也打开后，圆 + 黄就能对上柠檬。',
    ],
    quiz: [
      {
        id: 'features-1',
        prompt: '在看图识水果里，“黄色、长条”扮演什么角色？',
        options: ['标签', '特征', '损失函数', '学习率'],
        answer: 1,
        explanation: '颜色和形状是输入线索，也就是特征；“香蕉”这个名字才是标签。',
      },
      {
        id: 'features-2',
        prompt: '标签是指？',
        options: ['机器要预测的答案', '学习率大小', '画布的像素', '随机噪声'],
        answer: 0,
        explanation: '标签是监督学习里的正确答案，例如水果名字。',
      },
      {
        id: 'features-3',
        prompt: '为什么只给颜色时，柠檬容易认错？',
        options: ['因为柠檬没有颜色', '因为香蕉也是黄色，颜色这个特征不够区分', '因为必须使用大模型', '因为标签就是颜色'],
        answer: 1,
        explanation: '不同类别如果在所选特征上完全一样，分类器就无法把它们分开。',
      },
    ],
  },
  {
    slug: 'rules-overfit',
    trackId: 'intro',
    index: 15,
    title: '规则、学习与过拟合',
    english: 'Rules, Learning and Overfitting',
    summary: '手写规则像按说明书做事；机器学习从例子里总结。模型太爱背题时，练习全对，新题却更容易错，这就是过拟合。',
    minutes: 16,
    intuition: [
      '规则系统把“如果…就…”写死。它清楚、可控，但遇到没写过的情况就容易卡住。机器学习则从例子里调整自己，去应付没见过的新题。',
      '训练误差衡量练习题做得怎样，测试误差衡量新题做得怎样。真正学会，是新题也还能做对。',
      '模型太简单会欠拟合：练习和新题都差。模型复杂到能把每个训练点都记住时，训练误差继续下降，测试误差却可能掉头向上。这就是过拟合，像死背答案却不会变通。',
    ],
    mentalModel: '死背题的同学平时练习满分，换一套新题就不会。真学会的人抓住规律，新题也能做。',
    teach: {
      storyTitle: '先看两种复习方法',
      storyPanels: [
        { id: 'rule', caption: '第一种办法：把每道题的答案写成规则。题目稍稍一变，规则就可能失效。' },
        { id: 'learn', caption: '第二种办法：做很多例题，总结规律。没见过的新题，也试着用规律去解。' },
        { id: 'memorize', caption: '如果模型把练习题的噪声也背下来，训练分数会很好看。' },
        { id: 'exam', caption: '可一到新题考试，死记硬背就会露馅。本课要拖动复杂度，亲眼看两条误差曲线。' },
      ],
      analogyTitle: '生活类比 · 死背题与真学会',
      scrollyTitle: '分步看懂过拟合',
      scrollySteps: [
        {
          id: 'rules',
          title: '规则靠人事先写清',
          body: '规则适合边界清楚的任务。情况一多，规则会又长又脆。',
        },
        {
          id: 'learn',
          title: '学习靠例子调整',
          body: '机器学习不把每条规则写死，而是根据训练数据改参数，希望抓住可推广的规律。',
        },
        {
          id: 'under',
          title: '太简单会欠拟合',
          body: '复杂度很低时，模型连练习题的主要趋势都抓不住，训练误差和测试误差都偏高。',
        },
        {
          id: 'over',
          title: '太复杂会过拟合',
          body: '复杂度拉满时，曲线穿过几乎每一个训练点，训练误差接近 0，新题误差反而升高。',
        },
      ],
      pitfall: '训练误差很低不等于学会了。一定要看模型在没见过的新题上表现如何。',
      challenge: {
        id: 'overfit-predict-high',
        prompt: '先猜后看：把模型复杂度拉到最高时，新题误差通常会怎样？',
        options: [
          { id: 'down', label: '和新题误差一起降到最低' },
          { id: 'flat', label: '新题误差保持不变' },
          { id: 'up', label: '训练误差很低，但新题误差升高' },
        ],
        answerId: 'up',
        explanation: '复杂度过高时，模型容易记住训练噪声，新题误差会上升，这就是过拟合。',
        verifyHint: '先选出预测，再点下面的按钮。实验台会把复杂度拉到最高，请你对照训练误差和新题误差。',
        prepareLabel: '按挑战把复杂度拉到最高',
        expectedOutcome: 'overfit',
        outcomeLabels: {
          underfit: '复杂度偏低，两边误差都还高',
          sweet: '复杂度适中，新题误差较低',
          overfit: '训练误差很低，新题误差升高',
        },
        prepare: { degree: 9 },
      },
    },
    formula: '训练误差 ↓ 并不保证 测试误差 ↓    过拟合：训练很好，新题变差',
    python: `import numpy as np

rng = np.random.default_rng(0)
x_train = np.linspace(-1, 1, 9)
y_train = np.sin(3 * x_train) + rng.normal(0, 0.12, size=x_train.shape)
x_test = np.linspace(-0.9, 0.9, 8)
y_test = np.sin(3 * x_test)

def mse(y, yhat):
    return float(np.mean((y - yhat) ** 2))

for degree in (1, 3, 9):
    coef = np.polyfit(x_train, y_train, degree)
    train_err = mse(y_train, np.polyval(coef, x_train))
    test_err = mse(y_test, np.polyval(coef, x_test))
    print(degree, "train", round(train_err, 3), "test", round(test_err, 3))
`,
    pythonNotes: [
      'degree 就是模型复杂度。1 接近直线，9 几乎能穿过每个训练点。',
      'polyfit 只是教学用的多项式拟合，用来对比训练误差和测试误差。',
      '观察 degree=9 时，训练误差很低但测试误差是否反而升高。',
    ],
    quiz: [
      {
        id: 'overfit-1',
        prompt: '过拟合最典型的表现是？',
        options: ['训练和新题都很差', '训练很好，新题变差', '训练很差，新题很好', '误差永远是 0'],
        answer: 1,
        explanation: '过拟合是把训练数据记得太死，推广到新数据时表现下降。',
      },
      {
        id: 'overfit-2',
        prompt: '手写规则系统的主要限制是？',
        options: ['完全不能执行', '没写到的新情况容易处理不好', '必须使用 GPU', '不能有输入'],
        answer: 1,
        explanation: '规则覆盖不到的边角情况，系统往往不会自己变通。',
      },
      {
        id: 'overfit-3',
        prompt: '为什么不能只看训练误差？',
        options: ['训练误差没有定义', '它可能因为死记硬背而很好看，却不代表新题也好', '训练误差总是大于测试误差', '训练误差只用于画画'],
        answer: 1,
        explanation: '模型可以记住训练集噪声。要判断是否真学会，必须看新数据上的误差。',
      },
    ],
  },
]
