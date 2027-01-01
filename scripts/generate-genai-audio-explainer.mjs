#!/usr/bin/env node
/**
 * Offline reproducible pipeline: /genai/curso-X/ notes -> dual-track script -> ElevenLabs TTS
 * with character-level timestamps -> compact CBR mono MP3 + 15 Hz RMS speech envelope ->
 * typed src/data/genaiAudioExplainers.ts powering live 60fps Canvas 2.5D stages.
 *
 * Usage:
 *   ELEVENLABS_API_KEY=... node scripts/generate-genai-audio-explainer.mjs curso-1 curso-2 curso-3 curso-4 curso-5
 *   ELEVENLABS_API_KEY_FILE=/path/to/key node scripts/generate-genai-audio-explainer.mjs
 */
import { execFileSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SCRIPTS_DIR = join(ROOT, 'scripts/genai-explainers')
const GENERATED_DIR = join(SCRIPTS_DIR, 'generated')
const OUTPUT_TS = join(ROOT, 'src/data/genaiAudioExplainers.ts')

const SEPARATOR = ' '
const ENVELOPE_FPS = 15
const BASE36 = '0123456789abcdefghijklmnopqrstuvwxyz'

function roundTime(value) {
  return Math.round(Math.max(0, value) * 100) / 100
}

async function resolveApiKey() {
  if (process.env.ELEVENLABS_API_KEY?.trim()) {
    return process.env.ELEVENLABS_API_KEY.trim()
  }
  if (process.env.ELEVENLABS_API_KEY_FILE?.trim()) {
    return (await readFile(process.env.ELEVENLABS_API_KEY_FILE.trim(), 'utf8')).trim()
  }
  throw new Error('Set ELEVENLABS_API_KEY or ELEVENLABS_API_KEY_FILE before running this script.')
}

function buildCombinedSpoken(cues) {
  const ranges = []
  let cursor = 0
  const parts = []

  for (let i = 0; i < cues.length; i += 1) {
    const spoken = cues[i].spoken.trim()
    const startIdx = cursor
    const endIdx = cursor + spoken.length - 1
    ranges.push({ startIdx, endIdx, spoken })
    parts.push(spoken)
    cursor += spoken.length
    if (i < cues.length - 1) {
      parts.push(SEPARATOR)
      cursor += SEPARATOR.length
    }
  }

  return { fullText: parts.join(''), ranges }
}

function extractCueTimings(cues, ranges, alignment, totalDuration) {
  const starts = alignment?.character_start_times_seconds ?? []
  const ends = alignment?.character_end_times_seconds ?? []
  const chars = alignment?.characters ?? []

  if (!starts.length || !ends.length || starts.length !== ends.length) {
    throw new Error('ElevenLabs alignment payload did not contain valid character start/end times.')
  }

  const clampIdx = idx => Math.min(chars.length - 1, Math.max(0, idx))

  const timedCues = cues.map((cue, index) => {
    const { startIdx, endIdx } = ranges[index]
    let sIdx = clampIdx(startIdx)
    while (sIdx < clampIdx(endIdx) && /\s/.test(chars[sIdx] ?? '')) sIdx += 1
    let eIdx = clampIdx(endIdx)
    while (eIdx > sIdx && /\s/.test(chars[eIdx] ?? '')) eIdx -= 1

    const start = roundTime(starts[sIdx] ?? 0)
    const end = roundTime(ends[eIdx] ?? totalDuration)
    return {
      id: cue.id,
      sceneId: cue.sceneId,
      focus: cue.focus,
      tag: cue.tag,
      display: cue.display,
      start,
      end: Math.max(start + 0.2, Math.min(totalDuration, end)),
    }
  })

  for (let i = 0; i < timedCues.length; i += 1) {
    if (i === 0) timedCues[i].start = 0
    if (i < timedCues.length - 1) {
      const nextStart = timedCues[i + 1].start
      if (timedCues[i].end > nextStart) {
        timedCues[i].end = roundTime(Math.max(timedCues[i].start + 0.1, nextStart - 0.04))
      }
    } else {
      timedCues[i].end = roundTime(totalDuration)
    }
  }

  return timedCues
}

function probeDurationSeconds(audioFilePath) {
  const out = execFileSync(
    'ffprobe',
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', audioFilePath],
    { encoding: 'utf8' },
  ).trim()
  const duration = Number.parseFloat(out)
  if (!Number.isFinite(duration) || duration <= 0) {
    throw new Error(`Invalid audio duration from ffprobe: ${out}`)
  }
  return roundTime(duration)
}

/**
 * Extracts a compact base36-encoded speech RMS envelope at ENVELOPE_FPS (1 char = 0..35)
 * so the live Canvas 2.5D engine reacts smoothly to Ricky's real vocal energy at ~1.5 KB/course.
 */
function extractEnvelopeBase36(audioFilePath, sampleRate = 8000) {
  const raw = execFileSync(
    'ffmpeg',
    [
      '-v', 'error',
      '-i', audioFilePath,
      '-ac', '1',
      '-ar', String(sampleRate),
      '-f', 'f32le',
      'pipe:1',
    ],
    { maxBuffer: 64 * 1024 * 1024 },
  )
  const samples = new Float32Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 4))
  const windowSize = Math.max(1, Math.round(sampleRate / ENVELOPE_FPS))
  const rmsValues = []
  for (let offset = 0; offset < samples.length; offset += windowSize) {
    const end = Math.min(samples.length, offset + windowSize)
    let sumSq = 0
    for (let i = offset; i < end; i += 1) {
      const s = samples[i]
      sumSq += s * s
    }
    rmsValues.push(Math.sqrt(sumSq / Math.max(1, end - offset)))
  }
  const sorted = [...rmsValues].sort((a, b) => a - b)
  const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0.25
  const norm = Math.max(0.05, p95)
  return rmsValues
    .map(v => {
      const clamped = Math.min(1, Math.max(0, Math.pow(v / norm, 0.78)))
      return BASE36[Math.min(35, Math.round(clamped * 35))]
    })
    .join('')
}

