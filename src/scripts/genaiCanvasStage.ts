// Live 60fps HiDPI Canvas 2.5D kinetic engine for /genai/curso-1/ .. /genai/curso-5/
// Driven by ElevenLabs character timestamps + compact 15 Hz base36 RMS speech envelope.
// Course-specific copy is SSR-injected per subroute via <script type="application/json" data-gax-copy>.
import { renderCurso1 } from './genaiScenes/curso1'
import { renderCurso2 } from './genaiScenes/curso2'
import { renderCurso3 } from './genaiScenes/curso3'
import { renderCurso4 } from './genaiScenes/curso4'
import { renderCurso5 } from './genaiScenes/curso5'

type SceneMeta = {
  id: string
  index: string
  label: string
  badge: string
  start: number
  end: number
}

type CueMeta = {
  id: string
  sceneId: string
  focus: string
  tag: string
  display: string
  start: number
  end: number
}

type Env = {
  c: CanvasRenderingContext2D
  t: number
  lt: number
  p: number
  op: number
  amp: number
  si: number
  ci: number
  cp: number
  k: readonly string[]
}

const W = 1280
const H = 720
const S = '#FF5A1F'
const SL = '#FF8559'
const B = '#60A5FA'
const BL = '#93C5FD'
const G = '#10B981'
const GL = '#6EE7B7'
const R = '#EF4444'
const RL = '#FCA5A5'
const WH = '#FFFFFF'
const PP = '#F3F2EE'
const DIM = 'rgba(243,242,238,0.65)'
const FAIN = 'rgba(243,242,238,0.34)'
const CARD = 'rgba(255,255,255,0.035)'
const BD = 'rgba(243,242,238,0.14)'
const BG_G = 'rgba(16,185,129,0.14)'
const BG_R = 'rgba(239,68,68,0.14)'
const BG_S = 'rgba(255,90,31,0.18)'
const M = 'ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace'
const K = 'Kanit,system-ui,sans-serif'

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const pr = (t: number, s: number, e: number) => (e <= s ? 1 : cl((t - s) / (e - s)))
const eo = (x: number) => 1 - (1 - cl(x)) ** 3
const eio = (x: number) => {
  const k = cl(x)
  return k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2
}
const clk = (sec: number) => {
  const n = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`
}

const decodeEnv = (raw: string): Float32Array => {
  const out = new Float32Array(raw.length)
  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw.charCodeAt(i)
    out[i] = (ch >= 97 ? ch - 87 : ch >= 48 && ch <= 57 ? ch - 48 : 0) / 35
  }
  return out
}

const sampleAmp = (env: Float32Array, fps: number, t: number, play: boolean) => {
  if (!play) return 0.28
  if (!env.length) return 0.45
  const f = cl(t * fps, 0, env.length - 1)
  const i = Math.floor(f)
  const j = Math.min(env.length - 1, i + 1)
  const cur = env[i] * (1 - (f - i)) + env[j] * (f - i)
  return cl(cur * 0.55 + env[Math.max(0, i - 1)] * 0.225 + env[j] * 0.225, 0.06, 1)
}

const tx = (
  c: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  col: string,
  sz = 12.5,
  mono = 1,
  w = mono ? 700 : 400,
  al: CanvasTextAlign = 'left',
) => {
  c.font = `${w} ${sz}px ${mono ? M : K}`
  c.fillStyle = col
  c.textAlign = al
  c.fillText(s, x, y)
}

const fade = (c: CanvasRenderingContext2D, a: number, fn: () => void) => {
  if (a <= 0.01) return
  c.save()
  c.globalAlpha = a
  fn()
  c.restore()
}

const dot = (c: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, blur = 0) => {
  c.save()
  c.fillStyle = col
  if (blur) { c.shadowColor = col; c.shadowBlur = blur }
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
  c.restore()
}

const box = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, stroke?: string, lw = 2) => {
  c.fillStyle = fill
  c.fillRect(x, y, w, h)
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = lw
    c.strokeRect(x, y, w, h)
  }
}

const rrect = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string, lw = 1.5, dash = 0) => {
  c.save()
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  if (fill !== 'none') { c.fillStyle = fill; c.fill() }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = lw
    if (dash) c.setLineDash([6, 5])
    c.stroke()
  }
  c.restore()
}

const pill = (c: CanvasRenderingContext2D, cx: number, y: number, label: string, fg: string, bg: string, bd?: string, sz = 12) => {
  c.font = `700 ${sz}px ${M}`
  const w = c.measureText(label).width + 26
  rrect(c, cx - w / 2, y, w, 28, 14, bg, bd ?? fg, 1.2)
  tx(c, label, cx, y + 18, fg, sz, 1, 700, 'center')
}

const arrow = (c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, p: number, col: string, lw = 2.5, dash = 0) => {
  if (p <= 0.02) return
  const ex = x0 + (x1 - x0) * cl(p)
  const ey = y0 + (y1 - y0) * cl(p)
  c.save()
  c.strokeStyle = col
  c.fillStyle = col
  c.lineWidth = lw
  c.lineCap = 'round'
  if (dash) c.setLineDash([6, 5])
  c.beginPath()
  c.moveTo(x0, y0)
  c.lineTo(ex, ey)
  c.stroke()
  c.setLineDash([])
  const ang = Math.atan2(y1 - y0, x1 - x0)
  c.beginPath()
  c.moveTo(ex, ey)
  c.lineTo(ex - 9 * Math.cos(ang - 0.45), ey - 9 * Math.sin(ang - 0.45))
  c.lineTo(ex - 9 * Math.cos(ang + 0.45), ey - 9 * Math.sin(ang + 0.45))
  c.closePath()
  c.fill()
  c.restore()
}

const lock = (c: CanvasRenderingContext2D, cx: number, cy: number, col: string) => {
  c.save()
  c.strokeStyle = col
  c.lineWidth = 2.4
  c.beginPath()
  c.arc(cx, cy - 8, 7, Math.PI, 0)
  c.stroke()
  rrect(c, cx - 10, cy - 8, 20, 16, 4, col)
  dot(c, cx, cy, 2.2, '#0B0D11')
  c.restore()
}

function hudClean(c: CanvasRenderingContext2D, scList: SceneMeta[], idx: number, code: string, t: number, dur: number, amp: number, play: boolean) {
  const sc = scList[idx] ?? scList[0]
  dot(c, 56, 36, 4, S, 8 + amp * 10)
  tx(c, `${code.split('·')[0].trim()}  ·  ${sc.index}/${String(scList.length).padStart(2, '0')} ${sc.label.toUpperCase()}`, 70, 40, SL, 12)

  // Centered calm 5-segment progress indicator
  const sw = 44
  const gap = 8
  const x0 = 640 - (scList.length * sw + (scList.length - 1) * gap) / 2
  scList.forEach((_, i) => rrect(c, x0 + i * (sw + gap), 33, sw, 5, 3, i === idx ? S : i < idx ? GL : 'rgba(243,242,238,0.16)'))

  // Right voice meter + clock
  const eqX = W - 188
  for (let i = 0; i < 5; i += 1) {
    const bh = 4 + amp * (play ? 0.35 + 0.65 * Math.abs(Math.sin(t * 7.5 + i * 1.15)) : 0.28) * 12
    box(c, eqX + i * 5, 42 - bh, 2.8, bh, i === 2 ? WH : S)
  }
  tx(c, `${clk(t)} / ${clk(dur)}`, W - 56, 40, 'rgba(243,242,238,0.58)', 12, 1, 700, 'right')
  box(c, 56, 60, W - 112, 1, 'rgba(243,242,238,0.08)')

  // Thin bottom progress hairline
  const bw = W - 112
  box(c, 56, 694, bw, 2.5, 'rgba(243,242,238,0.12)')
  scList.slice(1).forEach(s => box(c, 56 + cl(s.start / Math.max(1, dur)) * bw, 691, 1.5, 8, FAIN))
  const fw = cl(t / Math.max(1, dur)) * bw
  box(c, 56, 694, fw, 2.5, S)
  dot(c, 56 + fw, 695.2, 3.5, WH, 10)
}

function beatHead(c: CanvasRenderingContext2D, w1: string, w2: string, a: number) {
  fade(c, a, () => {
    tx(c, w1, 64, 114, WH, 36, 0, 500)
    tx(c, w2, 64 + c.measureText(`${w1} `).width, 114, S, 36, 0, 500)
  })
}

function backdrop(c: CanvasRenderingContext2D, t: number, idx: number, amp: number) {
  const bg = c.createRadialGradient(460 + (idx % 3) * 180, idx % 2 ? 350 : 390, 30, 640, 360, 780)
  bg.addColorStop(0, idx === 4 ? '#1b1615' : idx === 2 ? '#161a24' : '#1f1512')
  bg.addColorStop(0.45, '#101218')
  bg.addColorStop(1, '#08090c')
  c.fillStyle = bg
  c.fillRect(0, 0, W, H)

  const drift = (t * 0.18) % 1
  for (let r = 0; r < 13; r += 1) {
    const d = (r + drift) / 13
    const y = 478 + d ** 1.55 * 232
    const sp = 520 + d * 920
    c.fillStyle = `rgba(243,242,238,${(Math.sin(d * Math.PI) * (0.04 + d * 0.13)).toFixed(3)})`
    for (let k = 0; k < 24; k += 1) {
      c.beginPath()
      c.arc(640 + (k / 23 - 0.5) * sp * 2, y, 0.95 + d * 1.3, 0, Math.PI * 2)
      c.fill()
    }
  }

  const hl = c.createRadialGradient(640, 374, 20, 640, 374, 430)
  hl.addColorStop(0, `rgba(255,90,31,${(0.03 + amp * 0.07).toFixed(3)})`)
  hl.addColorStop(1, 'rgba(255,90,31,0)')
  c.fillStyle = hl
  c.fillRect(0, 0, W, H)
}

function hud(c: CanvasRenderingContext2D, scList: SceneMeta[], idx: number, code: string, t: number, dur: number, amp: number, play: boolean) {
  const sc = scList[idx] ?? scList[0]
  dot(c, 64, 52, 4.2, S, 8 + amp * 12)
  tx(c, `${sc.index} · ${sc.label.toUpperCase()}  ·  ${code}`, 78, 56, SL, 12.5)

  let cx = 64
  scList.forEach((it, i) => {
    const lb = it.label.toUpperCase()
    tx(c, lb, cx, 82, i === idx ? WH : i < idx ? GL : FAIN, 11.5)
    cx += c.measureText(lb).width
    if (i < scList.length - 1) {
      tx(c, '  →  ', cx, 82, 'rgba(243,242,238,0.22)', 11.5)
      cx += c.measureText('  →  ').width
    }
  })

  const eqX = W - 262
  tx(c, 'VOZ SINTÉTICA · RICKY (ES)', eqX + 34, 56, 'rgba(243,242,238,0.58)', 11)
  for (let i = 0; i < 5; i += 1) {
    const bh = 4 + amp * (play ? 0.35 + 0.65 * Math.abs(Math.sin(t * 7.5 + i * 1.15)) : 0.28) * 14
    box(c, eqX + i * 5.5, 56 - bh, 3, bh, i === 2 ? WH : S)
  }

  c.font = `700 11px ${M}`
  const bw = c.measureText(sc.badge).width
  box(c, W - 82 - bw, 68, bw + 18, 22, 'rgba(255,90,31,0.16)')
  tx(c, sc.badge, W - 73 - bw, 83, SL, 11)

  const bw2 = W - 128
  box(c, 64, 668, bw2, 3, 'rgba(243,242,238,0.12)')
  scList.slice(1).forEach(s => box(c, 64 + cl(s.start / Math.max(1, dur)) * bw2, 665, 1.5, 9, FAIN))
  const fw = cl(t / Math.max(1, dur)) * bw2
  const rg = c.createLinearGradient(64, 0, 64 + Math.max(20, fw), 0)
  rg.addColorStop(0, S)
  rg.addColorStop(1, '#FF946E')
  c.fillStyle = rg
  c.fillRect(64, 668, fw, 3)
  dot(c, 64 + fw, 669.5, 3.6, WH, 10)
  tx(c, `${clk(t)} / ${clk(dur)}`, W - 64, 694, 'rgba(243,242,238,0.52)', 11.5, 1, 700, 'right')
}

function arc(
  c: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  p: number,
  col: string,
  w = 2.5,
  blur = 12,
  dash = 0,
  sparkT?: number,
  sr = 4,
) {
  if (p <= 0.01) return
  c.save()
  c.strokeStyle = col
  c.lineWidth = w
  c.lineCap = 'round'
  if (blur) { c.shadowColor = col; c.shadowBlur = blur }
  if (dash) c.setLineDash([6, 6])
  c.beginPath()
  const maxS = Math.max(1, Math.floor(36 * cl(p)))
  for (let i = 0; i <= maxS; i += 1) {
    const u = i / 36
    const q = 1 - u
    const px = q * q * x0 + 2 * q * u * cx + u * u * x1
    const py = q * q * y0 + 2 * q * u * cy + u * u * y1
    if (i === 0) c.moveTo(px, py)
    else c.lineTo(px, py)
  }
  c.stroke()
  c.restore()
  if (sparkT !== undefined) {
    const u = ((sparkT % 1) + 1) % 1
    const q = 1 - u
    dot(c, q * q * x0 + 2 * q * u * cx + u * u * x1, q * q * y0 + 2 * q * u * cy + u * u * y1, sr, WH, 14)
  }
}

const PAL: Record<string, string> = {
  S, SL, B, BL, G, GL, R, RL, W: WH, P: PP, D: DIM, F: FAIN, C: CARD,
  BD, BG: BG_G, BR: BG_R, BS: BG_S, BB: 'rgba(96,165,250,0.14)', Y: '#F59E0B', DK: '#14161D', N: 'none',
}
const pal = (k?: string) => (k ? (PAL[k] ?? k) : undefined)

type SpecOp = readonly [string, ...unknown[]]
type SpecGroup = readonly [number, number, number, number, number, readonly SpecOp[]]

function renderSpec(e: Env, groups: readonly SpecGroup[]) {
  const { c, t, op, amp, cp } = e
  const runOp = (o: SpecOp, a: number) => {
    const k = o[0]
    if (k === 'H') beatHead(c, o[1] as string, o[2] as string, a)
    else if (k === 'R') rrect(c, o[1] as number, o[2] as number, o[3] as number, o[4] as number, o[5] as number, pal(o[6] as string) ?? CARD, pal(o[7] as string), (o[8] as number) || 1.5, (o[9] as number) || 0)
    else if (k === 'T') {
      const al = o[8] === 'c' ? 'center' : o[8] === 'r' ? 'right' : 'left'
      tx(c, o[1] as string, o[2] as number, o[3] as number, pal(o[4] as string) ?? WH, (o[5] as number) || 12.5, o[6] === undefined ? 1 : (o[6] as number), (o[7] as number) || 400, al)
    } else if (k === 'P') pill(c, o[1] as number, o[2] as number, o[3] as string, pal(o[4] as string) ?? WH, pal(o[5] as string) ?? CARD, pal(o[6] as string), (o[7] as number) || 12)
    else if (k === 'A') arrow(c, o[1] as number, o[2] as number, o[3] as number, o[4] as number, eo(pr(cp, (o[8] as number) || 0, (o[9] as number) || 0.01)), pal(o[5] as string) ?? S, (o[6] as number) || 2.5, (o[7] as number) || 0)
    else if (k === 'Q') {
      const sp = (o[10] as number) || 0
      arc(c, o[1] as number, o[2] as number, o[3] as number, o[4] as number, o[5] as number, o[6] as number, eo(pr(cp, (o[11] as number) || 0, (o[12] as number) || 0.01)), pal(o[7] as string) ?? S, (o[8] as number) || 2.5, 12, (o[9] as number) || 0, sp ? t * sp : undefined)
    } else if (k === 'L') {
      c.save()
      c.strokeStyle = pal(o[5] as string) ?? FAIN
      c.lineWidth = (o[6] as number) || 1.8
      if (o[7]) c.setLineDash([6, 5])
      c.beginPath()
      c.moveTo(o[1] as number, o[2] as number)
      c.lineTo(o[3] as number, o[4] as number)
      c.stroke()
      c.restore()
    } else if (k === 'D') {
      const bl = (o[6] as number) || 0
      const on = !bl || Math.sin(t * bl + (o[1] as number) * 0.07) > -0.25
      dot(c, o[1] as number, o[2] as number, (o[3] as number) + (o[7] ? amp * 2.5 : 0), on ? (pal(o[4] as string) ?? S) : 'rgba(243,242,238,0.16)', on ? ((o[5] as number) || 0) : 0)
    } else if (k === 'K') lock(c, o[1] as number, o[2] as number, pal(o[3] as string) ?? SL)
    else if (k === 'B') {
      const p = eo(pr(cp, (o[7] as number) || 0, (o[8] as number) || 0.01))
      const [x, y, w, h] = [o[1] as number, o[2] as number, o[3] as number, o[4] as number]
      rrect(c, x, y, w, h, h / 2, 'rgba(243,242,238,0.1)')
      rrect(c, x, y, Math.max(h, w * (o[5] as number) * p), h, h / 2, pal(o[6] as string) ?? S)
    } else if (k === 'G') {
      const p = eo(pr(cp, (o[6] as number) || 0, (o[7] as number) || 0.01))
      const [cx, cy, r, col] = [o[1] as number, o[2] as number, o[3] as number, pal(o[5] as string) ?? S]
      c.save()
      c.lineWidth = 7
      c.lineCap = 'round'
      c.strokeStyle = 'rgba(243,242,238,0.14)'
      c.beginPath(); c.arc(cx, cy, r, Math.PI, Math.PI * 2); c.stroke()
      c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 10
      c.beginPath(); c.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * (o[4] as number) * p); c.stroke()
      c.restore()
    } else if (k === 'M') {
      const m = eio(pr(cp, o[5] as number, o[6] as number))
      c.save()
      c.translate((o[1] as number) + ((o[3] as number) - (o[1] as number)) * m, (o[2] as number) + ((o[4] as number) - (o[2] as number)) * m)
      ;(o[7] as readonly SpecOp[]).forEach(ch => runOp(ch, a))
      c.restore()
    }
  }
  groups.forEach(([a0, a1, d0, d1, endA, ops]) => {
    const fin = eo(pr(cp, a0, a1))
    const fout = d0 <= 1 ? 1 - eo(pr(cp, d0, d1)) * (1 - endA) : 1
    const ga = op * fin * fout
    fade(c, ga, () => ops.forEach(o => runOp(o, ga)))
  })
}

const renderers: Record<string, (e: Env) => void> = {
  'curso-1': renderCurso1,
  'curso-2': renderCurso2,
  'curso-3': renderCurso3,
  'curso-4': renderCurso4,
  'curso-5': renderCurso5,
}
const bespokeCueCourses = new Set(['curso-1', 'curso-2', 'curso-3', 'curso-4', 'curso-5'])

// ============================================================================
// Stage Controller
// ============================================================================
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

document.querySelectorAll<HTMLElement>('[data-genai-canvas-stage]').forEach(stage => {
  const q = <T extends Element>(sel: string) => stage.querySelector<T>(sel)
  const canvas = q<HTMLCanvasElement>('[data-gax-canvas]')
  const c = canvas?.getContext('2d')
  const audio = q<HTMLAudioElement>('[data-gax-audio]')
  const posterPlay = q<HTMLButtonElement>('[data-gax-poster-play]')
  const toggleBtn = q<HTMLButtonElement>('[data-gax-toggle]')
  const playIc = toggleBtn?.querySelector<HTMLElement>('[data-gax-icon-play]')
  const pauseIc = toggleBtn?.querySelector<HTMLElement>('[data-gax-icon-pause]')
  const scrub = q<HTMLButtonElement>('[data-gax-scrub]')
  const fill = q<HTMLElement>('[data-gax-fill]')
  const rateBtn = q<HTMLButtonElement>('[data-gax-rate]')
  const scOut = q<HTMLElement>('[data-gax-scene-readout]')
  const tOut = q<HTMLElement>('[data-gax-time]')
  const capT = q<HTMLElement>('[data-gax-caption-time]')
  const capTag = q<HTMLElement>('[data-gax-caption-tag]')
  const capTxt = q<HTMLElement>('[data-gax-caption-text]')
  const sBtns = [...stage.querySelectorAll<HTMLButtonElement>('[data-gax-jump-scene]')]

  if (!canvas || !c) return

  const cid = stage.dataset.courseId ?? 'curso-1'
  const code = (stage.dataset.courseLabel ?? cid).toUpperCase()
  const fbDur = Number(stage.dataset.audioDuration ?? 100) || 100
  const fps = Number(stage.dataset.envelopeFps ?? 15) || 15
  const env = decodeEnv(stage.dataset.envelope ?? '')
  let scenes: SceneMeta[] = []
  let cues: CueMeta[] = []
  let copy: string[][] = []
  let spec: SpecGroup[][] = []
  try {
    scenes = JSON.parse(stage.dataset.audioScenes ?? '[]')
    cues = JSON.parse(stage.dataset.audioCues ?? '[]')
    copy = JSON.parse(q('[data-gax-copy]')?.textContent ?? '[]')
    spec = JSON.parse(q('[data-gax-spec]')?.textContent ?? '[]')
  } catch { return }
  if (!scenes.length || !cues.length) return

  const drawCourse = renderers[cid] ?? renderCurso1
  const rates = [1, 1.25, 1.5]
  let rIdx = 0
  let vTime = 0
  let raf = 0
  let inView = true

  const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1))
  canvas.width = W * dpr
  canvas.height = H * dpr
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  stage.dataset.canvasReady = 'true'

  const dur = () => (audio && Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : fbDur)

  const setPlayUI = (play: boolean) => {
    stage.dataset.playing = String(play)
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(play))
      const lb = play ? toggleBtn.dataset.labelPause : toggleBtn.dataset.labelPlay
      if (lb) toggleBtn.setAttribute('aria-label', lb)
    }
    if (playIc) playIc.hidden = play
    if (pauseIc) pauseIc.hidden = !play
    if (posterPlay) posterPlay.hidden = play
  }

  const draw = (time: number, play: boolean) => {
    const d = dur()
    const t = cl(time, 0, d)
    const hasSpec = spec.length === cues.length
    const byCue = hasSpec || copy.length === cues.length || bespokeCueCourses.has(cid)
    let idx = 0
    for (let i = 0; i < scenes.length; i += 1) if (t + 0.05 >= scenes[i].start) idx = i
    let cIdx = 0
    for (let i = 0; i < cues.length; i += 1) if (t + 0.06 >= cues[i].start) cIdx = i

    const sc = scenes[idx]
    const cu = cues[cIdx]
    const nearStart = Math.abs(t - sc.start) < 0.08
    const rt = reduced || (!play && nearStart)
      ? byCue
        ? cu.start + (cu.end - cu.start) * 0.78
        : sc.start + (sc.end - sc.start) * 0.58
      : t
    const amp = sampleAmp(env, fps, rt, play && !reduced)

    backdrop(c, rt, idx, amp)
    const span = Math.max(0.5, sc.end - sc.start)
    const lt = Math.max(0, rt - sc.start)
    const cEnd = cIdx < cues.length - 1 ? cues[cIdx + 1].start : d
    const cSpan = Math.max(0.5, cu.end - cu.start)
    const cp = cl((rt - cu.start) / cSpan)
    const op = reduced || !play
      ? 1
      : byCue
        ? Math.min(eo(pr(rt, cu.start, cu.start + 0.18)), cIdx < cues.length - 1 ? 1 - eo(pr(rt, cEnd - 0.16, cEnd)) : 1)
        : Math.min(eo(pr(rt, sc.start, sc.start + 0.28)), idx < scenes.length - 1 ? 1 - eo(pr(rt, sc.end - 0.28, sc.end)) : 1)

    const envObj: Env = {
      c,
      t: rt,
      lt,
      p: cl(lt / span),
      op: Math.max(0.05, op),
      amp,
      si: idx,
      ci: cIdx,
      cp,
      k: (byCue ? copy[cIdx] : copy[idx]) ?? [],
    }
    fade(c, envObj.op, () => (hasSpec ? renderSpec(envObj, spec[cIdx]) : drawCourse(envObj)))
    if (byCue) hudClean(c, scenes, idx, code, t, d, amp, play && !reduced)
    else hud(c, scenes, idx, code, t, d, amp, play && !reduced)
  }

  const apply = (time: number) => {
    const d = dur()
    const t = cl(time, 0, d)
    vTime = t
    const play = Boolean(audio && !audio.paused && !audio.ended)
    if (fill) fill.style.width = `${(d > 0 ? (t / d) * 100 : 0).toFixed(2)}%`
    if (tOut) tOut.textContent = `${clk(t)} / ${clk(d)}`

    let cue = cues[0]
    for (const item of cues) if (t + 0.06 >= item.start) cue = item
    const sc = scenes.find(s => s.id === cue.sceneId) ?? scenes[0]
    stage.dataset.activeScene = sc.id
    stage.dataset.activeFocus = cue.focus
    if (scOut) scOut.textContent = `${sc.index} · ${sc.label}`
    sBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.gaxJumpScene === sc.id)))
    if (capT) capT.textContent = clk(cue.start)
    if (capTag) capTag.textContent = cue.tag
    if (capTxt && capTxt.textContent !== cue.display) capTxt.textContent = cue.display
    draw(t, play)
  }

  const stop = () => { if (raf) { cancelAnimationFrame(raf); raf = 0 } }
  const tick = () => {
    if (!audio || audio.paused || audio.ended || !inView || reduced) { raf = 0; return }
    apply(audio.currentTime)
    raf = requestAnimationFrame(tick)
  }

  const seek = (sec: number, auto: boolean) => {
    const tgt = cl(sec, 0, Math.max(0, dur() - 0.05))
    apply(tgt)
    if (!audio) return
    const go = () => {
      try { audio.currentTime = tgt } catch { /* noop */ }
      if (auto) audio.play().catch(() => setPlayUI(false))
    }
    if (audio.readyState >= 1) go()
    else if (auto) { audio.addEventListener('loadedmetadata', go, { once: true }); audio.load() }
  }

  const toggle = () => {
    if (!audio) return
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0
      else if (vTime > 0 && audio.readyState === 0) { seek(vTime, true); return }
      audio.play().catch(() => setPlayUI(false))
    } else audio.pause()
  }

  if (audio) {
    audio.addEventListener('play', () => { setPlayUI(true); if (!reduced && !raf) raf = requestAnimationFrame(tick) })
    audio.addEventListener('pause', () => { setPlayUI(false); stop(); apply(audio.currentTime) })
    audio.addEventListener('ended', () => { setPlayUI(false); stop(); apply(dur()) })
    audio.addEventListener('timeupdate', () => apply(audio.currentTime))
    audio.addEventListener('loadedmetadata', () => {
      if (vTime > 0 && Math.abs(audio.currentTime - vTime) > 0.25) audio.currentTime = vTime
      apply(audio.currentTime || vTime)
    })
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => {
      inView = Boolean(es[0]?.isIntersecting)
      if (inView && audio && !audio.paused && !reduced && !raf) raf = requestAnimationFrame(tick)
      else if (!inView) stop()
    }, { threshold: 0.05 }).observe(stage)
  }

  posterPlay?.addEventListener('click', toggle)
  toggleBtn?.addEventListener('click', toggle)
  rateBtn?.addEventListener('click', () => {
    rIdx = (rIdx + 1) % rates.length
    const rate = rates[rIdx]
    if (audio) audio.playbackRate = rate
    const lb = `${String(rate).replace('.', ',')}×`
    rateBtn.textContent = lb
    rateBtn.setAttribute('aria-label', `Cambiar velocidad de reproducción (actual ${lb})`)
  })
  scrub?.addEventListener('click', ev => {
    const r = scrub.getBoundingClientRect()
    seek((r.width > 0 ? cl((ev.clientX - r.left) / r.width) : 0) * dur(), Boolean(audio && !audio.paused))
  })
  sBtns.forEach(b => b.addEventListener('click', () => {
    const tgt = Number(b.dataset.gaxTimeTarget ?? 0)
    if (Number.isFinite(tgt)) seek(tgt, Boolean(audio && !audio.paused))
  }))

  ;(stage as HTMLElement & { __renderAt?: (sec: number) => void }).__renderAt = sec => {
    apply(sec)
    draw(sec, true)
  }

  setPlayUI(false)
  apply(0)
  document.fonts?.ready.then(() => apply(vTime))
})
