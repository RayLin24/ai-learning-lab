import type { Stage } from '../types.ts'
import { getLesson } from './lessons/index.ts'

export const stages: Stage[] = [
  {
    id: 'stage-1',
    order: 1,
    title: '前置直觉',
    english: 'Foundations',
    subtitle: '先建立生活化心智模型：套娃关系、特征标签、死背与真学会。',
    badge: '入门徽章',
    accent: '#0f766e',
    wash: '#e7f4f2',
    items: [
      { kind: 'lesson', slug: 'ai-family' },
      { kind: 'lesson', slug: 'features-labels' },
      { kind: 'lesson', slug: 'rules-overfit' },
    ],
  },
  {
    id: 'stage-2',
    order: 2,
    title: '机器学习核心',
    english: 'Machine Learning',
    subtitle: '近邻投票、操场聚类，以及蒙眼下山的梯度下降。',
    badge: '机器学习徽章',
    accent: '#0f766e',
    wash: '#e7f4f2',
    items: [
      { kind: 'lesson', slug: 'knn' },
      { kind: 'lesson', slug: 'kmeans' },
      {
        kind: 'planned',
        id: 'linear-regression',
        title: '线性回归与损失',
        summary: '用一根橡皮筋穿过散点，感受残差和损失。',
      },
      { kind: 'lesson', slug: 'gradient-descent' },
    ],
  },
  {
    id: 'stage-3',
    order: 3,
    title: '深度学习与神经网络',
    english: 'Deep Learning',
    subtitle: '激活闸门、反向传播和卷积滑窗。神经网络搭积木课即将上线。',
    badge: '深度学习徽章',
    accent: '#4338ca',
    wash: '#ecebff',
    items: [
      {
        kind: 'planned',
        id: 'neural-net',
        title: '神经网络是什么',
        summary: '从单个神经元逐步搭到多层网络。',
      },
      { kind: 'lesson', slug: 'activations' },
      {
        kind: 'planned',
        id: 'tiny-net',
        title: '训练一个小网络',
        summary: '像 playground 一样调宽度，看决策边界变化。',
      },
      { kind: 'lesson', slug: 'backprop' },
      { kind: 'lesson', slug: 'convolution' },
    ],
  },
  {
    id: 'stage-4',
    order: 4,
    title: '大模型与检索',
    english: 'LLMs & Retrieval',
    subtitle: '分词、注意力、采样，以及把书拆成卡片的 RAG。',
    badge: '大模型徽章',
    accent: '#b45309',
    wash: '#f8efe3',
    items: [
      { kind: 'lesson', slug: 'bpe' },
      { kind: 'lesson', slug: 'attention' },
      { kind: 'lesson', slug: 'sampling' },
      {
        kind: 'planned',
        id: 'prompting',
        title: 'Prompt 提示词',
        summary: '把任务写成角色、目标、格式和例子。',
      },
      { kind: 'lesson', slug: 'rag' },
    ],
  },
  {
    id: 'stage-5',
    order: 5,
    title: '智能体与实战',
    english: 'Agents',
    subtitle: 'ReAct 循环和上下文记忆。工具调用与综合实战即将上线。',
    badge: '智能体徽章',
    accent: '#be123c',
    wash: '#fdecef',
    items: [
      {
        kind: 'planned',
        id: 'tool-call',
        title: '工具调用',
        summary: '模型提出调用，程序执行，结果再填回上下文。',
      },
      { kind: 'lesson', slug: 'react-loop' },
      { kind: 'lesson', slug: 'context-memory' },
      {
        kind: 'planned',
        id: 'capstone',
        title: '综合实战',
        summary: '把检索、工具和记忆装进同一条流水线。',
      },
    ],
  },
]

export function liveStageSlugs(stage: Stage): string[] {
  return stage.items.filter((item) => item.kind === 'lesson').map((item) => item.slug)
}

export function stageForSlug(slug: string): Stage | undefined {
  return stages.find((stage) => stage.items.some((item) => item.kind === 'lesson' && item.slug === slug))
}

export function liveLessonsInOrder() {
  return stages.flatMap((stage) =>
    liveStageSlugs(stage)
      .map((slug) => getLesson(slug))
      .filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson)),
  )
}

export function plannedCount(): number {
  return stages.reduce((sum, stage) => sum + stage.items.filter((item) => item.kind === 'planned').length, 0)
}
