import type { ComponentType } from 'react'
import { ActivationLab } from './ActivationLab.tsx'
import { AttentionLab } from './AttentionLab.tsx'
import { BackpropLab } from './BackpropLab.tsx'
import { BpeLab } from './BpeLab.tsx'
import { ContextWindowLab } from './ContextWindowLab.tsx'
import { ConvLab } from './ConvLab.tsx'
import { GradientDescentLab } from './GradientDescentLab.tsx'
import { KMeansLab } from './KMeansLab.tsx'
import { KnnLab } from './KnnLab.tsx'
import { RagLab } from './RagLab.tsx'
import { ReactLoopLab } from './ReactLoopLab.tsx'
import { SamplingLab } from './SamplingLab.tsx'

export const labRegistry: Record<string, ComponentType> = {
  'gradient-descent': GradientDescentLab,
  knn: KnnLab,
  kmeans: KMeansLab,
  backprop: BackpropLab,
  convolution: ConvLab,
  activations: ActivationLab,
  bpe: BpeLab,
  attention: AttentionLab,
  sampling: SamplingLab,
  'react-loop': ReactLoopLab,
  rag: RagLab,
  'context-memory': ContextWindowLab,
}
