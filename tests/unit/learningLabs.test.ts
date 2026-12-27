import { describe, expect, it } from 'vitest'
import {
  bagExamples,
  countWords,
  buildPaddedBatch,
  PAD_TOKEN_ID,
  perplexityMetrics,
  attentionTokens,
  visiblePositions,
  attentionWeights,
  loraSimulation,
  bradleyTerryMetrics,
} from '../../src/lib/learningLabs'
import { learningCourses, conceptCourseHref } from '../../src/data/learningCourses'

describe('GenAI interactive demonstrations', () => {
  it('pads variable-length batches with explicit PAD_TOKEN_ID = 1', () => {
    const batch = buildPaddedBatch()
    expect(batch).toHaveLength(3)
    expect(batch.every(row => row.cells.length === 6)).toBe(true)
    expect(batch[2].padCount).toBe(4)
    expect(batch[2].cells.filter(c => c.isPad).every(c => c.id === PAD_TOKEN_ID)).toBe(true)
  })

  it('shows that reversing subject and object preserves word counts and computes exact perplexity', () => {
    expect(bagExamples[0]).not.toBe(bagExamples[1])
    expect(countWords(bagExamples[0])).toEqual(countWords(bagExamples[1]))
    expect(countWords(bagExamples[0]).reduce((a, b) => a + b, 0)).toBe(5)
    const high = perplexityMetrics(0.8)
    const low = perplexityMetrics(0.1)
    expect(low.loss).toBeGreaterThan(high.loss)
    expect(low.perplexity).toBeCloseTo(10, 5)
  })

  it('never exposes a future token in the causal mask and normalizes visible attention weights to 1', () => {
    for (let position = 0; position < attentionTokens.length; position++) {
      const visibility = visiblePositions(position, true)
      const weights = attentionWeights(position, true)
      expect(visibility.slice(0, position + 1).every(Boolean)).toBe(true)
      expect(visibility.slice(position + 1).some(Boolean)).toBe(false)
      expect(weights.slice(position + 1).every(w => w === 0)).toBe(true)
      expect(weights.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 5)
      expect(visiblePositions(position, false).every(Boolean)).toBe(true)
    }
  })

  it('calculates LoRA and QLoRA VRAM and parameter reductions accurately', () => {
    const full = loraSimulation('7b', 'full', 16)
    const lora = loraSimulation('7b', 'lora', 2)
    const qlora = loraSimulation('7b', 'qlora', 16)
    expect(full.trainablePct).toBe(100)
    expect(lora.layerFullParams).toBe(12800)
    expect(lora.layerLoraParams).toBe(456)
    expect(qlora.baseVramGb).toBeLessThan(lora.baseVramGb)
    expect(qlora.totalVramGb).toBeLessThan(full.totalVramGb)
  })

  it('computes Bradley-Terry win probability and loss monotonically with score gap', () => {
    const tie = bradleyTerryMetrics(1.0, 1.0)
    const wide = bradleyTerryMetrics(3.0, 0.0)
    const wrong = bradleyTerryMetrics(0.0, 2.0)
    expect(tie.winProb).toBeCloseTo(0.5, 4)
    expect(tie.loss).toBeCloseTo(Math.log(2), 4)
    expect(wide.winProb).toBeGreaterThan(0.94)
    expect(wide.loss).toBeLessThan(0.06)
    expect(wrong.loss).toBeGreaterThan(tie.loss)
  })

  it('keeps earlier concept URLs mapped to canonical /genai/ courses', () => {
    const assigned = learningCourses.filter(course => course.available).flatMap(course => [...course.concepts])
    expect(new Set(assigned).size).toBe(assigned.length)
    expect(conceptCourseHref('tokenizacion-y-vocabulario')).toBe('/genai/#curso-1')
    expect(conceptCourseHref('embeddings')).toBe('/genai/#curso-2')
    expect(conceptCourseHref('transformers-y-atencion')).toBe('/genai/#curso-3')
    expect(() => conceptCourseHref('missing')).toThrow('Concept has no course')
  })
})
