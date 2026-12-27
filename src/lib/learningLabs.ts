// Intentionally deterministic, zero-inference educational labs grounded in the IBM GenAI syllabus.

export const tokenExamples = {
  words: ['La', 'IA', 'aprende', 'patrones', '.'],
  fragments: ['La', 'IA', 'apr', 'ende', 'pat', 'rones', '.'],
} as const

export const paddingBatchExamples = [
  { label: 'Frase A', tokens: ['La', 'IA', 'aprende', 'patrones'], ids: [12, 7, 31, 48] },
  { label: 'Frase B', tokens: ['El', 'modelo', 'usa', 'atención', 'en', 'paralelo'], ids: [5, 19, 27, 64, 9, 82] },
  { label: 'Frase C', tokens: ['Hola', 'mundo'], ids: [14, 53] },
] as const

export const PAD_TOKEN_ID = 1 // Classic torchtext trap: <unk>=0, <pad>=1

export const buildPaddedBatch = () => {
  const maxLen = Math.max(...paddingBatchExamples.map(row => row.ids.length))
  return paddingBatchExamples.map(row => {
    const padCount = maxLen - row.ids.length
    return {
      label: row.label,
      realCount: row.ids.length,
      padCount,
      cells: [
        ...row.ids.map((id, i) => ({ token: row.tokens[i], id, isPad: false })),
        ...Array.from({ length: padCount }, () => ({ token: '<pad>', id: PAD_TOKEN_ID, isPad: true })),
      ],
    }
  })
}

export const bagExamples = ['el gato persigue al perro', 'el perro persigue al gato'] as const
export const bagVocabulary = ['el', 'gato', 'persigue', 'al', 'perro'] as const
export const countWords = (sentence: string) => bagVocabulary.map(word => sentence.split(' ').filter(token => token === word).length)

export const perplexityMetrics = (prob: number) => {
  const p = Math.min(0.99, Math.max(0.05, prob))
  const loss = -Math.log(p)
  const perplexity = Math.exp(loss)
  return {
    prob: p,
    loss,
    perplexity,
  }
}

export const attentionTokens = ['El', 'gato', 'mira', 'la', 'luna'] as const
export const visiblePositions = (position: number, causal: boolean) => attentionTokens.map((_, index) => !causal || index <= position)

// Illustrative pre-scaled Q·Kᵀ / √d_k affinity matrix for educational weight inspection
const rawAffinities = [
  [1.4, 0.8, 0.2, 0.1, 0.1],
  [0.9, 1.8, 1.1, 0.2, 0.6],
  [0.4, 1.7, 1.3, 0.5, 1.9],
  [0.2, 0.3, 0.6, 1.1, 1.8],
  [0.2, 1.0, 1.6, 0.9, 1.7],
] as const

export const attentionWeights = (position: number, causal: boolean) => {
  const visible = visiblePositions(position, causal)
  const row = rawAffinities[position] ?? rawAffinities[0]
  const exps = row.map((score, i) => (visible[i] ? Math.exp(score) : 0))
  const total = exps.reduce((sum, value) => sum + value, 0)
  return exps.map(value => (total > 0 ? value / total : 0))
}

export type LoraModelKey = '350m' | '7b' | '70b'
export type LoraMode = 'full' | 'lora' | 'qlora'

const modelSpecs: Record<LoraModelKey, { label: string; paramsB: number; loraFractionPerRank8: number }> = {
  '350m': { label: 'OPT-350M (0,35B)', paramsB: 0.35, loraFractionPerRank8: 0.0045 },
  '7b': { label: 'LLM 7B (estándar)', paramsB: 7, loraFractionPerRank8: 0.0012 },
  '70b': { label: 'LLM 70B (grande)', paramsB: 70, loraFractionPerRank8: 0.0005 },
}

export const loraSimulation = (modelKey: LoraModelKey, mode: LoraMode, rank: number) => {
  const spec = modelSpecs[modelKey] ?? modelSpecs['7b']
  const safeRank = Math.max(2, Math.min(64, Math.round(rank)))
  const baseBytesPerParam = mode === 'qlora' ? 0.55 : 2 // NF4 + double quant overhead vs FP16
  const baseVramGb = spec.paramsB * baseBytesPerParam

  const trainableRatio = mode === 'full' ? 1 : Math.min(0.15, spec.loraFractionPerRank8 * (safeRank / 8))
  // AdamW states + gradients ≈ 6 bytes/trainable param in mixed precision (2B grad + 4B+ states ≈ 6B conservative)
  const trainOverheadGb = spec.paramsB * trainableRatio * 6
  const totalVramGb = baseVramGb + trainOverheadGb

  const layerIn = 100
  const layerOut = 128
  const layerFullParams = layerIn * layerOut
  const layerLoraParams = (layerIn * safeRank) + (safeRank * layerOut)

  return {
    modelLabel: spec.label,
    mode,
    rank: safeRank,
    baseVramGb,
    trainOverheadGb,
    totalVramGb,
    trainablePct: trainableRatio * 100,
    layerFullParams,
    layerLoraParams,
    layerReduction: layerFullParams / layerLoraParams,
  }
}

export const sftTokens = [
  { text: '### Instruction:', kind: 'instruction' },
  { text: '¿Océano más grande?', kind: 'instruction' },
  { text: '### Response:', kind: 'delimiter' },
  { text: 'El', kind: 'response' },
  { text: 'océano', kind: 'response' },
  { text: 'Pacífico.', kind: 'response' },
  { text: '</s>', kind: 'response' },
] as const

export const bradleyTerryMetrics = (rChosen: number, rRejected: number) => {
  const delta = rChosen - rRejected
  const winProb = 1 / (1 + Math.exp(-delta))
  const loss = Math.log(1 + Math.exp(-delta))
  let verdict = 'Empuje fuerte: el juez aún no distingue con claridad la buena de la mala.'
  if (delta < 0) verdict = 'Error del juez: puntúa mejor la respuesta rechazada → castigo alto.'
  else if (delta >= 2.5) verdict = 'Separación holgada: gradiente suave y entrenamiento estable.'
  else if (delta >= 1.0) verdict = 'Buena ventaja: el gradiente sigue refinando el margen.'
  return { delta, winProb, loss, verdict }
}