async function synthesizeExplainer(specPath, apiKey) {
  const spec = JSON.parse(await readFile(specPath, 'utf8'))
  const { fullText, ranges } = buildCombinedSpoken(spec.cues)
  const voiceId = process.env.ELEVENLABS_VOICE_ID?.trim() || spec.voice.voiceId
  const modelId = spec.voice.modelId || 'eleven_multilingual_v2'

  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps?output_format=mp3_44100_128`
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: fullText,
      model_id: modelId,
      language_code: spec.voice.languageCode || 'es',
      voice_settings: spec.voice.voiceSettings,
    }),
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`ElevenLabs TTS failed (${response.status}): ${errText}`)
  }

  const payload = await response.json()
  if (!payload.audio_base64) {
    throw new Error('ElevenLabs response missing audio_base64.')
  }

  const workDir = await mkdtemp(join(tmpdir(), 'genai-tts-'))
  try {
    const rawMp3 = join(workDir, `${spec.id}-raw.mp3`)
    await writeFile(rawMp3, Buffer.from(payload.audio_base64, 'base64'))

    const targetPublicPath = join(ROOT, 'public', spec.audioPath.replace(/^\/+/, ''))
    await mkdir(dirname(targetPublicPath), { recursive: true })

    const bitrateKbps = spec.audioBitrateKbps || 32
    const bitrate = `${bitrateKbps}k`
    // Mono speech MP3 (CBR >=24k or ABR <=20k) keeps voice crisp, seeking exact, and all 5 courses within G3 (8 MiB).
    const rateArgs = bitrateKbps <= 20
      ? ['-ar', '22050', '-codec:a', 'libmp3lame', '-abr', '1', '-b:a', bitrate]
      : ['-ar', '24000', '-codec:a', 'libmp3lame', '-b:a', bitrate, '-minrate', bitrate, '-maxrate', bitrate, '-bufsize', bitrate]
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-i', rawMp3,
        '-ac', '1',
        ...rateArgs,
        '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
        targetPublicPath,
      ],
      { stdio: 'pipe' },
    )

    const durationSeconds = probeDurationSeconds(targetPublicPath)
    const audioBytes = (await stat(targetPublicPath)).size
    const envelope = extractEnvelopeBase36(targetPublicPath)
    const alignment = payload.alignment || payload.normalized_alignment
    const timedCues = extractCueTimings(spec.cues, ranges, alignment, durationSeconds)

    const timedScenes = spec.scenes.map(scene => {
      const sceneCues = timedCues.filter(cue => cue.sceneId === scene.id)
      const start = sceneCues.length ? sceneCues[0].start : 0
      const end = sceneCues.length ? sceneCues[sceneCues.length - 1].end : durationSeconds
      return {
        ...scene,
        start,
        end,
      }
    })

    const generated = {
      id: spec.id,
      expCode: spec.expCode,
      courseId: spec.courseId,
      courseNumber: spec.courseNumber,
      courseLabel: spec.courseLabel,
      sourceHref: spec.sourceHref,
      kicker: spec.kicker,
      title: spec.title,
      summary: spec.summary,
      disclosure: spec.disclosure,
      voice: {
        provider: spec.voice.provider,
        modelId,
        voiceId,
        voiceLabel: spec.voice.voiceLabel,
      },
      audio: spec.audioPath,
      audioBitrateKbps: bitrateKbps,
      audioBytes,
      durationSeconds,
      envelopeFps: ENVELOPE_FPS,
      envelope,
      scriptPrompt: spec.scriptPrompt,
      marcReview: spec.marcReview,
      scenes: timedScenes,
      cues: timedCues,
    }

    await mkdir(GENERATED_DIR, { recursive: true })
    await writeFile(join(GENERATED_DIR, `${spec.id}.generated.json`), `${JSON.stringify(generated, null, 2)}\n`, 'utf8')
    console.log(`Generated ${spec.id}: ${durationSeconds}s, ${audioBytes} bytes (${(audioBytes / 1024).toFixed(1)} KB), ${timedCues.length} cues, ${envelope.length} RMS samples`)
  } finally {
    await rm(workDir, { recursive: true, force: true })
  }
}

async function emitTypedDataModule() {
  const entries = (await readdir(GENERATED_DIR))
    .filter(name => name.endsWith('.generated.json'))
    .sort()

  const explainers = await Promise.all(
    entries.map(async name => JSON.parse(await readFile(join(GENERATED_DIR, name), 'utf8'))),
  )

  const sceneIds = [...new Set(explainers.flatMap(exp => exp.scenes.map(scene => scene.id)))]
  const sceneIdUnion = sceneIds.map(id => `'${id}'`).join(' | ')

  const ts = `// Auto-generated by scripts/generate-genai-audio-explainer.mjs.
// Edit scripts/genai-explainers/<course>.json and re-run the pipeline to regenerate audio, RMS envelope & timings.

export type GenaiAudioSceneId = ${sceneIdUnion}

export type GenaiAudioScene = {
  id: GenaiAudioSceneId
  index: string
  label: string
  kicker: string
  title: string
  badge: string
  start: number
  end: number
}

export type GenaiAudioCue = {
  id: string
  sceneId: GenaiAudioSceneId
  focus: string
  tag: string
  display: string
  start: number
  end: number
}

export type GenaiAudioExplainer = {
  id: string
  expCode: string
  courseId: string
  courseNumber: string
  courseLabel: string
  sourceHref: string
  kicker: string
  title: string
  summary: string
  disclosure: string
  voice: {
    provider: string
    modelId: string
    voiceId: string
    voiceLabel: string
  }
  audio: string
  audioBitrateKbps: number
  audioBytes: number
  durationSeconds: number
  envelopeFps: number
  envelope: string
  scriptPrompt: string
  marcReview: readonly string[]
  scenes: readonly GenaiAudioScene[]
  cues: readonly GenaiAudioCue[]
}

export const genaiAudioExplainers: readonly GenaiAudioExplainer[] = ${JSON.stringify(explainers, null, 2)} as const
`

  await writeFile(OUTPUT_TS, ts, 'utf8')
  console.log(`Wrote ${OUTPUT_TS} (${explainers.length} explainer(s))`)
}

const targetIds = process.argv.slice(2)
const specFiles = targetIds.length
  ? targetIds.map(id => join(SCRIPTS_DIR, `${id.replace(/\.json$/, '')}.json`))
  : (await readdir(SCRIPTS_DIR)).filter(name => name.endsWith('.json')).sort().map(name => join(SCRIPTS_DIR, name))

if (!specFiles.length) {
  throw new Error(`No explainer specs found in ${SCRIPTS_DIR}`)
}

const apiKey = await resolveApiKey()
for (const specPath of specFiles) {
  await synthesizeExplainer(specPath, apiKey)
}
await emitTypedDataModule()
