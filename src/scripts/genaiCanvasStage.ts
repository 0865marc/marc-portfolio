// Live 60fps HiDPI Canvas 2.5D kinetic engine for /genai/curso-1/ .. /genai/curso-5/
// Driven by ElevenLabs character timestamps + compact 15 Hz base36 RMS speech envelope.
// Course-specific copy is SSR-injected per subroute via <script type="application/json" data-gax-copy>.
import { renderCurso3 } from './genaiScenes/curso3'
import { renderCurso4 } from './genaiScenes/curso4'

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

const lego = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string, fill: string, text: string, sub: string, tabRight = false) => {
  for (let i = 0; i < 3; i += 1) rrect(c, x + 26 + i * ((w - 76) / 2), y - 11, 24, 12, 4, fill, col, 1.8)
  rrect(c, x, y, w, h, 12, fill, col, 2.2)
  if (tabRight) rrect(c, x + w - 2, y + h / 2 - 14, 16, 28, 6, fill, col, 2)
  tx(c, text, x + w / 2, y + h / 2 + 4, WH, 30, 0, 500, 'center')
  tx(c, sub, x + w / 2, y + h + 26, col, 11.5, 1, 700, 'center')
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

function head(e: Env) {
  const ent = eo(pr(e.lt, 0, 0.65))
  const dy = (1 - ent) * 14
  fade(e.c, e.op * ent, () => {
    tx(e.c, e.k[0] ?? '', 64, 154 + dy, WH, 46, 0, 500)
    tx(e.c, e.k[1] ?? '', 64 + e.c.measureText(`${e.k[0] ?? ''} `).width, 154 + dy, S, 46, 0, 500)
    tx(e.c, e.k[2] ?? '', 64, 188 + dy, DIM, 18, 0, 300)
  })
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

function node(c: CanvasRenderingContext2D, x: number, y: number, lb: string, sub: string, col: string, act = false, amp = 0.3) {
  dot(c, x, y, act ? 9 + amp * 3 : 5.5, act ? WH : col, act ? 20 + amp * 12 : 10)
  if (act) {
    c.save()
    c.strokeStyle = col
    c.lineWidth = 1.6
    c.beginPath()
    c.arc(x, y, 17 + amp * 5, 0, Math.PI * 2)
    c.stroke()
    c.restore()
  }
  tx(c, lb, x, y + 38, act ? WH : 'rgba(243,242,238,0.82)', act ? 22 : 18, 0, act ? 500 : 400, 'center')
  if (sub) tx(c, sub, x, y + 58, col, 11, 1, 700, 'center')
}

function word(c: CanvasRenderingContext2D, x: number, y: number, w: string, sub: string, col: string, lit = false, bw = 86) {
  tx(c, w, x, y, lit ? WH : 'rgba(243,242,238,0.68)', lit ? 26 : 22, 0, lit ? 500 : 300, 'center')
  c.save()
  c.fillStyle = col
  if (lit) { c.shadowColor = col; c.shadowBlur = 12 }
  c.fillRect(x - bw / 2, y + 10, bw, lit ? 3.5 : 1.6)
  c.restore()
  tx(c, sub, x, y + 30, col, 10.5, 1, 700, 'center')
}

function ribbon(c: CanvasRenderingContext2D, x0: number, x1: number, y: number, t: number, amp: number, col = S) {
  c.save()
  c.beginPath()
  for (let x = x0; x <= x1; x += 6) {
    const dy = Math.sin(((x - x0) / Math.max(1, x1 - x0)) * Math.PI) * (12 + amp * 34) * Math.sin(x * 0.024 - t * 4.4)
    if (x === x0) c.moveTo(x, y + dy)
    else c.lineTo(x, y + dy)
  }
  c.strokeStyle = col
  c.lineWidth = 2.6
  c.shadowColor = col
  c.shadowBlur = 12
  c.stroke()
  c.restore()
}

function chain(e: Env, items: ReadonlyArray<readonly [string, string, number, string, number?]>, y: number, archY: number, stag = 0.08) {
  items.forEach(([lb, sub, x, col, h], i) => {
    const np = stag ? eo(pr(e.p, i * stag, 0.32 + i * stag)) : 1
    fade(e.c, e.op * np, () => {
      node(e.c, x, y, lb, sub, col, Boolean(h), e.amp)
      if (i < items.length - 1) {
        const nx = items[i + 1][2]
        arc(e.c, x + 26, y, (x + nx) / 2, archY, nx - 26, y, np, S, 2.5, 12, 0, e.t * 0.78 + i * 0.28)
      }
    })
  })
}

// ============================================================================
// CURSO 01 (v2) · 10 clean, single-focus cue-synchronized beats
// ============================================================================
function renderC1(e: Env) {
  const { c, op, amp, ci, cp, k } = e

  if (ci === 0) {
    // Beat 1A (0..0.44): "perro" -> Red Neuronal -> [0.42, -0.18, 0.91]
    const a1 = cp < 0.46 ? eo(pr(cp, 0, 0.06)) * (1 - eo(pr(cp, 0.40, 0.46))) : 0
    if (a1 > 0.01) {
      beatHead(c, k[0], k[1], op * a1)
      fade(c, op * a1, () => {
        rrect(c, 96, 290, 270, 176, 18, CARD, BD, 1.5)
        tx(c, k[4], 231, 330, DIM, 11.5, 1, 700, 'center')
        tx(c, k[5], 231, 404, WH, 44, 0, 500, 'center')

        const numOn = eo(pr(cp, 0.14, 0.24))
        rrect(c, 496, 250, 288, 256, 20, CARD, numOn > 0.4 ? GL : RL, 2)
        tx(c, k[6], 640, 288, WH, 12.5, 1, 700, 'center')
        for (let col = 0; col < 3; col += 1) {
          for (let row = 0; row < 3; row += 1) {
            const nx = 564 + col * 76
            const ny = 340 + row * 48
            if (col < 2) {
              for (let r2 = 0; r2 < 3; r2 += 1) {
                c.strokeStyle = numOn > 0.4 ? BG_G : BG_R
                c.lineWidth = 1.4
                c.beginPath()
                c.moveTo(nx, ny)
                c.lineTo(nx + 76, 340 + r2 * 48)
                c.stroke()
              }
            }
            dot(c, nx, ny, 7, numOn > 0.4 ? GL : RL, numOn > 0.4 ? 10 : 0)
          }
        }
        pill(c, 640, 534, numOn > 0.4 ? k[8] : k[7], numOn > 0.4 ? GL : RL, numOn > 0.4 ? BG_G : BG_R)
        arrow(c, 378, 378, 484, 378, eo(pr(cp, 0.03, 0.12)), numOn > 0.4 ? FAIN : RL, 3)

        fade(c, op * a1 * numOn, () => {
          arrow(c, 796, 378, 902, 378, numOn, GL, 3)
          rrect(c, 914, 290, 270, 176, 18, BG_G, GL, 2)
          tx(c, k[9], 1049, 330, GL, 11.5, 1, 700, 'center')
          tx(c, k[10], 1049, 396, WH, 22, 1, 700, 'center')
        })
      })
    }

    // Beat 1B (0.43..1.00): 5 orderly labeled cards -> focus purely on Transformer
    const b1 = eo(pr(cp, 0.43, 0.50))
    if (b1 > 0.01) {
      beatHead(c, k[2], k[3], op * b1)
      const focusT = eio(pr(cp, 0.62, 0.76))
      const cw = 204
      const gap = 24
      for (let i = 0; i < 5; i += 1) {
        const enter = eo(pr(cp, 0.44 + i * 0.025, 0.54 + i * 0.025))
        const isHero = i === 4
        const dim = isHero ? 1 : 1 - focusT * 0.76
        const x = 82 + i * (cw + gap)
        const y = 248 + (1 - enter) * 24 + (isHero ? -focusT * 18 : focusT * 12)
        fade(c, op * b1 * enter * dim, () => {
          rrect(c, x, y, cw, 228, 18, isHero && focusT > 0.2 ? BG_S : CARD, isHero && focusT > 0.2 ? S : BD, isHero && focusT > 0.2 ? 2.4 : 1.4)
          pill(c, x + cw / 2, y + 26, k[12 + i * 3], isHero ? SL : i === 3 ? BL : DIM, isHero ? BG_S : CARD, isHero ? S : BD, 10.5)
          tx(c, k[11 + i * 3], x + cw / 2, y + 118, WH, isHero ? 26 : 24, 0, 500, 'center')
          tx(c, k[13 + i * 3], x + cw / 2, y + 162, isHero ? PP : DIM, 15, 0, 300, 'center')
          if (isHero && focusT > 0.2) dot(c, x + cw / 2, y + 200, 5 + amp * 2.5, S, 14)
        })
      }
      fade(c, op * focusT, () => pill(c, 640, 544, k[26], GL, BG_G, GL, 13))
    }
  } else if (ci === 1) {
    // c02: FLAN-T5 chat turns + frozen padlock + resending history
    beatHead(c, k[0], k[1], op)
    const p1 = eo(pr(cp, 0.02, 0.20))
    const p2 = eo(pr(cp, 0.34, 0.50))
    const p3 = eo(pr(cp, 0.62, 0.78))

    rrect(c, 550, 240, 270, 260, 20, CARD, p3 > 0.4 ? GL : B, 2)
    lock(c, 685, 310, p3 > 0.4 ? GL : BL)
    tx(c, k[5], 685, 378, WH, 30, 0, 500, 'center')
    pill(c, 685, 404, k[6], BL, CARD, B, 11)
    tx(c, k[7], 685, 466, DIM, 11.5, 1, 700, 'center')

    const t1Alpha = p3 > 0.1 ? 1 : 1 - p2 * 0.72
    fade(c, op * p1 * t1Alpha, () => {
      rrect(c, 84, 210, 360, 108, 16, CARD, p3 > 0.2 ? GL : BD, p3 > 0.2 ? 2 : 1.4)
      tx(c, p2 > 0.2 && p3 < 0.2 ? k[8] : k[2], 108, 242, p2 > 0.2 && p3 < 0.2 ? RL : SL, 11.5)
      tx(c, k[3], 108, 286, WH, 26, 0, 500)
    })

    fade(c, op * p2, () => {
      rrect(c, 84, 368, 360, 108, 16, CARD, p3 > 0.2 ? GL : S, 2)
      tx(c, k[9], 108, 400, p3 > 0.2 ? GL : SL, 11.5)
      tx(c, k[10], 108, 444, WH, 26, 0, 500)
    })

    fade(c, op * p3, () => {
      rrect(c, 66, 194, 396, 300, 22, CARD, GL, 2.2, 1)
      pill(c, 264, 524, k[12], GL, BG_G, GL, 12)
    })

    arrow(c, 456, p2 > 0.2 && p3 < 0.2 ? 422 : 340, 538, 370, p1, p3 > 0.2 ? GL : p2 > 0.2 ? RL : S, 3)
    arrow(c, 832, 370, 916, 370, p1, p3 > 0.2 ? GL : p2 > 0.2 ? RL : BL, 3)

    const outCol = p3 > 0.3 ? GL : p2 > 0.3 ? RL : BL
    const outTxt = p3 > 0.3 ? k[13] : p2 > 0.3 ? k[11] : k[4]
    rrect(c, 928, 296, 272, 148, 18, p3 > 0.3 ? BG_G : p2 > 0.3 ? BG_R : CARD, outCol, 2)
    tx(c, 'RESPUESTA', 1064, 336, outCol, 11.5, 1, 700, 'center')
    tx(c, outTxt, 1064, 394, WH, 25, 0, 500, 'center')
  } else if (ci === 2) {
    beatHead(c, k[0], k[1], op)
    const pW = eo(pr(cp, 0.02, 0.45))
    const pErr = eo(pr(cp, 0.34, 0.56))
    const pC = eo(pr(cp, 0.6, 0.92))

    fade(c, op * (1 - pC * 0.56), () => {
      rrect(c, 72, 166, 1136, 212, 18, CARD, pErr > 0.3 ? RL : BD, 1.5)
      tx(c, k[2], 100, 202, RL, 12.5)
      for (let i = 0; i < 4; i += 1) {
        const ti = eo(pr(cp, 0.04 + i * 0.06, 0.16 + i * 0.06))
        fade(c, op * ti * (1 - pC * 0.56), () => {
          rrect(c, 100 + i * 144, 232, 130, 62, 12, CARD, BD, 1.2)
          tx(c, k[3 + i], 165 + i * 144, 266, WH, 20, 0, 400, 'center')
          tx(c, `#${910 + i}`, 165 + i * 144, 284, DIM, 10.5, 1, 700, 'center')
        })
      }
      fade(c, op * pErr * (1 - pC * 0.56), () => {
        rrect(c, 676, 232, 146, 62, 12, BG_R, RL, 1.8)
        tx(c, k[7], 749, 264, RL, 20, 0, 500, 'center')
        tx(c, k[8], 749, 326, RL, 11.5, 1, 700, 'center')
      })
      tx(c, k[9], 872, 236, DIM, 11.5)
      rrect(c, 872, 250, 304, 26, 8, CARD)
      rrect(c, 872, 250, Math.max(24, 304 * pW), 26, 8, R)
      tx(c, k[10], 872, 306, RL, 13)
    })

    fade(c, op * pC, () => {
      rrect(c, 72, 412, 1136, 212, 18, CARD, BL, 1.6)
      tx(c, k[11], 100, 448, BL, 12.5)
      k[12].split(',').forEach((ch, i) => {
        const ci2 = eo(pr(cp, 0.62 + i * 0.02, 0.72 + i * 0.02))
        fade(c, op * pC * ci2, () => {
          rrect(c, 100 + i * 66, 480, 56, 62, 10, CARD, B, 1.4)
          tx(c, ch, 128 + i * 66, 514, WH, 22, 0, 500, 'center')
          tx(c, `${i}`, 128 + i * 66, 534, BL, 10, 1, 700, 'center')
        })
      })
      tx(c, k[13], 872, 482, DIM, 11.5)
      rrect(c, 872, 496, 304, 26, 8, CARD)
      rrect(c, 872, 496, Math.max(24, 304 * pC), 26, 8, '#F59E0B')
      tx(c, k[14], 872, 552, SL, 13)
    })
  } else if (ci === 3) {
    beatHead(c, k[0], k[1], op)
    const pCom = eo(pr(cp, 0.04, 0.36))
    const pRare = eo(pr(cp, 0.46, 0.64))
    const pCut = eio(pr(cp, 0.64, 0.84))

    fade(c, op * pCom, () => {
      rrect(c, 72, 166, 1136, 164, 18, CARD, GL, 1.5)
      tx(c, k[2], 104, 202, GL, 12.5)
      ;[k[3], k[4], k[5]].forEach((w, i) => {
        fade(c, op * eo(pr(cp, 0.06 + i * 0.08, 0.22 + i * 0.08)), () => {
          rrect(c, 104 + i * 240, 228, 208, 72, 14, BG_G, GL, 1.8)
          tx(c, `"${w}"`, 208 + i * 240, 274, WH, 26, 0, 500, 'center')
        })
      })
      pill(c, 1018, 250, k[6], GL, BG_G, GL, 12)
    })

    fade(c, op * pRare, () => {
      rrect(c, 72, 358, 1136, 236, 18, CARD, S, 1.8)
      tx(c, k[7], 104, 394, SL, 12.5)
      const spread = pCut * 56
      if (pCut < 0.08) {
        rrect(c, 390, 444, 500, 86, 14, CARD, BD, 1.6)
        tx(c, `"${k[8]}"`, 640, 498, WH, 34, 0, 500, 'center')
      } else {
        lego(c, 360 - spread, 442, 276, 86, S, BG_S, k[9], k[10], true)
        lego(c, 646 + spread, 442, 250, 86, GL, BG_G, k[11], k[12], false)
      }
      if (pCut > 0.05 && pCut < 0.65) {
        c.save()
        c.strokeStyle = S
        c.lineWidth = 3
        c.shadowColor = S
        c.shadowBlur = 16
        c.beginPath()
        c.moveTo(640, 424)
        c.lineTo(640, 544)
        c.stroke()
        c.restore()
      }
    })
    fade(c, op * eo(pr(cp, 0.78, 0.94)), () => pill(c, 640, 622, k[13], GL, BG_G, GL, 12.5))
  } else if (ci === 4) {
    beatHead(c, k[0], k[1], op)
    const pD = eo(pr(cp, 0.02, 0.32))
    const pL = eo(pr(cp, 0.36, 0.58))
    const pOpen = eio(pr(cp, 0.62, 0.86))

    fade(c, op * pD, () => {
      for (let i = 0; i < 3; i += 1) {
        const x = 156 + i * 336
        rrect(c, x, 166, 296, 86, 14, CARD, BD, 1.4)
        tx(c, k[2 + i * 2], x + 82, 218, WH, 24, 0, 500, 'center')
        arrow(c, x + 148, 209, x + 188, 209, pD, S, 2.5)
        pill(c, x + 236, 195, k[3 + i * 2], SL, BG_S, S, 13)
      }
    })

    fade(c, op * pL, () => {
      rrect(c, 108, 304, 420, 296, 20, BG_G, GL, 2)
      tx(c, k[14], 332, 386, GL, 12, 1, 700, 'center')
      tx(c, k[15], 332, 444, WH, 20, 1, 700, 'center')
      const doorW = Math.max(24, 420 * (1 - pOpen * 0.94))
      rrect(c, 108, 304, doorW, 296, 20, '#161922', S, 2)
      if (doorW > 180) {
        tx(c, k[8], 108 + doorW / 2, 412, SL, 13, 1, 700, 'center')
        tx(c, k[9], 108 + doorW / 2, 466, WH, 32, 0, 500, 'center')
      }

      rrect(c, 558, 396, 164, 110, 16, BG_R, RL, 1.8)
      tx(c, k[12], 640, 444, RL, 20, 1, 700, 'center')
      tx(c, k[13], 640, 478, DIM, 11, 1, 700, 'center')

      fade(c, op * pL * (1 - pOpen * 0.45), () => {
        rrect(c, 752, 304, 420, 296, 20, '#161922', BD, 1.6)
        tx(c, k[10], 962, 412, BL, 13, 1, 700, 'center')
        tx(c, k[11], 962, 466, WH, 32, 0, 500, 'center')
      })
    })
  } else if (ci === 5) {
    beatHead(c, k[0], k[1], op)
    const pM = eo(pr(cp, 0.04, 0.48))
    const pT = eo(pr(cp, 0.62, 0.88))

    fade(c, op * (1 - pT * 0.5), () => {
      rrect(c, 92, 174, 370, 212, 18, CARD, BL, 1.8)
      tx(c, k[2], 277, 214, BL, 12.5, 1, 700, 'center')
      tx(c, k[3], 277, 282, WH, 34, 0, 500, 'center')
      pill(c, 277, 324, k[4], SL, BG_S, S, 13)

      arrow(c, 476, 280, 796, 280, pM, S, 3.2)
      pill(c, 636, 240, k[4], WH, S, S, 13)

      rrect(c, 818, 174, 370, 212, 18, BG_R, RL, 1.8)
      tx(c, k[5], 1003, 214, RL, 12.5, 1, 700, 'center')
      tx(c, k[6], 1003, 260, DIM, 12, 1, 700, 'center')
      tx(c, k[7], 1003, 322, RL, 34, 0, 500, 'center')

      pill(c, 470, 412, k[8], GL, BG_G, GL, 12.5)
      pill(c, 810, 412, k[9], RL, BG_R, RL, 12.5)
    })

    fade(c, op * pT, () => {
      rrect(c, 92, 488, 620, 134, 18, BG_G, GL, 2)
      lock(c, 152, 556, GL)
      tx(c, k[10], 192, 542, GL, 14)
      tx(c, k[11], 192, 578, WH, 22, 0, 500)

      rrect(c, 748, 488, 440, 134, 18, CARD, RL, 1.6, 1)
      tx(c, k[12], 784, 542, RL, 14)
      tx(c, k[13], 784, 578, RL, 20, 0, 400)
    })
  } else if (ci === 6) {
    beatHead(c, k[0], k[1], op)
    const p1 = eo(pr(cp, 0.0, 0.16))
    const p2 = eo(pr(cp, 0.26, 0.42))
    const shuf = eio(pr(cp, 0.42, 0.66))
    const p3 = eo(pr(cp, 0.7, 0.88))

    fade(c, op * p1 * (p2 > 0.5 ? 0.55 : 1), () => {
      rrect(c, 72, 174, 344, 444, 18, CARD, p2 < 0.4 ? BL : BD, p2 < 0.4 ? 2.2 : 1.4)
      tx(c, k[2], 100, 218, BL, 16)
      tx(c, k[3], 100, 244, DIM, 11.5)
      for (let i = 0; i < 3; i += 1) {
        rrect(c, 98, 286 + i * 94, 292, 68, 12, CARD, B, 1.2)
        tx(c, k[4 + i], 116, 326 + i * 94, WH, 17, 0, 400)
      }
    })
    arrow(c, 424, 396, 460, 396, p2, S, 2.8)

    fade(c, op * p2 * (p3 > 0.5 ? 0.6 : 1), () => {
      rrect(c, 468, 174, 344, 444, 18, p3 < 0.5 ? BG_S : CARD, p3 < 0.5 ? S : BD, p3 < 0.5 ? 2.4 : 1.4)
      tx(c, k[7], 496, 218, SL, 16)
      tx(c, k[8], 496, 244, DIM, 11.5)
      ;([[286 + shuf * 188, k[4], S], [380, k[5], BD], [474 - shuf * 188, k[6], GL]] as const).forEach(([ry, txt, col]) => {
        rrect(c, 494, ry, 292, 68, 12, CARD, col, 1.8)
        tx(c, txt, 512, ry + 40, WH, 17, 0, 500)
      })
      pill(c, 640, 566, k[9], GL, BG_G, GL, 11.5)
    })
    arrow(c, 820, 396, 856, 396, p3, GL, 2.8)

    fade(c, op * p3, () => {
      rrect(c, 864, 174, 344, 444, 18, BG_G, GL, 2.2)
      tx(c, k[10], 892, 218, GL, 16)
      tx(c, k[11], 892, 244, DIM, 11.5)
      rrect(c, 892, 304, 288, 66, 12, CARD, GL, 1.4)
      tx(c, k[12], 1036, 344, WH, 20, 1, 700, 'center')
      rrect(c, 892, 396, 198, 66, 12, CARD, S, 1.4)
      tx(c, k[13], 991, 436, WH, 20, 1, 700, 'center')
      rrect(c, 1100, 396, 80, 66, 12, 'none', S, 1.6, 1)
      tx(c, '?', 1140, 436, SL, 20, 1, 700, 'center')
      pill(c, 1036, 514, k[14], GL, BG_G, GL, 12)
    })
  } else if (ci === 7) {
    beatHead(c, k[0], k[1], op)
    const pSlide = eio(pr(cp, 0.08, 0.5))
    const pRect = eo(pr(cp, 0.5, 0.84))
    const [x0, y0, cw, ch, gx, gy] = [330, 250, 210, 96, 20, 28]

    fade(c, op * pRect, () => {
      rrect(c, x0 - 26, y0 - 26, cw * 3 + gx * 2 + 52, ch * 2 + gy + 52, 22, CARD, GL, 2.4)
      box(c, x0 - 66, y0, 2, ch * 2 + gy, BL)
      tx(c, k[6], x0 - 116, y0 + ch + 10, BL, 22, 1, 700, 'center')
      tx(c, k[7], x0 - 116, y0 + ch + 32, DIM, 12, 1, 700, 'center')
      box(c, x0, y0 - 52, cw * 3 + gx * 2, 2, GL)
      tx(c, `${k[8]} (${k[9]})`, 640, y0 - 66, GL, 16, 1, 700, 'center')
      pill(c, 640, 566, k[10], GL, BG_G, GL, 12.5)
    })

    ;['12', '7', '31'].forEach((v, j) => {
      const cx = x0 + j * (cw + gx)
      rrect(c, cx, y0, cw, ch, 14, CARD, BD, 1.5)
      tx(c, v, cx + cw / 2, y0 + 58, WH, 30, 1, 700, 'center')
    })
    ;['18', '9'].forEach((v, j) => {
      const cx = x0 + j * (cw + gx)
      rrect(c, cx, y0 + ch + gy, cw, ch, 14, CARD, BD, 1.5)
      tx(c, v, cx + cw / 2, y0 + ch + gy + 58, WH, 30, 1, 700, 'center')
    })
    const px = x0 + 2 * (cw + gx)
    const py = y0 + ch + gy
    rrect(c, px, py, cw, ch, 14, 'none', FAIN, 1.6, 1)
    const slideX = px + (1 - pSlide) * 200
    fade(c, op * cl(pSlide * 3), () => {
      rrect(c, slideX, py, cw, ch, 14, BG_S, S, 2.4)
      tx(c, k[4], slideX + cw / 2, py + 50, WH, 26, 1, 700, 'center')
      tx(c, k[5], slideX + cw / 2, py + 76, SL, 11, 1, 700, 'center')
    })
  } else if (ci === 8) {
    beatHead(c, k[0], k[1], op)
    const pBug = eo(pr(cp, 0.08, 0.36))
    const pFix = eo(pr(cp, 0.64, 0.88))

    rrect(c, 84, 174, 560, 412, 18, CARD, BD, 1.5)
    tx(c, k[2], 116, 214, DIM, 12)
    for (let i = 0; i < 4; i += 1) {
      const ry = 242 + i * 80
      const isBug = i === 0 && pBug > 0.2 && pFix < 0.5
      const isFix = i === 1 && pFix > 0.2
      rrect(c, 112, ry, 504, 64, 12, isFix ? BG_G : isBug ? BG_R : CARD, isFix ? GL : isBug ? RL : BD, isFix || isBug ? 2 : 1.2)
      tx(c, k[3 + i * 3], 148, ry + 41, isFix ? GL : isBug ? RL : BL, 22, 1, 700, 'center')
      tx(c, k[4 + i * 3], 204, ry + 40, WH, 21, 1, 700)
      tx(c, k[5 + i * 3], 348, ry + 39, DIM, 15, 0, 300)
    }

    fade(c, op * pBug * (1 - pFix * 0.58), () => {
      rrect(c, 730, 198, 468, 166, 18, BG_R, RL, 2)
      tx(c, k[15], 762, 236, RL, 12)
      tx(c, k[16], 762, 282, WH, 24, 1, 700)
      pill(c, 964, 314, k[17], RL, BG_R, RL, 12)
      arrow(c, 720, 274, 628, 274, pBug, RL, 3)
    })

    fade(c, op * pFix, () => {
      rrect(c, 730, 404, 468, 174, 18, BG_G, GL, 2.2)
      tx(c, k[18], 762, 442, GL, 12)
      tx(c, k[19], 762, 488, WH, 22, 1, 700)
      pill(c, 964, 520, k[20], GL, BG_G, GL, 12)
      arrow(c, 720, 470, 628, 354, pFix, GL, 3.2)
    })
  } else {
    beatHead(c, k[0], k[1], op)
    const pMask = eo(pr(cp, 0.16, 0.54))
    const pOut = eo(pr(cp, 0.58, 0.9))
    const [x0, cw, gx] = [260, 240, 20]

    rrect(c, x0 - 28, 166, cw * 3 + gx * 2 + 56, 178, 18, CARD, BL, 1.8)
    tx(c, k[2], x0, 198, BL, 12.5)
    ;[['12', '7', '31'], ['18', '9', '1 (<pad>)']].forEach((row, r) => row.forEach((v, j) => {
      const isP = r === 1 && j === 2
      const [cx, cy] = [x0 + j * (cw + gx), 216 + r * 58]
      rrect(c, cx, cy, cw, 46, 10, isP ? BG_S : CARD, isP ? S : BD, isP ? 2 : 1.2)
      tx(c, v, cx + cw / 2, cy + 30, isP ? SL : WH, 18, 1, 700, 'center')
    }))

    fade(c, op * pMask, () => {
      arrow(c, x0 + cw / 2, 348, x0 + cw / 2, 396, pMask, GL, 2, 1)
      arrow(c, x0 + 2 * (cw + gx) + cw / 2, 348, x0 + 2 * (cw + gx) + cw / 2, 396, pMask, S, 2.8)
      rrect(c, x0 - 28, 404, cw * 3 + gx * 2 + 56, 178, 18, CARD, GL, 2)
      tx(c, k[3], x0, 436, GL, 12.5)
      ;[['False', 'False', 'False'], ['False', 'False', 'True']].forEach((row, r) => row.forEach((v, j) => {
        const isT = v === 'True'
        const [cx, cy] = [x0 + j * (cw + gx), 454 + r * 58]
        rrect(c, cx, cy, cw, 46, 10, isT ? BG_R : BG_G, isT ? RL : GL, isT ? 2.2 : 1.2)
        tx(c, `${v}  ·  ${isT ? k[5] : k[4]}`, cx + cw / 2, cy + 30, isT ? RL : GL, 15, 1, 700, 'center')
      }))
    })
    fade(c, op * pOut, () => pill(c, 640, 616, k[6], GL, BG_G, GL, 13))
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

function renderC5(e: Env) {
  const { c, t, p, op, amp, si, k } = e
  head(e)
  if (si === 0) {
    node(c, 160, 412, k[3], k[4], WH, true, amp)
    arc(c, 185, 400, 390, 276, 760, 276, eo(pr(p, 0.05, 0.4)), RL, 3, 12, 1)
    tx(c, k[5], 420, 256, RL, 12)
    tx(c, k[6], 455, 336, 'rgba(252,165,165,0.88)', 20, 0, 300)
    const s2 = eo(pr(p, 0.4, 0.8))
    fade(c, op * s2, () => {
      arc(c, 185, 422, 460, 475, 1110, 475, s2, S, 3.8, 16, 0, t * 0.78)
      tx(c, k[7], 420, 446, GL, 12)
      tx(c, k[8], 420, 526, WH, 28, 0, 500)
      node(c, 1125, 475, k[9], k[10], GL, true, amp)
    })
  } else if (si === 1) {
    const lx = 110 + eio(pr(p, 0.08, 0.48)) * 575
    c.save()
    c.strokeStyle = S
    c.lineWidth = 3
    c.shadowColor = S
    c.shadowBlur = 18
    c.beginPath()
    c.moveTo(lx, 255)
    c.lineTo(lx, 452)
    c.stroke()
    c.restore()
    k[3].split('|').forEach((w, i) => {
      const m = i < 3
      const x = 130 + i * 165
      const mut = m && x <= lx + 20
      word(c, x, 366, w, mut ? k[4] : m ? k[5] : k[6], mut ? FAIN : i === 4 ? GL : S, !m, 122)
    })
    fade(c, op * eo(pr(p, 0.46, 0.82)), () => {
      tx(c, k[7], 130, 514, RL, 13)
      tx(c, k[8], 130, 554, GL, 13)
      tx(c, k[9], 130, 594, DIM, 12)
    })
  } else if (si === 2) {
    chain(e, [[k[3], k[4], 165, BL], [k[5], k[6], 540, S, 1], [k[7], k[8], 930, GL]], 305, 265, 0)
    const jp = eo(pr(p, 0.24, 0.52))
    tx(c, k[9], 120, 446, RL, 13)
    box(c, 120, 460, 26, 24, R)
    tx(c, `${k[10]}${(0.4 + 14.3 * jp).toFixed(1).replace('.', ',')}${k[11]}`, 120, 524, GL, 13)
    const gr = c.createLinearGradient(120, 0, 120 + 960 * jp, 0)
    gr.addColorStop(0, S)
    gr.addColorStop(1, GL)
    c.fillStyle = gr
    c.fillRect(120, 538, 960 * jp, 28)
    tx(c, k[12], 120, 608, SL, 12.5)
  } else if (si === 3) {
    const tl = eio(pr(p, 0.34, 0.74))
    const a = -0.22 * tl
    const [dx, dy] = [Math.cos(a) * 330, Math.sin(a) * 330]
    c.save()
    c.strokeStyle = WH
    c.lineWidth = 4
    c.shadowColor = S
    c.shadowBlur = 12
    c.beginPath()
    c.moveTo(640 - dx, 435 - dy)
    c.lineTo(640 + dx, 435 + dy)
    c.stroke()
    c.restore()
    node(c, 640, 435, k[3], k[4], S, true, amp)
    node(c, 640 - dx, 425 - dy, k[5], k[6], GL, tl > 0.3, amp)
    node(c, 640 + dx, 425 + dy, k[7], k[8], RL, false, amp)
    tx(c, k[9], 140, 272, BL, 12.5)
    tx(c, k[10], 140, 594, SL, 12.5)
  } else {
    const [ox, oy, gw] = [92, 540, 540]
    c.strokeStyle = 'rgba(243,242,238,0.28)'
    c.lineWidth = 1.5
    c.beginPath()
    c.moveTo(ox, 300)
    c.lineTo(ox, oy)
    c.lineTo(ox + gw, oy)
    c.stroke()
    const btX = (d: number) => ox + (d / 3) * gw
    const btY = (d: number) => oy - Math.log(1 + Math.exp(-d)) * 285
    c.save()
    c.strokeStyle = S
    c.lineWidth = 4
    c.shadowColor = S
    c.shadowBlur = 14
    c.beginPath()
    for (let i = 0; i <= 60; i += 1) {
      const d = (i / 60) * 3
      if (i === 0) c.moveTo(btX(d), btY(d))
      else c.lineTo(btX(d), btY(d))
    }
    c.stroke()
    c.restore()
    const cd = eio(pr(p, 0.05, 0.6)) * 3
    dot(c, btX(cd), btY(cd), 7 + amp * 3, WH, 18)
    for (let d = 0; d <= 3; d += 1) tx(c, `Δ=${d}`, btX(d) - 10, oy + 22, d === 0 ? SL : d === 3 ? GL : DIM, 11.5)
    tx(c, k[3], ox, 594, SL, 12)
    const m2 = eo(pr(p, 0.45, 0.82))
    fade(c, op * m2, () => {
      tx(c, k[4], 715, 310, RL, 14)
      tx(c, k[5], 715, 352, GL, 14)
      arc(c, 715, 435, 920, 395, 1135, 412, m2, S, 3)
      arc(c, 715, 435, 920, 485, 1135, 502, m2, B, 3)
      tx(c, k[6], 820, 404, SL, 14)
      tx(c, k[7], 820, 526, BL, 14)
    })
  }
}

const renderers: Record<string, (e: Env) => void> = {
  'curso-1': renderC1,
  'curso-3': renderCurso3,
  'curso-4': renderCurso4,
  'curso-5': renderC5,
}
const bespokeCueCourses = new Set(['curso-3', 'curso-4'])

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

  const drawCourse = renderers[cid] ?? renderC1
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
