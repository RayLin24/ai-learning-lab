import type { Stage } from '../types.ts'
import { getLesson } from './lessons/index.ts'

export const stages: Stage[] = [
  {
    id: 'stage-1',
    order: 1,
    title: '先把画面立住',
    english: 'Foundations',
    subtitle: '套娃、水果摊、死背题。名字后面再记。',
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
    title: '机器怎么找规律',
    english: 'Machine Learning',
    subtitle: '问邻居挂什么旗，操场上插旗分组，再蒙眼下山。',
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
        summary: '拿一根皮筋去套散点。套歪了，手会更酸。',
      },
      { kind: 'lesson', slug: 'gradient-descent' },
    ],
  },
  {
    id: 'stage-3',
    order: 3,
    title: '网络怎么一层层传话',
    english: 'Deep Learning',
    subtitle: '闸门、回传、盖章。神经网络搭积木那一课还没上。',
    badge: '深度学习徽章',
    accent: '#4338ca',
    wash: '#ecebff',
    items: [
      {
        kind: 'planned',
        id: 'neural-net',
        title: '神经网络是什么',
        summary: '先看一个小人怎么传话，再叠成一排。',
      },
      { kind: 'lesson', slug: 'activations' },
      {
        kind: 'planned',
        id: 'tiny-net',
        title: '训练一个小网络',
        summary: '加减几个小人，看它能不能画出分界。',
      },
      { kind: 'lesson', slug: 'backprop' },
      { kind: 'lesson', slug: 'convolution' },
    ],
  },
  {
    id: 'stage-4',
    order: 4,
    title: '大模型怎么读句子',
    english: 'LLMs & Retrieval',
    subtitle: '拆词、开会、抽签，再把书拆成卡片去翻。',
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
        summary: '给新同事写任务单：你是谁，要干什么，写成什么样。',
      },
      { kind: 'lesson', slug: 'rag' },
    ],
  },
  {
    id: 'stage-5',
    order: 5,
    title: '让模型去办事',
    english: 'Agents',
    subtitle: '侦探办案，桌面就那么大。伸手调用工具那一课还没上。',
    badge: '智能体徽章',
    accent: '#be123c',
    wash: '#fdecef',
    items: [
      {
        kind: 'planned',
        id: 'tool-call',
        title: '工具调用',
        summary: '模型说要查什么，旁边的程序去跑，结果再递回来。',
      },
      { kind: 'lesson', slug: 'react-loop' },
      { kind: 'lesson', slug: 'context-memory' },
      {
        kind: 'planned',
        id: 'capstone',
        title: '综合实战',
        summary: '把查资料、跑腿和记事本装进同一条流水线。',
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
