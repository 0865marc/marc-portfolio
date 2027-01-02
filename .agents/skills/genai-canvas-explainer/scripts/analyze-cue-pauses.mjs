#!/usr/bin/env node
/**
 * Inspect internal voice pauses (RMS dips) inside every cue of a generated explainer
 * so Canvas 2.5D animations can lock to the exact cp [0..1] where the narrator shifts ideas.
 *
 * Usage:
 *   node .agents/skills/genai-canvas-explainer/scripts/analyze-cue-pauses.mjs curso-3
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const courseId = (process.argv[2] || '').replace(/\.generated\.json$|\.json$/, '')
if (!courseId) {
  console.error('Usage: node analyze-cue-pauses.mjs <curso-X>')
  process.exit(1)
}

const genPath = join(process.cwd(), 'scripts/genai-explainers/generated', `${courseId}.generated.json`)
const data = JSON.parse(readFileSync(genPath, 'utf8'))
const env = [...data.envelope].map(ch => {
  const code = ch.charCodeAt(0)
  return (code >= 97 ? code - 87 : code >= 48 && code <= 57 ? code - 48 : 0) / 35
})
const fps = data.envelopeFps || 15

console.log(`${data.id} | duration: ${data.durationSeconds}s | audio: ${(data.audioBytes / 1024).toFixed(1)} KB (${data.audioBitrateKbps} kbps) | ${data.scenes.length} scenes | ${data.cues.length} cues\n`)

for (const cue of data.cues) {
  const span = Math.max(0.1, cue.end - cue.start)
  const dips = []
  let inDip = false
  let dipStart = 0
  const startFrame = Math.floor(cue.start * fps)
  const endFrame = Math.min(env.length - 1, Math.ceil(cue.end * fps))
  for (let i = startFrame; i <= endFrame; i += 1) {
    if (env[i] < 0.08) {
      if (!inDip) {
        inDip = true
        dipStart = i / fps
      }
    } else if (inDip) {
      const dipEnd = i / fps
      if (dipEnd - dipStart >= 0.18) {
        const mid = (dipStart + dipEnd) / 2
        dips.push(`${mid.toFixed(2)}s(cp=${((mid - cue.start) / span).toFixed(2)})`)
      }
      inDip = false
    }
  }
  console.log(`${cue.id} [${cue.start.toFixed(2)}..${cue.end.toFixed(2)}s, ${span.toFixed(2)}s] (${cue.sceneId} · ${cue.tag})`)
  console.log(`  dips: ${dips.join(', ') || 'none'}`)
  console.log(`  text: ${cue.display}`)
}
