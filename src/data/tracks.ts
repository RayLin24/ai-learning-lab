import type { Track, TrackId } from '../types.ts'

export const tracks: Track[] = [
  {
    id: 'intro',
    order: 0,
    title: '零基础前置',
    english: 'Foundations',
    subtitle: '先分清 AI、数据和“学会”是什么，再进入会调参数的实验课。',
    accent: '#0f766e',
    wash: '#e7f4f2',
  },
  {
    id: 'ml',
    order: 1,
    title: '机器学习基础',
    english: 'Machine Learning',
    subtitle: '从损失曲面、近邻投票到聚类迭代，先建立“模型如何从数据里找规律”的直觉。',
    accent: '#0f766e',
    wash: '#e7f4f2',
  },
  {
    id: 'dl',
    order: 2,
    title: '深度学习核心',
    english: 'Deep Learning',
    subtitle: '看懂计算图上的链式法则、卷积滑窗，以及激活函数如何决定梯度能不能传回去。',
    accent: '#4338ca',
    wash: '#ecebff',
  },
  {
    id: 'llm',
    order: 3,
    title: 'LLM 底层原理',
    english: 'Large Language Models',
    subtitle: '把分词、注意力和采样拆开：模型如何读句子，又如何从概率里抽出下一个词。',
    accent: '#b45309',
    wash: '#f8efe3',
  },
  {
    id: 'agent',
    order: 4,
    title: '智能体开发',
    english: 'AI Agents',
    subtitle: '把大模型接上工具、检索和记忆，理解 ReAct 循环与上下文预算如何一起工作。',
    accent: '#be123c',
    wash: '#fdecef',
  },
]

export function getTrack(id: TrackId): Track {
  const track = tracks.find((item) => item.id === id)
  if (!track) {
    throw new Error(`Unknown track: ${id}`)
  }
  return track
}
