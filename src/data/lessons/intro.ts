import type { Lesson } from '../../types.ts'

export const introLessons: Lesson[] = [
  {
    slug: 'ai-family',
    trackId: 'intro',
    index: 13,
    title: 'AI、机器学习、深度学习与大模型',
    english: 'AI, ML, DL and LLMs',
    summary: '桌上有一套套娃。最大的叫人工智能。打开还有机器学习、深度学习。聊天助手住在最里面那一块。',
    minutes: 14,
    intuition: [
      '先别急着背定义。想一个会下棋的程序，再想一个按说明书办事的客服。它们都像“机器在动脑子”。这一大圈，后来有人叫它人工智能。',
      '有的程序不靠人事先写死每一条规则。你给它很多邮件，它自己琢磨哪些词更像垃圾邮件。这种靠例子学的办法，叫机器学习。',
      '再往里走，是一层叠一层的网络。人脸识别常用这种办法，叫深度学习。聊天助手又更窄：它主要吃文本，个子特别大。大家叫它大模型。它住在深度学习里面，可深度学习不全是聊天。',
    ],
    mentalModel: '俄罗斯套娃。打开大的，里面还有小的。聊天助手是最里面那只，可不是整盒玩具。',
    teach: {
      storyTitle: '桌上那套套娃',
      storyPanels: [
        { id: 'outer', caption: '最大的娃娃写着人工智能。会下棋、会规划路线、会按规则办事，都先放这儿。' },
        { id: 'ml', caption: '打开它。里面那只叫机器学习。它靠看例子学，不是靠人事先把每条规矩写完。' },
        { id: 'dl', caption: '再打开。深度学习用一层层网络自己找线索。人脸识别常住这儿。' },
        { id: 'llm', caption: '最里面一块写着大模型。聊天助手在这儿。认脸的网络通常不在这儿。等会儿你亲手把卡片放回去。' },
      ],
      analogyTitle: '套娃',
      scrollyTitle: '一层一层打开',
      scrollySteps: [
        {
          id: 'ai',
          title: '最外面那只',
          body: '导航软件给路线，老式客服按规则回话。它们都像在动脑子。这一圈叫人工智能。它们不一定看过很多例子。',
        },
        {
          id: 'ml',
          title: '靠例子学的那只',
          body: '垃圾邮件过滤看过很多邮件。它自己记住哪些词更可疑。这叫机器学习。它还不必是深度网络。',
        },
        {
          id: 'dl',
          title: '一层叠一层',
          body: '认脸时，网络先看边缘，再看眼睛鼻子，最后看整张脸。这叫深度学习。它也算机器学习，也算人工智能。',
        },
        {
          id: 'llm',
          title: '会聊天的那一大块',
          body: '聊天助手参数很多，主要吃文本。它叫大模型。它仍住在里面几层圈子里，只是更靠芯。',
        },
      ],
      pitfall: '会聊天不等于全部人工智能。很多管用的系统靠规则，或者靠普通机器学习。用不着大模型。',
      challenge: {
        id: 'ai-family-predict-chat',
        prompt: '聊天助手该放进哪一层？先猜，再动手。',
        options: [
          { id: 'ai-only', label: '只算人工智能，不算机器学习' },
          { id: 'ml-not-dl', label: '算机器学习，但不是深度学习' },
          { id: 'llm', label: '深度学习里的大模型' },
        ],
        answerId: 'llm',
        explanation: '聊天助手通常是大模型。它在深度学习里面，所以也在机器学习和人工智能里面。',
        verifyHint: '先选一个答案。再点下面的按钮。实验台会把聊天助手这张卡片递给你，你把它放进圈子。',
        prepareLabel: '把聊天助手卡片拿过来',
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
      '数字越大，圈子越靠里。大模型也算外面几圈。',
      'belongs 在问：这个例子算不算机器学习。',
      '这只是标签练习。网页不会去叫真的大模型。',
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
        explanation: '圈子是套着的。大模型在深度学习里，深度学习在机器学习里，机器学习在人工智能里。',
      },
      {
        id: 'ai-family-2',
        prompt: '垃圾邮件过滤更常见的归类是？',
        options: ['只属于大模型', '机器学习，但不一定是深度学习', '只属于计算机图形学', '不属于人工智能'],
        answer: 1,
        explanation: '很多垃圾邮件过滤只看词出现了几次。这是机器学习。用不着深度网络。',
      },
      {
        id: 'ai-family-3',
        prompt: '人脸识别卷积网络通常位于哪一层？',
        options: ['只在人工智能外圈、与机器学习无关', '深度学习', '只能算数据库系统', '只算提示词工程'],
        answer: 1,
        explanation: '卷积网络是深度学习的办法。所以它也算机器学习，也算人工智能。',
      },
    ],
  },
  {
    slug: 'features-labels',
    trackId: 'intro',
    index: 14,
    title: '数据、特征与标签',
    english: 'Data, Features and Labels',
    summary: '桌上有苹果、香蕉、柠檬。你让机器看颜色和形状，再让它猜名字。线索给少了，黄柠檬就会被叫成香蕉。',
    minutes: 14,
    intuition: [
      '桌上三张卡片。苹果、香蕉、柠檬。一张卡片就是一条例子。后来课本把这些例子叫数据。',
      '你捂住名字，只露出颜色、形状、大小。这些露出来的线索，叫特征。背面那个名字，叫标签。',
      '只让它看颜色。柠檬和香蕉都是黄的。它只好瞎猜。把形状也露出来，长条和圆就能分开。线索不够，再认真也会认错。',
    ],
    mentalModel: '像教小孩认水果。你指给他看“黄的、长的”，再告诉他叫香蕉。你指错线索，他就会叫错名字。',
    teach: {
      storyTitle: '一筐水果',
      storyPanels: [
        { id: 'basket', caption: '桌上有苹果、香蕉、柠檬。一张卡片就是一条例子。' },
        { id: 'feature', caption: '颜色、形状、大小露在外面。机器只能看见你允许它看的那些。' },
        { id: 'label', caption: '卡片背面写着名字。学习，就是看着线索去猜名字。' },
        { id: 'ask', caption: '如果只许看颜色，黄柠檬和黄香蕉还分得开吗？你去勾选，看对错怎么变。' },
      ],
      analogyTitle: '看图识水果',
      scrollyTitle: '卡片、线索、名字',
      scrollySteps: [
        {
          id: 'data',
          title: '一张卡片',
          body: '苹果是一条例子。香蕉也是。没有这些例子，机器没东西可看。',
        },
        {
          id: 'feature',
          title: '露出来的线索',
          body: '颜色、形状、大小都能当线索。你勾哪几项，它就只能用哪几项。这些线索叫特征。',
        },
        {
          id: 'label',
          title: '背面的名字',
          body: '“柠檬”是答案。练习时，线索和名字成对给它。考试时只给线索，让它猜名字。这个答案叫标签。',
        },
        {
          id: 'choice',
          title: '线索不够就会叫错',
          body: '只看颜色，黄柠檬容易被叫成香蕉。加上形状，长条和圆就分开了。',
        },
      ],
      pitfall: '名字是答案，不是线索。把名字也勾进去，等于考试偷看。',
      challenge: {
        id: 'features-predict-color',
        prompt: '只许看颜色。黄柠檬最容易被叫成什么？先猜。',
        options: [
          { id: 'lemon', label: '仍然能稳定认成柠檬' },
          { id: 'banana', label: '容易和香蕉搅在一起' },
          { id: 'apple', label: '会被认成红苹果' },
        ],
        answerId: 'banana',
        explanation: '柠檬和香蕉都是黄的。只看颜色，它分不开。',
        verifyHint: '先选一个答案。再点下面的按钮。实验台会只打开颜色，你看柠檬那张卡片被叫成了什么。',
        prepareLabel: '只打开颜色，看柠檬',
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
      'query 是一张只露出线索的柠檬卡片。',
      '只看颜色时，黄色水果不止一个名字。',
      '形状也打开后，圆的黄水果就能对上柠檬。',
    ],
    quiz: [
      {
        id: 'features-1',
        prompt: '在看图识水果里，“黄色、长条”扮演什么角色？',
        options: ['标签', '特征', '损失函数', '学习率'],
        answer: 1,
        explanation: '颜色和形状是露出来的线索，叫特征。“香蕉”这个名字才是标签。',
      },
      {
        id: 'features-2',
        prompt: '标签是指？',
        options: ['机器要预测的答案', '学习率大小', '画布的像素', '随机噪声'],
        answer: 0,
        explanation: '标签就是要猜的答案。这里是水果名字。',
      },
      {
        id: 'features-3',
        prompt: '为什么只给颜色时，柠檬容易认错？',
        options: ['因为柠檬没有颜色', '因为香蕉也是黄色，颜色这个特征不够区分', '因为必须使用大模型', '因为标签就是颜色'],
        answer: 1,
        explanation: '两种水果在你给的线索上长得一样，机器就分不开。',
      },
    ],
  },
  {
    slug: 'rules-overfit',
    trackId: 'intro',
    index: 15,
    title: '规则、学习与过拟合',
    english: 'Rules, Learning and Overfitting',
    summary: '有人把练习题答案全背下来。平时满分，换一套新题就不会。模型也会这样。练习误差很低，新题误差却往上爬。',
    minutes: 16,
    intuition: [
      '一种办法是写说明书。如果邮件里有“中奖”，就扔进垃圾箱。题目稍稍一变，说明书就卡住。',
      '另一种办法是做很多例题，自己总结。没见过的新题，也拿这套办法去试。这叫学习。',
      '模型太懒，练习和新题都差。模型太能背，练习几乎全对，新题却更差。后一种情况，叫过拟合。像死记答案，不会变通。',
    ],
    mentalModel: '死背题的同学，平时练习满分。换一套新题就不会。真学会的人抓住规律，新题也能做。',
    teach: {
      storyTitle: '两种复习办法',
      storyPanels: [
        { id: 'rule', caption: '第一种：把每道题的答案写成规矩。题目稍稍一变，规矩就可能失效。' },
        { id: 'learn', caption: '第二种：做很多例题，自己总结。没见过的题，也拿规律去试。' },
        { id: 'memorize', caption: '要是把练习纸上的涂改也背下来，分数会很好看。' },
        { id: 'exam', caption: '一到新题，死记硬背就露馅。你去拉复杂度，看两条误差怎么走。' },
      ],
      analogyTitle: '死背题和真学会',
      scrollyTitle: '从说明书到背题',
      scrollySteps: [
        {
          id: 'rules',
          title: '说明书',
          body: '规矩清楚时，说明书很好用。情况一多，纸会越写越长，也越容易破。',
        },
        {
          id: 'learn',
          title: '做例题',
          body: '机器学习不把每条规矩写死。它看着练习题改自己，想抓住能带到新题上的办法。',
        },
        {
          id: 'under',
          title: '太简单',
          body: '复杂度很低时，直线穿不过弯弯的点。练习和新题都差。这叫欠拟合。',
        },
        {
          id: 'over',
          title: '太能背',
          body: '复杂度拉满，曲线几乎穿过每一个练习点。练习误差接近零。新题误差反而升高。这叫过拟合。',
        },
      ],
      pitfall: '练习分很高，不等于学会了。要看它没见过的新题。',
      challenge: {
        id: 'overfit-predict-high',
        prompt: '把复杂度拉到最高。新题误差通常会怎样？先猜。',
        options: [
          { id: 'down', label: '和新题误差一起降到最低' },
          { id: 'flat', label: '新题误差保持不变' },
          { id: 'up', label: '训练误差很低，但新题误差升高' },
        ],
        answerId: 'up',
        explanation: '复杂度太高，模型容易把练习纸上的噪声也背下来。新题误差会升高。这就是过拟合。',
        verifyHint: '先选一个答案。再点下面的按钮。实验台会把复杂度拉满，你对照练习误差和新题误差。',
        prepareLabel: '把复杂度拉到最高',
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
      'degree 就是复杂度。1 接近直线。9 几乎能穿过每个练习点。',
      '这里用多项式拟合，只为对比练习误差和新题误差。',
      '看 degree=9 时，练习误差很低，新题误差会不会反而升高。',
    ],
    quiz: [
      {
        id: 'overfit-1',
        prompt: '过拟合最典型的表现是？',
        options: ['训练和新题都很差', '训练很好，新题变差', '训练很差，新题很好', '误差永远是 0'],
        answer: 1,
        explanation: '练习记得太死，换新题就掉分。这叫过拟合。',
      },
      {
        id: 'overfit-2',
        prompt: '手写规则系统的主要限制是？',
        options: ['完全不能执行', '没写到的新情况容易处理不好', '必须使用 GPU', '不能有输入'],
        answer: 1,
        explanation: '说明书没写到的边角情况，它往往不会自己变通。',
      },
      {
        id: 'overfit-3',
        prompt: '为什么不能只看训练误差？',
        options: ['训练误差没有定义', '它可能因为死记硬背而很好看，却不代表新题也好', '训练误差总是大于测试误差', '训练误差只用于画画'],
        answer: 1,
        explanation: '模型可以背下练习纸上的噪声。要看它会不会做新题。',
      },
    ],
  },
]
