// Bespoke high-craft Canvas 2.5D renderer for /genai/curso-1/
// 6 scenes · 20 single-focus cues synchronized to measured ElevenLabs RMS pauses.

export type Curso1Env = {
  c: CanvasRenderingContext2D
  t: number
  lt: number
  p: number
  op: number
  amp: number
  si: number
  ci: number
  cp: number
}

const S = '#FF5A1F'
const SL = '#FF8559'
const B = '#60A5FA'
const BL = '#93C5FD'
const G = '#10B981'
const GL = '#6EE7B7'
const R = '#EF4444'
const RL = '#FCA5A5'
const Y = '#F59E0B'
const YL = '#FCD34D'
const WH = '#FFFFFF'
const PP = '#F3F2EE'
const DIM = 'rgba(243,242,238,0.68)'
const FAIN = 'rgba(243,242,238,0.34)'
const CARD = 'rgba(255,255,255,0.04)'
const DK = '#13161E'
const BD = 'rgba(243,242,238,0.15)'
const BG_S = 'rgba(255,90,31,0.16)'
const BG_B = 'rgba(96,165,250,0.14)'
const BG_G = 'rgba(16,185,129,0.14)'
const BG_R = 'rgba(239,68,68,0.15)'
const BG_Y = 'rgba(245,158,11,0.15)'
const M = 'ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace'
const K = 'Kanit,system-ui,sans-serif'

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const pr = (v: number, s: number, e: number) => (e <= s ? (v >= s ? 1 : 0) : cl((v - s) / (e - s)))
const eo = (x: number) => 1 - (1 - cl(x)) ** 3
const eio = (x: number) => {
  const k = cl(x)
  return k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * cl(t)

function fade(c: CanvasRenderingContext2D, a: number, fn: () => void) {
  if (a <= 0.01) return
  c.save()
  c.globalAlpha *= cl(a)
  fn()
  c.restore()
}

function tx(
  c: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  col: string,
  sz = 12.5,
  mono = 1,
  w = mono ? 700 : 400,
  al: CanvasTextAlign = 'left',
) {
  c.font = `${w} ${sz}px ${mono ? M : K}`
  c.fillStyle = col
  c.textAlign = al
  c.fillText(s, x, y)
}

function beatHead(c: CanvasRenderingContext2D, w1: string, w2: string) {
  tx(c, w1, 64, 114, WH, 34, 0, 500)
  const w = c.measureText(`${w1} `).width
  tx(c, w2, 64 + w, 114, S, 34, 0, 500)
}

function rrect(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  lw = 1.5,
  dash = 0,
) {
  c.save()
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  if (fill !== 'none') {
    c.fillStyle = fill
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = lw
    if (dash) c.setLineDash([6, 5])
    c.stroke()
  }
  c.restore()
}

function pill(c: CanvasRenderingContext2D, cx: number, y: number, label: string, fg: string, bg: string, bd?: string, sz = 12) {
  c.font = `700 ${sz}px ${M}`
  const w = c.measureText(label).width + 28
  rrect(c, cx - w / 2, y, w, 28, 14, bg, bd ?? fg, 1.25)
  tx(c, label, cx, y + 18, fg, sz, 1, 700, 'center')
}

function dot(c: CanvasRenderingContext2D, x: number, y: number, r: number, col: string, blur = 0) {
  c.save()
  c.fillStyle = col
  if (blur) {
    c.shadowColor = col
    c.shadowBlur = blur
  }
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
  c.restore()
}

function line(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, col: string, lw = 1.8, dash = 0) {
  c.save()
  c.strokeStyle = col
  c.lineWidth = lw
  c.lineCap = 'round'
  if (dash) c.setLineDash([6, 5])
  c.beginPath()
  c.moveTo(x0, y0)
  c.lineTo(x1, y1)
  c.stroke()
  c.restore()
}

function arrow(c: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, p: number, col: string, lw = 2.4, dash = 0) {
  const k = cl(p)
  if (k <= 0.02) return
  const ex = x0 + (x1 - x0) * k
  const ey = y0 + (y1 - y0) * k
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
  c.lineTo(ex - 9 * Math.cos(ang - 0.44), ey - 9 * Math.sin(ang - 0.44))
  c.lineTo(ex - 9 * Math.cos(ang + 0.44), ey - 9 * Math.sin(ang + 0.44))
  c.closePath()
  c.fill()
  c.restore()
}

function quadRibbon(
  c: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  p: number,
  col: string,
  lw = 3,
  dash = 0,
  sparkPhase?: number,
) {
  const k = cl(p)
  if (k <= 0.02) return
  const steps = Math.max(12, Math.round(32 * k))
  c.save()
  c.strokeStyle = col
  c.lineWidth = lw
  c.lineCap = 'round'
  if (dash) c.setLineDash([6, 5])
  c.beginPath()
  for (let i = 0; i <= steps; i += 1) {
    const u = (i / steps) * k
    const m = 1 - u
    const x = m * m * x0 + 2 * m * u * cx + u * u * x1
    const y = m * m * y0 + 2 * m * u * cy + u * u * y1
    if (i === 0) c.moveTo(x, y)
    else c.lineTo(x, y)
  }
  c.stroke()
  c.setLineDash([])
  if (sparkPhase !== undefined && k > 0.35) {
    for (let s = 0; s < 2; s += 1) {
      const u = (((sparkPhase + s * 0.5) % 1) + 1) % 1 * k
      const m = 1 - u
      const sx = m * m * x0 + 2 * m * u * cx + u * u * x1
      const sy = m * m * y0 + 2 * m * u * cy + u * u * y1
      dot(c, sx, sy, Math.max(3, lw * 0.65), WH, 12)
    }
  }
  c.restore()
}

function drawLock(c: CanvasRenderingContext2D, cx: number, cy: number, col: string, scale = 1) {
  c.save()
  c.translate(cx, cy)
  c.scale(scale, scale)
  c.strokeStyle = col
  c.lineWidth = 2.4
  c.beginPath()
  c.arc(0, -7, 7, Math.PI, 0)
  c.stroke()
  rrect(c, -10, -7, 20, 16, 4, col)
  dot(c, 0, 1, 2.3, '#0B0D11')
  c.restore()
}

function drawGear(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, teeth: number, angle: number, col: string, fill: string) {
  c.save()
  c.translate(cx, cy)
  c.rotate(angle)
  c.beginPath()
  for (let i = 0; i < teeth * 2; i += 1) {
    const rad = i % 2 === 0 ? r + 6 : r - 2
    const a = (i * Math.PI) / teeth
    const x = Math.cos(a) * rad
    const y = Math.sin(a) * rad
    if (i === 0) c.moveTo(x, y)
    else c.lineTo(x, y)
  }
  c.closePath()
  c.fillStyle = fill
  c.fill()
  c.strokeStyle = col
  c.lineWidth = 1.8
  c.stroke()
  c.beginPath()
  c.arc(0, 0, r * 0.42, 0, Math.PI * 2)
  c.fillStyle = DK
  c.fill()
  c.strokeStyle = col
  c.lineWidth = 1.5
  c.stroke()
  c.restore()
}

function drawKnob(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, angle: number, col: string, locked = false) {
  c.save()
  c.fillStyle = DK
  c.strokeStyle = locked ? 'rgba(96,165,250,0.45)' : col
  c.lineWidth = 1.8
  c.beginPath()
  c.arc(cx, cy, r, 0, Math.PI * 2)
  c.fill()
  c.stroke()
  const nx = cx + Math.cos(angle) * (r - 4)
  const ny = cy + Math.sin(angle) * (r - 4)
  line(c, cx, cy, nx, ny, locked ? BL : WH, 2.2)
  dot(c, cx, cy, 2.5, col)
  c.restore()
}

function drawGauge(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, pct: number, col: string, label: string) {
  c.save()
  c.lineWidth = 11
  c.lineCap = 'round'
  c.strokeStyle = 'rgba(243,242,238,0.12)'
  c.beginPath()
  c.arc(cx, cy, r, Math.PI, Math.PI * 2)
  c.stroke()
  const end = Math.PI + Math.PI * cl(pct)
  c.strokeStyle = col
  c.beginPath()
  c.arc(cx, cy, r, Math.PI, end)
  c.stroke()
  const nx = cx + Math.cos(end) * (r - 14)
  const ny = cy + Math.sin(end) * (r - 14)
  line(c, cx, cy, nx, ny, WH, 2.8)
  dot(c, cx, cy, 5.5, col, 8)
  c.restore()
  tx(c, label, cx, cy + 28, col, 12, 1, 700, 'center')
}

function drawBlock3D(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  depth: number,
  fill: string,
  topFill: string,
  sideFill: string,
  stroke: string,
  lw = 1.8,
) {
  const dx = depth * 0.85
  const dy = depth * 0.55
  // Top face
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x + dx, y - dy)
  c.lineTo(x + w + dx, y - dy)
  c.lineTo(x + w, y)
  c.closePath()
  c.fillStyle = topFill
  c.fill()
  c.strokeStyle = stroke
  c.lineWidth = 1.1
  c.stroke()
  // Right side face
  c.beginPath()
  c.moveTo(x + w, y)
  c.lineTo(x + w + dx, y - dy)
  c.lineTo(x + w + dx, y + h - dy)
  c.lineTo(x + w, y + h)
  c.closePath()
  c.fillStyle = sideFill
  c.fill()
  c.stroke()
  // Front face
  rrect(c, x, y, w, h, 8, fill, stroke, lw)
}

function drawLegoBrick(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string,
  fill: string,
  sideFill: string,
  text: string,
  sub: string,
  studs = 3,
  tabRight = false,
) {
  // 2.5D depth side
  c.save()
  c.beginPath()
  c.moveTo(x + w, y + 6)
  c.lineTo(x + w + 14, y - 6)
  c.lineTo(x + w + 14, y + h - 10)
  c.lineTo(x + w, y + h - 4)
  c.closePath()
  c.fillStyle = sideFill
  c.fill()
  // Top lip
  c.beginPath()
  c.moveTo(x + 8, y)
  c.lineTo(x + 20, y - 10)
  c.lineTo(x + w + 14, y - 6)
  c.lineTo(x + w, y + 6)
  c.closePath()
  c.fillStyle = sideFill
  c.fill()
  // Studs
  const step = (w - 44) / Math.max(1, studs - 1)
  for (let i = 0; i < studs; i += 1) {
    const sx = studs === 1 ? x + w / 2 - 14 : x + 22 + i * step - 14
    rrect(c, sx, y - 14, 28, 14, 4, fill, col, 1.7)
  }
  // Front brick body
  rrect(c, x, y, w, h, 11, fill, col, 2.2)
  if (tabRight) {
    rrect(c, x + w - 2, y + h / 2 - 15, 18, 30, 6, fill, col, 2)
  }
  tx(c, text, x + w / 2, y + h / 2 + 8, WH, 28, 0, 500, 'center')
  if (sub) tx(c, sub, x + w / 2, y + h + 26, col, 11.5, 1, 700, 'center')
  c.restore()
}

function drawFloorPlane(c: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number) {
  c.save()
  const topW = w * 0.68
  const x0 = cx - topW / 2
  const x1 = cx + topW / 2
  const bx0 = cx - w / 2
  const bx1 = cx + w / 2
  const y0 = cy - h / 2
  const y1 = cy + h / 2
  c.beginPath()
  c.moveTo(x0, y0)
  c.lineTo(x1, y0)
  c.lineTo(bx1, y1)
  c.lineTo(bx0, y1)
  c.closePath()
  const grad = c.createLinearGradient(0, y0, 0, y1)
  grad.addColorStop(0, 'rgba(96,165,250,0.025)')
  grad.addColorStop(1, 'rgba(96,165,250,0.075)')
  c.fillStyle = grad
  c.fill()
  c.strokeStyle = 'rgba(243,242,238,0.11)'
  c.lineWidth = 1.2
  c.stroke()
  for (let i = 1; i < 5; i += 1) {
    const f = i / 5
    const gy = lerp(y0, y1, f * f * 0.35 + f * 0.65)
    line(c, lerp(x0, bx0, (gy - y0) / (y1 - y0)), gy, lerp(x1, bx1, (gy - y0) / (y1 - y0)), gy, 'rgba(243,242,238,0.055)', 1)
  }
  for (let i = 1; i < 8; i += 1) {
    const f = i / 8
    line(c, lerp(x0, x1, f), y0, lerp(bx0, bx1, f), y1, 'rgba(243,242,238,0.055)', 1)
  }
  c.restore()
}

function drawTableIcon(c: CanvasRenderingContext2D, cx: number, cy: number, col: string) {
  rrect(c, cx - 34, cy - 16, 68, 10, 3, 'rgba(96,165,250,0.22)', col, 1.8)
  line(c, cx - 26, cy - 6, cx - 26, cy + 22, col, 2.5)
  line(c, cx + 26, cy - 6, cx + 26, cy + 22, col, 2.5)
  line(c, cx - 18, cy - 6, cx - 18, cy + 14, col, 1.6)
  line(c, cx + 18, cy - 6, cx + 18, cy + 14, col, 1.6)
}

function drawHospitalIcon(c: CanvasRenderingContext2D, cx: number, cy: number, col: string) {
  rrect(c, cx - 26, cy - 22, 52, 46, 5, 'rgba(239,68,68,0.18)', col, 1.8)
  // Plus cross
  rrect(c, cx - 4, cy - 14, 8, 22, 2, col)
  rrect(c, cx - 11, cy - 7, 22, 8, 2, col)
  // Door
  rrect(c, cx - 6, cy + 12, 12, 12, 2, DK, col, 1.3)
}

// ============================================================================
// C01 — «perro» → números (Fase A) → Cinco planos creativos (Fase B)
// Dips: 0.13, 0.24, 0.50, 0.57, 0.67, 0.82
// ============================================================================
function drawC01(e: Curso1Env) {
  const { c, cp, t, amp } = e
  const pAOut = 1 - eo(pr(cp, 0.44, 0.52))
  const pB = eo(pr(cp, 0.48, 0.62))

  if (pAOut > 0.01) {
    fade(c, pAOut, () => {
      beatHead(c, 'Una red no sabe qué es «perro»:', 'solo multiplica números')

      // Left human word tile
      rrect(c, 84, 246, 250, 178, 18, CARD, BD, 1.6)
      tx(c, 'TEXTO HUMANO', 209, 286, DIM, 11.5, 1, 700, 'center')
      tx(c, '«perro»', 209, 360, WH, 42, 0, 500, 'center')
      tx(c, 'letras sueltas', 209, 396, FAIN, 13, 0, 400, 'center')

      // Center translucent matrix prism
      const pScan = eo(pr(cp, 0.14, 0.34))
      arrow(c, 342, 335, 444, 335, eo(pr(cp, 0.04, 0.15)), pScan > 0.4 ? S : RL, 2.8)
      drawBlock3D(c, 456, 212, 326, 246, 22, DK, 'rgba(255,255,255,0.06)', 'rgba(255,255,255,0.03)', pScan > 0.4 ? S : RL, 2)
      tx(c, 'RED NEURONAL · OPERADORES', 619, 248, pScan > 0.4 ? SL : RL, 11.5, 1, 700, 'center')
      for (let row = 0; row < 3; row += 1) {
        for (let col = 0; col < 4; col += 1) {
          const nx = 508 + col * 74
          const ny = 294 + row * 56
          const active = pScan > 0.35
          dot(c, nx, ny, 7 + (active ? amp * 2 : 0), active ? (col % 2 ? SL : BL) : RL, active ? 10 : 0)
          if (col < 3) tx(c, (row + col) % 2 === 0 ? '×' : '+', nx + 37, ny + 5, active ? DIM : FAIN, 14, 1, 700, 'center')
        }
      }
      // Laser scan bar sweeping across prism
      const sx = lerp(470, 768, cl((cp - 0.1) / 0.25))
      if (cp > 0.1 && cp < 0.42) line(c, sx, 224, sx, 446, S, 2.8)

      // Right numeric array + 3 generative outputs (texto, imagen, audio)
      fade(c, pScan, () => {
        arrow(c, 804, 335, 876, 335, pScan, GL, 2.8)
        rrect(c, 888, 214, 312, 114, 16, BG_G, GL, 2)
        tx(c, 'NÚMEROS QUE SÍ OPERA', 1044, 246, GL, 11.5, 1, 700, 'center')
        tx(c, '[0.42, −0.18, 0.91]', 1044, 294, WH, 21, 1, 700, 'center')

        const outs = ['TEXTO', 'IMAGEN', 'AUDIO']
        outs.forEach((o, i) => {
          const bx = 888 + i * 108
          rrect(c, bx, 358, 96, 84, 12, CARD, i === 0 ? S : BL, i === 0 ? 1.8 : 1.3)
          tx(c, o, bx + 48, 405, i === 0 ? SL : WH, 13, 1, 700, 'center')
        })
      })

      pill(c, 640, 540, pScan > 0.4 ? 'IA GENERATIVA · APRENDE PATRONES PARA CREAR CONTENIDO NUEVO' : '✗ UNA RED NO ENTIENDE LETRAS CRUDAS', pScan > 0.4 ? GL : RL, pScan > 0.4 ? BG_G : BG_R)
    })
  }

  if (pB > 0.01) {
    fade(c, pB, () => {
      beatHead(c, 'Cinco planos creativos:', 'el mapa generativo')
      drawFloorPlane(c, 640, 440, 1080, 260)

      const fams = [
        { name: 'RNN', tag: 'SECUENCIA CORTA', desc: 'Libretita mental', col: B, bg: BG_B, hero: false },
        { name: 'Transformer', tag: 'BASE DE LLMs', desc: 'Lee todo a la vez', col: S, bg: BG_S, hero: true },
        { name: 'GAN', tag: 'IMÁGENES', desc: 'Falsificador vs detective', col: Y, bg: BG_Y, hero: false },
        { name: 'VAE', tag: 'LATENTE', desc: 'Receta corta suave', col: G, bg: BG_G, hero: false },
        { name: 'Difusión', tag: 'IMAGEN / VÍDEO', desc: 'Esculpe puro ruido', col: BL, bg: BG_B, hero: false },
      ]
      const cw = 206
      const gap = 20
      const startX = 640 - (5 * cw + 4 * gap) / 2

      fams.forEach((f, i) => {
        const enter = eo(pr(cp, 0.52 + i * 0.045, 0.66 + i * 0.045))
        const x = startX + i * (cw + gap)
        const lift = f.hero ? -18 * eo(pr(cp, 0.68, 0.84)) : 0
        const y = 244 + (1 - enter) * 28 + lift
        fade(c, enter, () => {
          drawBlock3D(
            c,
            x,
            y,
            cw,
            246,
            14,
            f.hero ? BG_S : CARD,
            f.hero ? 'rgba(255,90,31,0.22)' : 'rgba(255,255,255,0.06)',
            f.hero ? 'rgba(255,90,31,0.12)' : 'rgba(255,255,255,0.03)',
            f.hero ? S : BD,
            f.hero ? 2.4 : 1.4,
          )
          pill(c, x + cw / 2, y + 22, f.tag, f.hero ? SL : f.col, DK, f.col, 10)
          tx(c, f.name, x + cw / 2, y + 104, WH, f.hero ? 27 : 25, 0, 500, 'center')

          // Mini procedural emblem inside each architectural bay
          const my = y + 158
          const mx = x + cw / 2
          if (i === 0) {
            for (let k = 0; k < 4; k += 1) rrect(c, mx - 58 + k * 30, my - 12, 22, 22, 4, `rgba(96,165,250,${(0.18 + k * 0.22).toFixed(2)})`, BL, 1)
          } else if (i === 1) {
            for (let k = 0; k < 4; k += 1) rrect(c, mx - 62 + k * 34, my - 6, 24, 22, 4, BG_S, S, 1.3)
            quadRibbon(c, mx - 50, my - 8, mx, my - 38, mx + 52, my - 8, 1, S, 2.5, 0, t * 0.8)
          } else if (i === 2) {
            rrect(c, mx - 54, my - 14, 34, 28, 6, BG_S, SL, 1.3)
            rrect(c, mx + 20, my - 14, 34, 28, 6, BG_B, BL, 1.3)
            tx(c, 'VS', mx, my + 5, YL, 12, 1, 700, 'center')
          } else if (i === 3) {
            line(c, mx - 46, my - 14, mx - 12, my - 4, GL, 1.6)
            line(c, mx - 46, my + 14, mx - 12, my + 4, GL, 1.6)
            dot(c, mx, my, 7, GL, 8)
            line(c, mx + 12, my - 4, mx + 46, my - 14, GL, 1.6)
            line(c, mx + 12, my + 4, mx + 46, my + 14, GL, 1.6)
          } else {
            for (let k = 0; k < 12; k += 1) {
              const px = mx - 48 + (k % 4) * 14
              const py = my - 12 + Math.floor(k / 4) * 12
              dot(c, px, py, 2.2, FAIN)
            }
            arrow(c, mx + 4, my, mx + 24, my, 1, BL, 1.8)
            rrect(c, mx + 28, my - 14, 28, 28, 5, BG_G, GL, 1.4)
          }

          tx(c, f.desc, x + cw / 2, y + 218, f.hero ? PP : DIM, 14.5, 0, 400, 'center')
          if (f.hero) dot(c, x + cw / 2, y + 236, 4.5 + amp * 2, S, 12)
        })
      })

      fade(c, eo(pr(cp, 0.72, 0.86)), () => {
        pill(c, 640, 622, 'ARQUITECTURA = PLANO DE CONSTRUCCIÓN · LOS LLMs VIVEN EN EL TRANSFORMER', SL, BG_S, S, 12)
      })
    })
  }
}

// ============================================================================
// C02 — RNN (libretita mental que olvida) vs Transformer («no» ↔ «buena»)
// Dips: 0.13, 0.26, 0.36, 0.47 (fin RNN), 0.62 (Transformer), 0.75, 0.84
// ============================================================================
function drawC02(e: Curso1Env) {
  const { c, cp, t, amp } = e
  const pAOut = 1 - eo(pr(cp, 0.47, 0.54))
  const pB = eo(pr(cp, 0.52, 0.64))

  const words = ['La', 'película', 'no', 'fue', 'nada', 'buena']
  const xs = [166, 356, 536, 704, 882, 1082]
  const ws = [116, 174, 114, 122, 146, 168]

  if (pAOut > 0.01) {
    fade(c, pAOut, () => {
      beatHead(c, 'RNN (Red Recurrente):', 'lee palabra a palabra y olvida')
      const headPos = cl(pr(cp, 0.05, 0.42)) * 5

      // Conveyor track
      line(c, 92, 412, 1188, 412, BD, 2)

      // 6 tiles with progressive memory decay behind reader head
      words.forEach((word, i) => {
        const dist = headPos - i
        const seen = dist >= -0.2
        const alpha = !seen ? 0.25 : cl(1 - Math.max(0, dist) * 0.22, 0.18, 1)
        const isCur = Math.abs(dist) < 0.6
        const isNo = i === 2
        const x = xs[i]
        const w = ws[i]
        fade(c, alpha, () => {
          drawBlock3D(
            c,
            x - w / 2,
            326,
            w,
            68,
            10,
            isCur ? BG_B : CARD,
            'rgba(255,255,255,0.06)',
            'rgba(255,255,255,0.03)',
            isCur ? B : isNo && dist > 1.5 ? RL : BD,
            isCur ? 2.2 : 1.3,
          )
          tx(c, word, x, 368, isCur ? WH : PP, 24, 0, 500, 'center')
        })
        if (i < words.length - 1) {
          arrow(c, x + w / 2 + 4, 360, xs[i + 1] - ws[i + 1] / 2 - 4, 360, seen ? 1 : 0.2, FAIN, 1.8)
        }
      })

      // Traveling cobalt "Libretita mental" scanner hovering above current word
      const curIdx = Math.min(4.999, headPos)
      const i0 = Math.floor(curIdx)
      const frac = curIdx - i0
      const hx = lerp(xs[i0], xs[Math.min(5, i0 + 1)], frac)
      rrect(c, hx - 92, 184, 184, 88, 14, BG_B, BL, 1.8)
      tx(c, 'LIBRETITA MENTAL', hx, 212, BL, 10.5, 1, 700, 'center')
      tx(c, 'Estado paso a paso', hx, 238, WH, 14, 0, 500, 'center')
      tx(c, headPos > 3.2 ? '⚠ «no» se borra…' : 'apuntando…', hx, 258, headPos > 3.2 ? RL : DIM, 11.5, 1, 700, 'center')
      line(c, hx, 274, hx, 316, BL, 2, 1)
      dot(c, hx, 316, 4.5, BL)

      // Memory bar decaying for early token "no"
      const memKeep = cl(1 - pr(cp, 0.2, 0.44) * 0.85)
      rrect(c, 224, 476, 832, 92, 16, CARD, memKeep < 0.4 ? RL : BD, 1.6)
      tx(c, 'MEMORIA DEL PRINCIPIO («La película no…»)', 256, 510, memKeep < 0.4 ? RL : DIM, 12)
      rrect(c, 256, 526, 768, 22, 11, DK, BD, 1)
      rrect(c, 256, 526, Math.max(24, 768 * memKeep), 22, 11, memKeep < 0.4 ? R : B)
      pill(c, 640, 622, 'ÚTIL EN SECUENCIAS CORTAS · EN FRASES LARGAS OLVIDA EL PRINCIPIO', RL, BG_R, R, 12)
    })
  }

  if (pB > 0.01) {
    fade(c, pB, () => {
      beatHead(c, 'Transformer:', 'lee toda la frase a la vez')
      const pArc = eo(pr(cp, 0.68, 0.88))

      drawFloorPlane(c, 640, 446, 1100, 210)

      // All 6 3D blocks illuminated simultaneously in parallel!
      words.forEach((word, i) => {
        const isHero = i === 2 || i === 5
        const x = xs[i]
        const w = ws[i]
        drawBlock3D(
          c,
          x - w / 2,
          368,
          w,
          76,
          14,
          isHero ? BG_S : BG_B,
          isHero ? 'rgba(255,90,31,0.24)' : 'rgba(96,165,250,0.18)',
          isHero ? 'rgba(255,90,31,0.14)' : 'rgba(96,165,250,0.10)',
          isHero ? S : BL,
          isHero ? 2.4 : 1.5,
        )
        tx(c, word, x, 414, WH, 26, 0, 500, 'center')
      })

      // Subtle cobalt secondary contextual bridges
      fade(c, pArc * 0.7, () => {
        quadRibbon(c, xs[1], 360, (xs[1] + xs[5]) / 2, 232, xs[5] - 24, 360, pArc, 'rgba(96,165,250,0.4)', 2, 1)
        quadRibbon(c, xs[3], 360, (xs[3] + xs[5]) / 2, 286, xs[5] - 12, 360, pArc, 'rgba(96,165,250,0.35)', 1.8, 1)
      })

      // Hero glowing signal-orange arc jumping directly from «no» to «buena»!
      fade(c, pArc, () => {
        quadRibbon(c, xs[2], 360, (xs[2] + xs[5]) / 2, 166, xs[5], 360, pArc, S, 4.5 + amp * 1.4, 0, t * 0.65)
        dot(c, xs[2], 360, 7 + amp * 2, SL, 16)
        dot(c, xs[5], 360, 7 + amp * 2, SL, 16)
        pill(c, (xs[2] + xs[5]) / 2, 214, 'HILO DIRECTO · «no» ↔ «buena»', WH, S, SL, 12.5)
      })

      // Parallel read indicator bar below
      rrect(c, 196, 514, 888, 72, 14, CARD, GL, 1.5)
      tx(c, 'LECTURA EN PARALELO · TODAS LAS PALABRAS VISIBLES A LA VEZ', 640, 544, GL, 12, 1, 700, 'center')
      tx(c, 'Conecta palabras lejanas sin importar cuántas haya en medio', 640, 570, PP, 15.5, 0, 400, 'center')
      pill(c, 640, 622, 'TRANSFORMER · BASE DE LOS LLMs Y CASI CUALQUIER TAREA SECUENCIAL', GL, BG_G, G, 12)
    })
  }
}

// ============================================================================
// C03 — GAN · VAE · Difusión (3 Braun kinetic machines lighting up left->right)
// Dips: 0.08, 0.26 (GAN), 0.41 (VAE), 0.61 (latente), 0.77 (Difusión), 0.89
// ============================================================================
function drawC03(e: Curso1Env) {
  const { c, cp, t, amp } = e
  beatHead(c, 'Imagen, vídeo y datos sintéticos:', 'GAN, VAE y Difusión')

  const pGan = eo(pr(cp, 0.06, 0.22))
  const pVae = eo(pr(cp, 0.40, 0.56))
  const pDif = eo(pr(cp, 0.68, 0.84))

  const bayW = 356
  const bayH = 428
  const bayY = 164
  const bXs = [74, 462, 850]

  // 1) GAN Bay
  fade(c, Math.max(0.22, pGan), () => {
    const x = bXs[0]
    const active = cp < 0.43 || cp > 0.76
    rrect(c, x, bayY, bayW, bayH, 18, active ? BG_S : CARD, active ? S : BD, active ? 2 : 1.4)
    pill(c, x + bayW / 2, bayY + 22, 'GAN · ADVERSARIA', SL, DK, S, 11.5)
    tx(c, 'Falsificador vs Detective', x + bayW / 2, bayY + 76, WH, 20, 0, 500, 'center')

    // Opposing cylinders volleying test pulses
    const cy = bayY + 206
    drawBlock3D(c, x + 28, cy - 42, 108, 86, 10, BG_S, 'rgba(255,90,31,0.25)', 'rgba(255,90,31,0.12)', S, 1.8)
    tx(c, 'Falsificador', x + 82, cy - 4, WH, 14, 0, 500, 'center')
    tx(c, 'Genera', x + 82, cy + 20, SL, 11, 1, 700, 'center')

    drawBlock3D(c, x + 216, cy - 42, 108, 86, 10, BG_B, 'rgba(96,165,250,0.22)', 'rgba(96,165,250,0.12)', B, 1.8)
    tx(c, 'Detective', x + 270, cy - 4, WH, 14, 0, 500, 'center')
    tx(c, 'Evalúa', x + 270, cy + 20, BL, 11, 1, 700, 'center')

    quadRibbon(c, x + 148, cy - 16, x + 180, cy - 48, x + 212, cy - 16, pGan, SL, 2.6, 0, t * 0.9)
    quadRibbon(c, x + 212, cy + 20, x + 180, cy + 52, x + 148, cy + 20, pGan, BL, 2.6, 0, t * 0.9 + 0.5)

    // Competition readout
    rrect(c, x + 26, bayY + 300, bayW - 52, 98, 12, DK, BD, 1.2)
    tx(c, 'A BASE DE PICARSE, AMBOS MEJORAN', x + bayW / 2, bayY + 332, YL, 10.5, 1, 700, 'center')
    tx(c, 'Brilla generando imágenes', x + bayW / 2, bayY + 360, PP, 15, 0, 400, 'center')
    tx(c, 'realistas desde cero.', x + bayW / 2, bayY + 382, DIM, 15, 0, 400, 'center')
  })

  // 2) VAE Bay
  fade(c, Math.max(0.22, pVae), () => {
    const x = bXs[1]
    const active = cp >= 0.40
    rrect(c, x, bayY, bayW, bayH, 18, active ? BG_G : CARD, active ? G : BD, active ? 2 : 1.4)
    pill(c, x + bayW / 2, bayY + 22, 'VAE · VARIACIONAL', GL, DK, G, 11.5)
    tx(c, 'Comprimir en receta corta', x + bayW / 2, bayY + 76, WH, 20, 0, 500, 'center')

    // Hourglass funnel -> 3 live sliders -> morphing shape
    const cy = bayY + 206
    // Left input polygon
    rrect(c, x + 24, cy - 38, 66, 76, 10, CARD, BL, 1.5)
    tx(c, 'DATO', x + 57, cy + 5, BL, 11, 1, 700, 'center')
    // Funnel lines in
    line(c, x + 92, cy - 36, x + 134, cy - 18, GL, 1.6)
    line(c, x + 92, cy + 36, x + 134, cy + 18, GL, 1.6)
    // Latent sliders box
    rrect(c, x + 134, cy - 42, 88, 84, 10, DK, GL, 1.8)
    for (let s = 0; s < 3; s += 1) {
      const sy = cy - 22 + s * 22
      line(c, x + 148, sy, x + 208, sy, BD, 2.5)
      const knX = x + 178 + Math.sin(t * (1.8 + s * 0.7) + s) * 20
      dot(c, knX, sy, 5, GL, 8)
    }
    tx(c, 'ESPACIO LATENTE', x + 178, cy + 58, GL, 9.5, 1, 700, 'center')
    // Funnel lines out
    line(c, x + 222, cy - 18, x + 264, cy - 36, GL, 1.6)
    line(c, x + 222, cy + 18, x + 264, cy + 36, GL, 1.6)
    // Morphing smooth output shape
    const morphR = 14 + Math.sin(t * 2) * 8
    rrect(c, x + 266, cy - 38, 66, 76, morphR, BG_G, GL, 1.8)
    tx(c, 'SUAVE', x + 299, cy + 5, WH, 11, 1, 700, 'center')

    rrect(c, x + 26, bayY + 300, bayW - 52, 98, 12, DK, BD, 1.2)
    tx(c, 'MOVER INGREDIENTES = VARIACIONES', x + bayW / 2, bayY + 332, GL, 10.5, 1, 700, 'center')
    tx(c, 'Imágenes, datos sintéticos', x + bayW / 2, bayY + 360, PP, 15, 0, 400, 'center')
    tx(c, 'e interpolaciones suaves.', x + bayW / 2, bayY + 382, DIM, 15, 0, 400, 'center')
  })

  // 3) Diffusion Bay
  fade(c, Math.max(0.22, pDif), () => {
    const x = bXs[2]
    const active = cp >= 0.68
    rrect(c, x, bayY, bayW, bayH, 18, active ? BG_B : CARD, active ? B : BD, active ? 2 : 1.4)
    pill(c, x + bayW / 2, bayY + 22, 'DIFUSIÓN', BL, DK, B, 11.5)
    tx(c, 'Esculpir desde puro ruido', x + bayW / 2, bayY + 76, WH, 20, 0, 500, 'center')

    // Noise -> Sculpted sharp geometric landscape with animated sweep beam!
    const fx = x + 46
    const fy = bayY + 132
    const fw = 264
    const fh = 140
    rrect(c, fx, fy, fw, fh, 12, DK, BL, 1.6)
    const sweep = cl(pr(cp, 0.72, 0.94))
    const cutX = fx + fw * sweep

    // Left (cleaned sharp mountain + sun sculpture)
    c.save()
    c.beginPath()
    c.rect(fx + 2, fy + 2, Math.max(0, cutX - fx - 2), fh - 4)
    c.clip()
    // Sun
    dot(c, fx + 74, fy + 48, 16 + amp * 2, S, 14)
    // Mountains
    c.beginPath()
    c.moveTo(fx + 10, fy + fh - 10)
    c.lineTo(fx + 96, fy + 58)
    c.lineTo(fx + 158, fy + 104)
    c.lineTo(fx + 206, fy + 44)
    c.lineTo(fx + fw - 10, fy + fh - 10)
    c.closePath()
    c.fillStyle = 'rgba(16,185,129,0.28)'
    c.fill()
    c.strokeStyle = GL
    c.lineWidth = 2
    c.stroke()
    c.restore()

    // Right (static granular noise remaining)
    for (let r = 0; r < 9; r += 1) {
      for (let col = 0; col < 17; col += 1) {
        const px = fx + 12 + col * 15
        const py = fy + 12 + r * 14
        if (px > cutX) {
          const jitter = Math.sin(r * 13.7 + col * 7.3 + Math.floor(t * 6)) * 0.5 + 0.5
          c.fillStyle = `rgba(243,242,238,${(0.15 + jitter * 0.55).toFixed(2)})`
          c.fillRect(px, py, 6, 6)
        }
      }
    }
    if (sweep > 0.04 && sweep < 0.98) {
      line(c, cutX, fy + 4, cutX, fy + fh - 4, S, 2.8)
    }

    rrect(c, x + 26, bayY + 300, bayW - 52, 98, 12, DK, BD, 1.2)
    tx(c, 'QUITA ESTÁTICA PASO A PASO', x + bayW / 2, bayY + 332, BL, 10.5, 1, 700, 'center')
    tx(c, 'Generación moderna de', x + bayW / 2, bayY + 360, PP, 15, 0, 400, 'center')
    tx(c, 'imágenes y vídeo nítido.', x + bayW / 2, bayY + 382, DIM, 15, 0, 400, 'center')
  })

  pill(c, 640, 622, 'CADA FAMILIA RESUELVE UN PROBLEMA CREATIVO DISTINTO', WH, DK, BD, 12)
}

// ============================================================================
// C04 — Tres especialidades dentro del Transformer: BERT · GPT · BART/T5
// Dips: 0.13 (3 esp), 0.27 (BERT), 0.41 (huecos), 0.57 (GPT), 0.70 (BART/T5), 0.91
// ============================================================================
function drawC04(e: Curso1Env) {
  const { c, cp, t } = e
  beatHead(c, 'Dentro del Transformer:', 'tres especialidades de lenguaje')

  const pBert = eo(pr(cp, 0.14, 0.30))
  const pGpt = eo(pr(cp, 0.43, 0.59))
  const pT5 = eo(pr(cp, 0.70, 0.86))

  // Top shared Transformer chassis manifold
  rrect(c, 420, 152, 440, 56, 14, DK, S, 1.8)
  tx(c, 'CHASIS BASE · ARQUITECTURA TRANSFORMER', 640, 185, SL, 12, 1, 700, 'center')

  const bXs = [74, 462, 850]
  const bw = 356
  const by = 266
  const bh = 326

  // Routing rails from top manifold to 3 bays
  quadRibbon(c, 500, 208, 360, 224, bXs[0] + bw / 2, by - 4, pBert, B, 2.4)
  arrow(c, 640, 208, 640, by - 4, pGpt, S, 2.4)
  quadRibbon(c, 780, 208, 920, 224, bXs[2] + bw / 2, by - 4, pT5, G, 2.4)

  // 1) ENTENDER · BERT (bidirectional beams converging onto a central gap)
  fade(c, Math.max(0.2, pBert), () => {
    const x = bXs[0]
    rrect(c, x, by, bw, bh, 18, BG_B, B, 2)
    pill(c, x + bw / 2, by + 22, 'ENTENDER', BL, DK, B, 11.5)
    tx(c, 'BERT', x + bw / 2, by + 84, WH, 30, 0, 600, 'center')

    // Bidirectional fill-in-the-blank visual
    const my = by + 158
    rrect(c, x + 22, my - 22, 74, 44, 8, DK, BL, 1.3)
    tx(c, 'izq.', x + 59, my + 5, BL, 12, 1, 700, 'center')
    rrect(c, x + 260, my - 22, 74, 44, 8, DK, BL, 1.3)
    tx(c, 'der.', x + 297, my + 5, BL, 12, 1, 700, 'center')
    arrow(c, x + 100, my, x + 132, my, pBert, BL, 2.4)
    arrow(c, x + 256, my, x + 224, my, pBert, BL, 2.4)
    rrect(c, x + 136, my - 24, 84, 48, 8, BG_S, S, 2)
    tx(c, '[ ___ ]', x + 178, my + 6, WH, 13.5, 1, 700, 'center')

    tx(c, 'Contexto completo (ambos lados)', x + bw / 2, by + 226, BL, 12, 1, 700, 'center')
    tx(c, 'Clasificar, buscar y rellenar', x + bw / 2, by + 266, PP, 16, 0, 400, 'center')
    tx(c, 'huecos con toda la frase.', x + bw / 2, by + 292, DIM, 16, 0, 400, 'center')
  })

  // 2) CONTINUAR · GPT (rightward injector appending next token)
  fade(c, Math.max(0.2, pGpt), () => {
    const x = bXs[1]
    rrect(c, x, by, bw, bh, 18, BG_S, S, 2.2)
    pill(c, x + bw / 2, by + 22, 'CONTINUAR', SL, DK, S, 11.5)
    tx(c, 'GPT', x + bw / 2, by + 84, WH, 30, 0, 600, 'center')

    // Token chain extending right with pulsing next tile
    const my = by + 158
    const toks = ['Hoy', 'voy', 'al']
    toks.forEach((tk, i) => {
      rrect(c, x + 24 + i * 74, my - 22, 64, 44, 8, DK, BD, 1.3)
      tx(c, tk, x + 56 + i * 74, my + 5, PP, 14, 0, 500, 'center')
    })
    const pulse = 0.55 + 0.45 * Math.sin(t * 4)
    rrect(c, x + 248, my - 24, 84, 48, 8, `rgba(255,90,31,${(0.18 + pulse * 0.16).toFixed(2)})`, S, 2)
    tx(c, 'siguiente', x + 290, my + 5, WH, 11.5, 1, 700, 'center')

    tx(c, 'Predice la siguiente pieza →', x + bw / 2, by + 226, SL, 12, 1, 700, 'center')
    tx(c, 'Escribir texto, programar', x + bw / 2, by + 266, PP, 16, 0, 400, 'center')
    tx(c, 'y mantener conversaciones.', x + bw / 2, by + 292, DIM, 16, 0, 400, 'center')
  })

  // 3) TRANSFORMAR · BART y T5 (full input slab -> transformed output slab)
  fade(c, Math.max(0.2, pT5), () => {
    const x = bXs[2]
    rrect(c, x, by, bw, bh, 18, BG_G, G, 2)
    pill(c, x + bw / 2, by + 22, 'TRANSFORMAR', GL, DK, G, 11.5)
    tx(c, 'BART y T5', x + bw / 2, by + 84, WH, 30, 0, 600, 'center')

    const my = by + 158
    rrect(c, x + 24, my - 26, 122, 52, 8, DK, BL, 1.4)
    tx(c, 'Entrada', x + 85, my - 2, BL, 12, 1, 700, 'center')
    tx(c, 'entera', x + 85, my + 16, DIM, 11.5, 0, 400, 'center')
    arrow(c, x + 152, my, x + 204, my, pT5, GL, 2.8)
    rrect(c, x + 210, my - 26, 122, 52, 8, BG_G, GL, 1.8)
    tx(c, 'Salida', x + 271, my - 2, GL, 12, 1, 700, 'center')
    tx(c, 'nueva', x + 271, my + 16, WH, 11.5, 0, 500, 'center')

    tx(c, 'Lee todo y redacta transformación', x + bw / 2, by + 226, GL, 11.5, 1, 700, 'center')
    tx(c, 'Traducir idiomas y resumir', x + bw / 2, by + 266, PP, 16, 0, 400, 'center')
    tx(c, 'documentos completos.', x + bw / 2, by + 292, DIM, 16, 0, 400, 'center')
  })

  pill(c, 640, 622, 'MISMA FAMILIA TRANSFORMER · TRES FORMAS DE TRABAJAR CON EL TEXTO', WH, DK, BD, 12)
}

// ============================================================================
// C05 — Mito del tamaño: parámetros (ruedecillas) vs datos y planteamiento
// Dips: 0.08, 0.20, 0.50 (ruedecillas), 0.62 (capacidad), 0.75 (datos flojos)
// ============================================================================
function drawC05(e: Curso1Env) {
  const { c, cp, t } = e
  beatHead(c, 'Ojo con el mito del tamaño:', 'más parámetros no ganan solos')

  const pLeft = eo(pr(cp, 0.14, 0.44))
  const pRight = eo(pr(cp, 0.56, 0.84))

  // LEFT RIG: Huge bank of spinning knobs + dirty data -> Low red Braun gauge!
  rrect(c, 76, 162, 540, 428, 18, CARD, RL, 1.8)
  tx(c, 'MUCHOS PARÁMETROS · DATOS FLOJOS', 106, 196, RL, 12)
  tx(c, 'Millones de ruedecillas sin buen planteamiento', 106, 224, DIM, 14.5, 0, 400)

  // 3x4 grid of spinning knobs
  rrect(c, 106, 246, 246, 186, 14, DK, BD, 1.3)
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      drawKnob(c, 140 + col * 58, 282 + row * 56, 17, t * (2.2 + (row + col) * 0.4) + row, SL)
    }
  }
  tx(c, 'CAPACIDAD ALTA', 229, 456, SL, 11, 1, 700, 'center')

  // Cracked / noisy input chips feeding left rig
  rrect(c, 376, 246, 212, 80, 12, BG_R, R, 1.5, 1)
  tx(c, '✗ DATOS FLOJOS', 482, 278, RL, 12, 1, 700, 'center')
  tx(c, 'ruido · mal planteado', 482, 304, DIM, 13, 0, 400, 'center')

  // Low trembling red gauge
  const tremor = Math.sin(t * 14) * 0.03
  drawGauge(c, 482, 434, 72, (0.28 + tremor) * pLeft, R, '✗ RESULTADO INESTABLE')

  // Bottom callout inside left panel
  rrect(c, 106, 492, 482, 72, 12, BG_R, RL, 1.3)
  tx(c, 'Más tamaño da capacidad, pero NO compensa', 347, 522, WH, 15.5, 0, 500, 'center')
  tx(c, 'datos flojos ni un entrenamiento mal planteado.', 347, 546, RL, 14.5, 0, 400, 'center')

  // RIGHT RIG: Compact calibrated knobs + clean data -> Steady emerald Braun gauge!
  fade(c, pRight, () => {
    rrect(c, 664, 162, 540, 428, 18, CARD, GL, 2)
    tx(c, 'TAMAÑO AJUSTADO · BUENOS DATOS', 694, 196, GL, 12)
    tx(c, 'Ruedecillas calibradas sobre un problema bien planteado', 694, 224, PP, 14.5, 0, 400)

    // Compact 2x3 calibrated knobs aligned cleanly
    rrect(c, 694, 246, 246, 186, 14, DK, GL, 1.4)
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < 3; col += 1) {
        drawKnob(c, 744 + col * 72, 300 + row * 78, 20, -Math.PI * 0.35 + Math.sin(t * 0.9 + col) * 0.14, GL)
      }
    }
    tx(c, 'CALIBRACIÓN LIMPIA', 817, 456, GL, 11, 1, 700, 'center')

    // Clean aligned input blocks
    rrect(c, 964, 246, 212, 80, 12, BG_G, G, 1.6)
    tx(c, '✓ DATOS LIMPIOS', 1070, 278, GL, 12, 1, 700, 'center')
    tx(c, 'buen planteamiento', 1070, 304, PP, 13, 0, 400, 'center')

    // Steady high emerald gauge
    drawGauge(c, 1070, 434, 72, 0.86 * pRight, G, '✓ RENDIMIENTO SÓLIDO')

    rrect(c, 694, 492, 482, 72, 12, BG_G, GL, 1.4)
    tx(c, 'Calidad de datos + buen entrenamiento', 935, 522, WH, 15.5, 0, 500, 'center')
    tx(c, 'superan al tamaño bruto en tu problema real.', 935, 546, GL, 14.5, 0, 400, 'center')
  })

  pill(c, 640, 622, 'PARÁMETROS = RUEDECILLAS NUMÉRICAS · MÁS TAMAÑO ≠ MEJOR RESULTADO AUTOMÁTICO', SL, BG_S, S, 11.8)
}

// ============================================================================
// C06 — La bisagra real: FLAN-T5-small ida y vuelta + foco de zoom en Tokenizador
// Dips: 0.16 (FLAN-T5), 0.41 (Francia), 0.52 (tokenizador), 0.66 (congelados), 0.79 (París), 0.89 (zoom)
// ============================================================================
function drawC06(e: Curso1Env) {
  const { c, cp, amp } = e
  beatHead(c, 'La bisagra real:', 'el ida y vuelta en FLAN-T5-small')

  const pIn = eo(pr(cp, 0.12, 0.36))
  const pTok = eo(pr(cp, 0.42, 0.56))
  const pMod = eo(pr(cp, 0.54, 0.68))
  const pDec = eo(pr(cp, 0.68, 0.80))
  const pOut = eo(pr(cp, 0.76, 0.86))
  const pZoom = eo(pr(cp, 0.80, 0.94))

  // Conveyor rail underneath
  rrect(c, 68, 434, 1144, 14, 7, 'rgba(243,242,238,0.08)', BD, 1)

  // Station 1: Entrada
  fade(c, Math.max(0.25, pIn), () => {
    rrect(c, 74, 246, 198, 174, 16, CARD, BL, 1.6)
    tx(c, '01 · ENTRADA', 173, 282, BL, 11.5, 1, 700, 'center')
    tx(c, '«¿Capital de', 173, 336, WH, 22, 0, 500, 'center')
    tx(c, 'Francia?»', 173, 366, WH, 22, 0, 500, 'center')
    tx(c, 'texto humano', 173, 400, DIM, 12.5, 0, 400, 'center')
  })

  arrow(c, 276, 332, 314, 332, pTok, S, 2.6)

  // Station 2: TOKENIZADOR (Hero zoom station!)
  fade(c, Math.max(0.25, pTok), () => {
    drawBlock3D(c, 320, 226, 228, 206, 14, BG_S, 'rgba(255,90,31,0.25)', 'rgba(255,90,31,0.14)', S, 2.4)
    tx(c, '02 · TOKENIZADOR', 434, 266, SL, 12, 1, 700, 'center')
    tx(c, 'Texto → IDs', 434, 316, WH, 26, 0, 500, 'center')
    rrect(c, 344, 344, 180, 46, 10, DK, S, 1.4)
    tx(c, '[12, 481, 902, …]', 434, 372, SL, 13.5, 1, 700, 'center')
  })

  arrow(c, 568, 332, 602, 332, pMod, S, 2.6)

  // Station 3: FLAN-T5-small (frozen lock)
  fade(c, Math.max(0.25, pMod), () => {
    rrect(c, 606, 246, 214, 174, 16, BG_B, BL, 1.8)
    drawLock(c, 713, 286, BL, 0.9)
    tx(c, '03 · FLAN-T5-small', 713, 334, WH, 16, 1, 700, 'center')
    tx(c, 'Pesos congelados', 713, 366, PP, 15.5, 0, 500, 'center')
    tx(c, 'Solo lectura · HF', 713, 396, BL, 11.5, 1, 700, 'center')
  })

  arrow(c, 824, 332, 862, 332, pDec, GL, 2.6)

  // Station 4: Inverso decode()
  fade(c, Math.max(0.25, pDec), () => {
    rrect(c, 868, 256, 162, 154, 16, CARD, GL, 1.6)
    tx(c, '04 · INVERSO', 949, 290, GL, 11, 1, 700, 'center')
    tx(c, 'IDs → Texto', 949, 336, WH, 20, 0, 500, 'center')
    rrect(c, 892, 356, 114, 34, 8, DK, GL, 1.2)
    tx(c, 'decode()', 949, 378, GL, 12.5, 1, 700, 'center')
  })

  arrow(c, 1034, 332, 1068, 332, pOut, GL, 2.6)

  // Station 5: Salida «París»
  fade(c, Math.max(0.25, pOut), () => {
    rrect(c, 1074, 266, 134, 134, 16, BG_G, GL, 2.2)
    tx(c, '05 · SALIDA', 1141, 302, GL, 11, 1, 700, 'center')
    tx(c, '«París»', 1141, 356, WH, 28, 0, 600, 'center')
  })

  // Traveling luminous signal dot along conveyor rail
  const sigX = lerp(173, 1141, cl(pr(cp, 0.25, 0.82)))
  dot(c, sigX, 441, 6 + amp * 2.5, cp > 0.65 ? GL : S, 14)

  // Precision viewfinder reticle zooming onto Station 02 (Tokenizador)
  fade(c, pZoom, () => {
    const rx = 308
    const ry = 204
    const rw = 254
    const rh = 244
    const clen = 20
    // 4 precision corner brackets
    const corners: ReadonlyArray<[number, number, number, number]> = [
      [rx, ry, 1, 1],
      [rx + rw, ry, -1, 1],
      [rx, ry + rh, 1, -1],
      [rx + rw, ry + rh, -1, -1],
    ]
    corners.forEach(([cx, cy, dx, dy]) => {
      line(c, cx, cy, cx + dx * clen, cy, S, 3)
      line(c, cx, cy, cx, cy + dy * clen, S, 3)
    })
    arrow(c, 438, 520, 438, 456, pZoom, S, 3)
    rrect(c, 224, 524, 428, 58, 14, BG_S, S, 1.8)
    tx(c, '↑ AQUÍ EMPIEZA EL ZOOM DEL RESTO DEL CURSO', 438, 558, WH, 12.5, 1, 700, 'center')
  })

  pill(c, 640, 622, 'OBSERVAR EL IDA Y VUELTA REAL DESMONTA LA «MAGIA» DEL CHATBOT', WH, DK, BD, 12)
}

// ============================================================================
// C07 — Regla 01: Hacer inferencia NO entrena al modelo (pesos congelados)
// Dips: 0.14, 0.21 (Primera regla), 0.37 (no entrena), 0.52 (enciclopedia), 0.75 (0 pesos)
// ============================================================================
function drawC07(e: Curso1Env) {
  const { c, cp, t, amp } = e
  beatHead(c, 'Regla 01 · Inferencia:', 'chatear NO entrena al modelo')

  const pBeam = eo(pr(cp, 0.22, 0.60))
  const pBounce = eo(pr(cp, 0.60, 0.86))

  // Left: User correction card
  rrect(c, 78, 250, 290, 204, 18, CARD, SL, 1.8)
  tx(c, 'TU CORRECCIÓN EN EL CHAT', 223, 288, SL, 11.5, 1, 700, 'center')
  rrect(c, 102, 312, 242, 74, 12, BG_S, S, 1.5)
  tx(c, '«¡No! Corrige esa', 223, 344, WH, 18, 0, 500, 'center')
  tx(c, 'respuesta ahora»', 223, 368, WH, 18, 0, 500, 'center')
  tx(c, 'entra como prompt normal', 223, 424, DIM, 13.5, 0, 400, 'center')

  arrow(c, 374, 352, 434, 352, pBeam, SL, 2.8)

  // Center: Frosted Glass Vault housing 6 COMPLETELY STATIC dials!
  drawBlock3D(c, 442, 180, 406, 356, 18, 'rgba(96,165,250,0.08)', 'rgba(147,197,253,0.16)', 'rgba(96,165,250,0.10)', BL, 2.2)
  // Diagonal glass reflection lines
  line(c, 466, 200, 514, 248, 'rgba(255,255,255,0.08)', 2)
  line(c, 488, 200, 536, 248, 'rgba(255,255,255,0.05)', 2)

  drawLock(c, 645, 222, BL, 1.15)
  tx(c, 'FLAN-T5 · PESOS CONGELADOS', 645, 266, WH, 15, 1, 700, 'center')
  pill(c, 645, 280, 'MODO SOLO LECTURA', BL, DK, B, 11)

  // 6 static frozen dials (fixed angles — NEVER rotate!)
  const fixedAngles = [-2.1, -0.7, 0.4, 1.6, -1.3, 0.9]
  fixedAngles.forEach((ang, i) => {
    const col = i % 3
    const row = Math.floor(i / 3)
    const kx = 528 + col * 117
    const ky = 368 + row * 94
    drawKnob(c, kx, ky, 24, ang, BL, true)
    tx(c, `w${i + 1}`, kx, ky + 40, FAIN, 11, 1, 700, 'center')
  })

  // Read-only light pulse gliding strictly over the glass without moving a dial
  if (pBeam > 0.05) {
    const px = lerp(452, 838, (t * 0.45) % 1)
    dot(c, px, 352, 6 + amp * 2, SL, 14)
    line(c, 452, 352, 838, 352, 'rgba(255,133,89,0.28)', 2, 1)
  }

  // Right: Printed Encyclopedia Analogy + 0 pesos modificados
  fade(c, pBounce, () => {
    arrow(c, 868, 352, 916, 352, pBounce, BL, 2.8)
    rrect(c, 922, 198, 284, 318, 18, CARD, BD, 1.6)
    tx(c, 'COMO UNA ENCICLOPEDIA', 1064, 236, BL, 11.5, 1, 700, 'center')
    // Printed book icon
    drawBlock3D(c, 998, 260, 120, 108, 12, DK, 'rgba(243,242,238,0.14)', 'rgba(243,242,238,0.08)', BL, 1.6)
    line(c, 1018, 268, 1018, 360, BL, 1.4)
    tx(c, 'IMPRESA', 1066, 318, PP, 12, 1, 700, 'center')
    tx(c, 'Te responde,', 1064, 404, WH, 16.5, 0, 500, 'center')
    tx(c, 'pero no se reescribe.', 1064, 428, DIM, 15.5, 0, 400, 'center')
    pill(c, 1064, 456, '0 PESOS MODIFICADOS', SL, BG_S, S, 11.5)
  })

  pill(c, 640, 622, 'INFERENCIA = PASAR NÚMEROS POR PESOS CONGELADOS · NO CAMBIA NINGÚN PESO', BL, BG_B, B, 11.8)
}

// ============================================================================
// C08 — Regla 02: Sin memoria mágica («Me llamo Marc» → «¿Cómo me llamo?»)
// Dips: 0.07, 0.20 (sin memoria), 0.35 (Marc), 0.49 (¿cómo me llamo?), 0.65 (bucle), 0.77 (reenvía historial)
// ============================================================================
function drawC08(e: Curso1Env) {
  const { c, cp, t } = e
  beatHead(c, 'Regla 02 · Sin memoria mágica:', 'tu código reenvía el historial')

  const pT1 = eo(pr(cp, 0.14, 0.32))
  const pT2 = eo(pr(cp, 0.40, 0.56))
  const pHist = eio(pr(cp, 0.66, 0.86))

  // Center frozen FLAN-T5 engine (persistent across Phase A and Phase B!)
  rrect(c, 534, 214, 240, 290, 20, CARD, pHist > 0.4 ? GL : B, 2)
  drawLock(c, 654, 276, pHist > 0.4 ? GL : BL, 1.05)
  tx(c, 'FLAN-T5', 654, 344, WH, 28, 0, 500, 'center')
  pill(c, 654, 366, 'SIN ESTADO PROPIO', pHist > 0.4 ? GL : BL, DK, pHist > 0.4 ? G : B, 10.5)
  tx(c, 'Solo lee el prompt', 654, 434, DIM, 14, 0, 400, 'center')
  tx(c, 'de la llamada actual', 654, 456, DIM, 14, 0, 400, 'center')

  // Left: Turn 1 card (fades out when Turn 2 arrives alone, then snaps back inside History bundle!)
  const t1Alpha = pHist > 0.1 ? 1 : 1 - pT2 * 0.74
  const t1Drop = pHist > 0.1 ? 0 : pT2 * 18
  fade(c, pT1 * t1Alpha, () => {
    rrect(c, 92, 198 + t1Drop, 354, 104, 14, pHist > 0.3 ? BG_G : CARD, pHist > 0.3 ? GL : pT2 > 0.2 ? RL : BD, pHist > 0.3 ? 1.8 : 1.4)
    tx(c, pHist > 0.3 ? 'HISTORIAL · TURNO 1' : pT2 > 0.2 ? 'TURNO 1 · DESCARTADO' : 'TURNO 1', 116, 230 + t1Drop, pHist > 0.3 ? GL : pT2 > 0.2 ? RL : SL, 11.5)
    tx(c, '«Me llamo Marc»', 116, 274 + t1Drop, WH, 25, 0, 500)
  })

  // Left: Turn 2 card
  fade(c, pT2, () => {
    rrect(c, 92, 346, 354, 104, 14, pHist > 0.3 ? BG_G : BG_S, pHist > 0.3 ? GL : S, 2)
    tx(c, 'TURNO 2 · PREGUNTA ACTUAL', 116, 378, pHist > 0.3 ? GL : SL, 11.5)
    tx(c, '«¿Cómo me llamo?»', 116, 422, WH, 25, 0, 500)
  })

  // Phase B: Emerald code bracket bundling Turn 1 + Turn 2 together!
  fade(c, pHist, () => {
    rrect(c, 74, 178, 390, 294, 20, 'none', GL, 2.4, 1)
    pill(c, 269, 496, 'TU CÓDIGO REENVÍA EL HISTORIAL', GL, BG_G, G, 11.5)
    // Feedback loop ribbon cleanly routing outside the left border from the pill's left edge
    quadRibbon(c, 134, 510, 42, 500, 72, 260, pHist, GL, 2.2, 1, t * 0.5)
  })

  // Input & output arrows
  const inY = pHist > 0.3 ? 326 : pT2 > 0.2 ? 398 : 250
  const flowCol = pHist > 0.3 ? GL : pT2 > 0.2 ? RL : S
  arrow(c, 456, inY, 526, 358, pT1, flowCol, 3)
  arrow(c, 782, 358, 862, 358, pT1, flowCol, 3)

  // Right: Response monitor
  const resCol = pHist > 0.35 ? GL : pT2 > 0.35 ? RL : BL
  const resBg = pHist > 0.35 ? BG_G : pT2 > 0.35 ? BG_R : CARD
  const resTxt = pHist > 0.35 ? '✓ «Te llamas Marc»' : pT2 > 0.35 ? '✗ «No lo sé» (?)' : '«¡Hola Marc!»'
  const resSub = pHist > 0.35 ? 'El historial viajó en el prompt' : pT2 > 0.35 ? 'En bucle básico solo llegó Turno 2' : 'Turno 1 recibido'

  rrect(c, 872, 268, 336, 180, 18, resBg, resCol, 2.2)
  tx(c, 'RESPUESTA DEL MODELO', 1040, 308, resCol, 11.5, 1, 700, 'center')
  tx(c, resTxt, 1040, 366, WH, 26, 0, 500, 'center')
  tx(c, resSub, 1040, 412, DIM, 13.5, 0, 400, 'center')

  pill(c, 640, 622, pHist > 0.35 ? 'LA MEMORIA CONVERSACIONAL LA GESTIONA TU CÓDIGO, NO EL MODELO' : 'BUCLE BÁSICO · CADA LLAMADA VIAJA AISLADA', pHist > 0.35 ? GL : SL, pHist > 0.35 ? BG_G : BG_S, pHist > 0.35 ? G : S, 12)
}

// ============================================================================
// C09 — Dentro del tokenizador: palabra vs carácter (Fase A -> Fase B limpio!)
// Dips: 0.14 (token≠palabra), 0.26, 0.40 (correr…), 0.57 (errata), 0.70 (caracteres gato), 0.83
// ============================================================================
function drawC09(e: Curso1Env) {
  const { c, cp } = e
  const pAOut = 1 - eo(pr(cp, 0.59, 0.65))
  const pB = eo(pr(cp, 0.63, 0.72))

  if (pAOut > 0.01) {
    fade(c, pAOut, () => {
      beatHead(c, 'Tokenizador · Extremo A:', 'cortar por palabras explota')

      // Top surprise strip: what a token can be
      rrect(c, 74, 150, 1132, 62, 12, CARD, BL, 1.4)
      tx(c, 'UN TOKEN ≠ SIEMPRE UNA PALABRA:', 102, 186, BL, 12)
      const kinds = ['Palabra entera', 'Trozo frecuente', 'Signo «?»', 'Espacio «␣»']
      kinds.forEach((kd, i) => {
        pill(c, 480 + i * 194, 167, kd, WH, DK, BD, 11.5)
      })

      // Word-level dictionary explosion rack
      const pWords = eo(pr(cp, 0.26, 0.48))
      const pErr = eo(pr(cp, 0.46, 0.58))
      rrect(c, 74, 240, 1132, 342, 18, CARD, RL, 1.8)
      tx(c, 'OPCIÓN A · POR PALABRAS COMPLETAS', 106, 278, RL, 12.5)

      const forms = [
        { w: '"correr"', id: '#1041' },
        { w: '"corriendo"', id: '#1042' },
        { w: '"corredor"', id: '#1043' },
        { w: '"correría"', id: '#1044' },
      ]
      forms.forEach((fm, i) => {
        const a = eo(pr(cp, 0.26 + i * 0.04, 0.36 + i * 0.04))
        fade(c, a, () => {
          drawBlock3D(c, 106 + i * 172, 308, 152, 86, 10, DK, 'rgba(255,255,255,0.06)', 'rgba(255,255,255,0.03)', BD, 1.4)
          tx(c, fm.w, 182 + i * 172, 348, WH, 20, 0, 500, 'center')
          tx(c, fm.id, 182 + i * 172, 376, SL, 12, 1, 700, 'center')
        })
      })

      // Typo bouncing red
      fade(c, pErr, () => {
        rrect(c, 816, 308, 356, 86, 12, BG_R, R, 2, 1)
        tx(c, '"corrieno"  (errata)', 994, 346, WH, 20, 0, 500, 'center')
        tx(c, '✗ NO EXISTE → DEJA AL MODELO EN BLANCO', 994, 374, RL, 11.5, 1, 700, 'center')
      })

      // Vocabulary overload bar
      tx(c, 'TAMAÑO DEL DICCIONARIO (CADA CONJUGACIÓN Y PLURAL AÑADE UNA FICHA)', 106, 456, DIM, 11.5)
      rrect(c, 106, 474, 1066, 30, 15, DK, BD, 1.2)
      rrect(c, 106, 474, Math.max(40, 1066 * (0.2 + 0.78 * pWords)), 30, 15, R)
      tx(c, 'EXPLOTA EN MEMORIA', 1152, 494, WH, 12, 1, 700, 'right')

      pill(c, 640, 622, 'POR PALABRAS · DICCIONARIO GIGANTE Y FRÁGIL ANTE ERRATAS', RL, BG_R, R, 12)
    })
  }

  if (pB > 0.01) {
    fade(c, pB, () => {
      beatHead(c, 'Tokenizador · Extremo B:', 'por caracteres alarga todo')

      // "gato" -> ["g", "a", "t", "o"]
      rrect(c, 74, 166, 1132, 174, 18, CARD, BL, 1.6)
      tx(c, 'OPCIÓN B · POR CARACTERES SUELTOS', 106, 204, BL, 12.5)
      drawBlock3D(c, 106, 232, 168, 74, 10, BG_B, 'rgba(96,165,250,0.22)', 'rgba(96,165,250,0.1)', B, 1.8)
      tx(c, '"gato"', 190, 278, WH, 28, 0, 500, 'center')

      arrow(c, 296, 269, 360, 269, pB, BL, 2.8)

      const gChars = ['"g"', '"a"', '"t"', '"o"']
      gChars.forEach((ch, i) => {
        const a = eo(pr(cp, 0.65 + i * 0.03, 0.75 + i * 0.03))
        fade(c, a, () => {
          drawBlock3D(c, 376 + i * 110, 232, 86, 74, 10, DK, 'rgba(255,255,255,0.08)', 'rgba(255,255,255,0.04)', BL, 1.6)
          tx(c, ch, 419 + i * 110, 276, WH, 24, 1, 700, 'center')
        })
      })

      rrect(c, 848, 224, 324, 88, 12, BG_G, GL, 1.5)
      tx(c, '✓ VOCABULARIO MÍNIMO', 1010, 258, GL, 12, 1, 700, 'center')
      tx(c, 'Basta el abecedario · 0 desconocidas', 1010, 288, PP, 14, 0, 400, 'center')

      // Runaway ribbon for a short phrase
      const pRibbon = eo(pr(cp, 0.68, 0.84))
      rrect(c, 74, 368, 1132, 214, 18, CARD, Y, 1.8)
      tx(c, 'PERO UNA FRASE CORTA SE VUELVE ETERNA: «el gato duerme» → 14 TOKENS', 106, 404, YL, 12)
      const chars = ['e', 'l', '␣', 'g', 'a', 't', 'o', '␣', 'd', 'u', 'e', 'r', 'm', 'e']
      chars.forEach((ch, i) => {
        const a = eo(pr(cp, 0.66 + i * 0.009, 0.72 + i * 0.009))
        fade(c, a, () => {
          rrect(c, 106 + i * 76, 428, 64, 58, 9, DK, ch === '␣' ? S : Y, 1.4)
          tx(c, ch, 138 + i * 76, 464, ch === '␣' ? SL : WH, 20, 1, 700, 'center')
        })
      })

      tx(c, 'LONGITUD DE SECUENCIA', 106, 524, DIM, 11.5)
      tx(c, 'A LA RED LE CUESTA JUNTAR SIGNIFICADO', 1172, 524, YL, 11.5, 1, 700, 'right')
      rrect(c, 106, 538, 1066, 22, 11, DK, BD, 1)
      rrect(c, 106, 538, Math.max(40, 1066 * (0.25 + 0.72 * pRibbon)), 22, 11, Y)

      pill(c, 640, 622, 'NI PALABRAS (EXPLOTA) NI CARACTERES (ETERNO) · NECESITAMOS UN PUNTO DULCE', SL, BG_S, S, 11.8)
    })
  }
}

// ============================================================================
// C10 — Punto dulce: subpalabras (subwords) como piezas de Lego 2.5D
// Dips: 0.08, 0.20 (subwords Lego), 0.42 (comunes enteras), 0.54 (increíble+mente), 0.71, 0.82 (BERT/GPT/XLNet)
// ============================================================================
function drawC10(e: Curso1Env) {
  const { c, cp } = e
  beatHead(c, 'El punto dulce:', 'subpalabras como piezas de Lego')

  const pCom = eo(pr(cp, 0.22, 0.42))
  const pSplit = eio(pr(cp, 0.50, 0.72))
  const pBadge = eo(pr(cp, 0.74, 0.90))

  // Top lane: Common words stay 100% intact
  fade(c, Math.max(0.25, pCom), () => {
    rrect(c, 74, 158, 1132, 134, 18, CARD, GL, 1.6)
    tx(c, 'PALABRAS COMUNES → QUEDAN ENTERAS EN 1 SOLO TOKEN', 106, 194, GL, 12)
    const commons = ['"me"', '"gusta"', '"gato"']
    commons.forEach((w, i) => {
      drawBlock3D(c, 106 + i * 230, 214, 192, 58, 9, BG_G, 'rgba(16,185,129,0.24)', 'rgba(16,185,129,0.12)', GL, 1.8)
      tx(c, w, 202 + i * 230, 252, WH, 24, 0, 500, 'center')
    })
    pill(c, 988, 228, '✓ SIN FRAGMENTAR', GL, BG_G, G, 12)
  })

  // Center workbench: "increíblemente" laser-split into 2 interlocking 2.5D Lego bricks!
  rrect(c, 74, 316, 1132, 274, 18, CARD, S, 1.8)
  tx(c, 'PALABRAS LARGAS O RARAS → SE ARMAN CON FRAGMENTOS REUTILIZABLES', 106, 352, SL, 12)

  const spread = pSplit * 64
  if (pSplit < 0.08) {
    drawBlock3D(c, 370, 404, 540, 88, 14, DK, 'rgba(255,255,255,0.08)', 'rgba(255,255,255,0.04)', BD, 1.8)
    tx(c, '"increíblemente"', 640, 458, WH, 34, 0, 500, 'center')
  } else {
    drawLegoBrick(c, 336 - spread, 404, 290, 88, B, BG_B, 'rgba(96,165,250,0.22)', 'increíble', 'RAÍZ CONOCIDA', 3, true)
    drawLegoBrick(c, 654 + spread, 404, 260, 88, S, BG_S, 'rgba(255,90,31,0.24)', 'mente', 'SUFIJO REUTILIZABLE', 3, false)
  }

  // Precision orange laser beam firing right at the seam during split
  if (pSplit > 0.04 && pSplit < 0.72) {
    c.save()
    c.strokeStyle = S
    c.lineWidth = 3.2
    c.shadowColor = S
    c.shadowBlur = 16
    c.beginPath()
    c.moveTo(640, 374)
    c.lineTo(640, 514)
    c.stroke()
    c.restore()
  }

  // Bottom badges inside workbench
  fade(c, pBadge, () => {
    pill(c, 300, 542, '✓ VOCABULARIO COMPACTO', GL, BG_G, G, 11.5)
    pill(c, 640, 542, '✓ SECUENCIAS CORTAS', BL, BG_B, B, 11.5)
    pill(c, 980, 542, 'ESTÁNDAR: BERT · GPT · XLNet', SL, BG_S, S, 11.5)
  })

  pill(c, 640, 622, 'SUBWORDS · EQUILIBRAN TAMAÑO DEL DICCIONARIO Y LONGITUD DE FRASE', WH, DK, BD, 12)
}

// ============================================================================
// C11 — Estadística pura (no gramática escolar) y 5 cortes distintos
// Dips: 0.14 (no gramática), 0.24 (estadística), 0.44 (corpus), 0.57 (no universal), 0.69, 0.81
// ============================================================================
function drawC11(e: Curso1Env) {
  const { c, cp } = e
  beatHead(c, 'Estadística pura:', 'no existe un corte universal')

  const pStat = eo(pr(cp, 0.12, 0.36))
  const pTracks = eo(pr(cp, 0.52, 0.90))

  // Left panel: Grammar crossed out vs Corpus frequency histogram
  rrect(c, 74, 162, 344, 428, 18, CARD, BD, 1.6)
  rrect(c, 100, 190, 292, 74, 12, BG_R, R, 1.5, 1)
  tx(c, '✗ GRAMÁTICA ESCOLAR', 246, 222, RL, 12.5, 1, 700, 'center')
  tx(c, 'No busca raíces del diccionario', 246, 248, DIM, 13.5, 0, 400, 'center')

  fade(c, pStat, () => {
    rrect(c, 100, 286, 292, 276, 14, DK, GL, 1.6)
    tx(c, '✓ ESTADÍSTICA EN EL CORPUS', 246, 318, GL, 11.5, 1, 700, 'center')
    const bars = [
      { lbl: 'mente', pct: 0.92, col: S },
      { lbl: 'ción', pct: 0.84, col: SL },
      { lbl: 'in-', pct: 0.72, col: B },
      { lbl: 'pre-', pct: 0.58, col: BL },
      { lbl: 'ando', pct: 0.66, col: GL },
    ]
    bars.forEach((b, i) => {
      const by = 342 + i * 42
      tx(c, b.lbl, 118, by + 18, PP, 13, 1, 700)
      rrect(c, 186, by + 4, 184, 18, 9, CARD)
      rrect(c, 186, by + 4, Math.max(18, 184 * b.pct * pStat), 18, 9, b.col)
    })
  })

  // Right panel: 5 parallel tokenizers slicing the exact same phrase differently!
  rrect(c, 444, 162, 762, 428, 18, CARD, BL, 1.6)
  tx(c, 'MISMA FRASE EN 5 LIBRERÍAS → CORTES DISTINTOS', 472, 196, BL, 12)
  rrect(c, 472, 212, 706, 44, 10, DK, BD, 1.2)
  tx(c, 'Entrada:  "No es increíblemente fácil."', 825, 240, WH, 18, 0, 500, 'center')

  const libs: ReadonlyArray<{ name: string; col: string; toks: readonly string[]; t0: number }> = [
    { name: 'NLTK', col: BL, toks: ['No', 'es', 'increíblemente', 'fácil', '.'], t0: 0.56 },
    { name: 'spaCy', col: B, toks: ['No', 'es', 'increíblemente', 'fácil', '.'], t0: 0.62 },
    { name: 'torchtext', col: YL, toks: ['no', 'es', 'increíblemente', 'fácil', '.'], t0: 0.68 },
    { name: 'BERT', col: SL, toks: ['no', 'es', 'increíble', '##mente', 'fácil', '.'], t0: 0.74 },
    { name: 'XLNet', col: GL, toks: ['▁No', '▁es', '▁increíble', 'mente', '▁fácil', '.'], t0: 0.80 },
  ]

  libs.forEach((lb, row) => {
    const a = eo(pr(cp, lb.t0, lb.t0 + 0.12))
    const ry = 278 + row * 60
    fade(c, Math.max(0.18, a * pTracks + 0.18), () => {
      rrect(c, 472, ry, 126, 42, 9, DK, a > 0.3 ? lb.col : BD, a > 0.3 ? 1.8 : 1.1)
      tx(c, lb.name, 535, ry + 26, a > 0.3 ? lb.col : DIM, 12.5, 1, 700, 'center')

      let cx = 614
      lb.toks.forEach(tk => {
        c.font = `700 13px ${M}`
        const tw = Math.max(36, c.measureText(tk).width + 22)
        const isSub = tk.startsWith('##') || tk.startsWith('▁') || tk === 'mente'
        rrect(c, cx, ry + 2, tw, 38, 8, isSub ? BG_S : CARD, isSub ? S : lb.col, isSub ? 1.6 : 1.2)
        tx(c, tk, cx + tw / 2, ry + 26, WH, 13, 1, 700, 'center')
        cx += tw + 8
      })
    })
  })

  pill(c, 640, 622, 'NLTK · spaCy · basic_english (torchtext) · BERT · XLNet → CADA UNO CORTA A SU MANERA', SL, BG_S, S, 11.5)
}

// ============================================================================
// C12 — Traza «me gusta aprender» → [12, 7, 31] + Pasillo de taquillas (300 ≠ 3×100)
// Dips: 0.13 (frase), 0.28 (vocabulario), 0.45 (12,7,31), 0.57 (300≠3×100), 0.77 (taquilla -> C02)
// ============================================================================
function drawC12(e: Curso1Env) {
  const { c, cp, amp } = e
  beatHead(c, 'Vocabulario e IDs:', 'un dorsal de taquilla, no una magnitud')

  const pTrace = eo(pr(cp, 0.06, 0.42))
  const pLockers = eo(pr(cp, 0.44, 0.62))
  const pOpen = eio(pr(cp, 0.68, 0.88))

  // Top 3-step pipeline trace (real words paired with IDs!)
  const steps = [
    { k: 'TEXTO', v: '"me gusta aprender"', x: 74, w: 300, col: BD, bg: CARD },
    { k: 'TOKENS', v: '["me", "gusta", "aprender"]', x: 430, w: 368, col: BL, bg: BG_B },
    { k: 'IDS (DORSALES)', v: '[12, 7, 31]', x: 854, w: 352, col: S, bg: BG_S },
  ]
  steps.forEach((st, i) => {
    const a = eo(pr(cp, 0.04 + i * 0.14, 0.18 + i * 0.14))
    fade(c, a, () => {
      rrect(c, st.x, 152, st.w, 84, 14, st.bg, st.col, i === 2 ? 2 : 1.5)
      tx(c, st.k, st.x + st.w / 2, 180, i === 2 ? SL : i === 1 ? BL : DIM, 11, 1, 700, 'center')
      tx(c, st.v, st.x + st.w / 2, 216, WH, i === 2 ? 24 : 18.5, i > 0 ? 1 : 0, i === 2 ? 700 : 500, 'center')
    })
    if (i < 2) arrow(c, st.x + st.w + 8, 194, steps[i + 1].x - 8, 194, pTrace, S, 2.6)
  })

  // Bottom 2.5D steel gym locker wall — ALL EQUAL HEIGHT!
  fade(c, pLockers, () => {
    const lockers = [
      { id: '#7', word: '«gusta»', open: false },
      { id: '#12', word: '«me»', open: false },
      { id: '#31', word: '«aprender»', open: true },
      { id: '#100', word: '«mesa»', open: false },
      { id: '#300', word: '«sol»', open: false },
    ]
    const lw = 192
    const lh = 250
    const gap = 28
    const startX = 640 - (5 * lw + 4 * gap) / 2
    const ly = 316

    lockers.forEach((lk, i) => {
      const lx = startX + i * (lw + gap)
      // Interior cavity for locker #31
      if (lk.open) {
        rrect(c, lx, ly, lw, lh, 12, BG_G, GL, 2.2)
        tx(c, 'EMBEDDING', lx + lw / 2 + 12, ly + 106, GL, 12.5, 1, 700, 'center')
        tx(c, '[0.42, −0.18,', lx + lw / 2 + 12, ly + 144, WH, 15, 1, 700, 'center')
        tx(c, ' 0.91, …]', lx + lw / 2 + 12, ly + 170, WH, 15, 1, 700, 'center')
        pill(c, lx + lw / 2 + 12, ly + 206, 'CURSO 02', GL, DK, G, 11)
        dot(c, lx + lw / 2 + 12, ly + 62, 6 + amp * 2.5, GL, 16)
      }

      // Steel locker door (swings open smoothly in 2.5D for #31!)
      const doorW = lk.open ? Math.max(22, lw * (1 - pOpen * 0.88)) : lw
      const isScalePair = i >= 3
      drawBlock3D(
        c,
        lx,
        ly,
        doorW,
        lh,
        lk.open && pOpen > 0.3 ? 4 : 10,
        '#181C26',
        'rgba(255,255,255,0.08)',
        'rgba(255,255,255,0.04)',
        lk.open ? S : isScalePair ? BL : BD,
        lk.open ? 2.2 : 1.5,
      )
      if (doorW > 110) {
        // Locker air vents
        for (let v = 0; v < 3; v += 1) line(c, lx + 44, ly + 28 + v * 10, lx + doorW - 44, ly + 28 + v * 10, FAIN, 2)
        pill(c, lx + doorW / 2, ly + 84, lk.id, lk.open ? WH : SL, lk.open ? S : BG_S, S, 14)
        tx(c, lk.word, lx + doorW / 2, ly + 162, WH, 21, 0, 500, 'center')
        // Handle
        rrect(c, lx + doorW - 22, ly + 122, 7, 30, 3, FAIN)
      }
    })

    // Equal-height ruler spanning #100 and #300 with clean gap around the pill
    const x100 = startX + 3 * (lw + gap)
    const x300 = startX + 4 * (lw + gap) + lw
    const midX = (x100 + x300) / 2
    const ruleY = 276
    fade(c, eo(pr(cp, 0.54, 0.70)), () => {
      line(c, x100, ruleY, midX - 122, ruleY, RL, 2, 1)
      line(c, midX + 122, ruleY, x300, ruleY, RL, 2, 1)
      line(c, x100, ruleY - 6, x100, ruleY + 6, RL, 2)
      line(c, x300, ruleY - 6, x300, ruleY + 6, RL, 2)
      pill(c, midX, ruleY - 14, 'MISMA ALTURA · 300 ≠ 3 × 100', RL, DK, R, 11)
    })
  })

  pill(c, 640, 622, 'UN ID SOLO IDENTIFICA LA TAQUILLA · SU CONTENIDO (EMBEDDING) LO ABRIMOS EN CURSO 02', GL, BG_G, G, 11.8)
}

// ============================================================================
// C13 — Matrimonio inseparable: ID 402 («mesa» en spaCy vs «hospital» en BERT)
// Dips: 0.12, 0.22 (inseparables), 0.31 (402), 0.59 (mesa/hospital), 0.69 (sin excepción), 0.86
// ============================================================================
function drawC13(e: Curso1Env) {
  const { c, cp, t } = e
  beatHead(c, 'Tokenizador y modelo:', 'un matrimonio inseparable')

  const pSend = eo(pr(cp, 0.24, 0.54))
  const pFail = eo(pr(cp, 0.58, 0.84))

  // Left cabinet: spaCy
  drawBlock3D(c, 82, 184, 344, 320, 14, CARD, 'rgba(96,165,250,0.14)', 'rgba(96,165,250,0.06)', B, 2)
  pill(c, 254, 210, 'TOKENIZADOR spaCy', BL, BG_B, B, 12)
  rrect(c, 132, 268, 244, 152, 14, DK, BL, 1.5)
  drawTableIcon(c, 254, 324, BL)
  tx(c, '«mesa»', 254, 382, WH, 26, 0, 500, 'center')
  pill(c, 254, 444, 'ENVÍA ID  402', WH, S, SL, 13)

  // Center misaligned gears + traveling ID 402 packet
  drawGear(c, 594, 336, 36, 10, t * 1.1, BL, BG_B)
  drawGear(c, 686, 336, 36, 10, t * 1.1 + 0.2, RL, BG_R) // Same rotation direction = clashing teeth!
  arrow(c, 444, 336, 536, 336, pSend, S, 3)
  arrow(c, 744, 336, 836, 336, pSend, R, 3)
  pill(c, 640, 232, 'ID 402 CRUZADO', SL, BG_S, S, 12.5)

  // Sparks at gear clash point
  fade(c, pFail, () => {
    for (let k = 0; k < 5; k += 1) {
      const a = t * 6 + k * 1.25
      dot(c, 640 + Math.cos(a) * 18, 336 + Math.sin(a) * 18, 3, YL, 10)
    }
    tx(c, 'DIENTES DESALINEADOS', 640, 412, RL, 11, 1, 700, 'center')
  })

  // Right cabinet: BERT
  fade(c, Math.max(0.25, pSend), () => {
    drawBlock3D(c, 850, 184, 344, 320, 14, BG_R, 'rgba(239,68,68,0.18)', 'rgba(239,68,68,0.08)', R, 2)
    pill(c, 1022, 210, 'MODELO BERT', RL, BG_R, R, 12)
    rrect(c, 900, 268, 244, 152, 14, DK, RL, 1.5)
    drawHospitalIcon(c, 1022, 324, RL)
    tx(c, '«hospital»', 1022, 382, RL, 26, 0, 500, 'center')
    pill(c, 1022, 444, 'ABRE TAQUILLA 402', RL, DK, R, 12)
  })

  // Bottom silent-bug dashboard: Green "0 EXCEPCIONES" right next to Red "SINSENTIDO"
  fade(c, pFail, () => {
    rrect(c, 174, 530, 434, 62, 14, BG_G, GL, 1.6)
    dot(c, 210, 561, 7, GL, 12)
    tx(c, 'CÓDIGO CORRE · 0 EXCEPCIONES', 236, 566, GL, 13.5)

    rrect(c, 672, 530, 434, 62, 14, BG_R, R, 2)
    dot(c, 708, 561, 7, R, 12)
    tx(c, '✗ EL MODELO LEE UN SINSENTIDO', 734, 566, RL, 13.5)
  })

  pill(c, 640, 622, 'EMPAREJA SIEMPRE CADA MODELO CON SU PROPIO TOKENIZADOR', WH, DK, BD, 12)
}

// ============================================================================
// C14 — Vocabulario propio con build_vocab_from_iterator: solo train y congelar
// Dips: 0.27 (build_vocab_from_iterator), 0.36 (únicamente train), 0.79 (congélalo val/test)
// ============================================================================
function drawC14(e: Curso1Env) {
  const { c, cp, t } = e
  beatHead(c, 'Vocabulario propio:', 'créalo solo con train y congélalo')

  const pPour = eo(pr(cp, 0.14, 0.48))
  const pLock = eo(pr(cp, 0.54, 0.80))

  // Top 3 data split silos
  const silos = [
    { name: 'TRAIN', sub: 'Construye vocab', x: 146, col: G, bg: BG_G, open: true },
    { name: 'VALIDACIÓN', sub: 'Solo consulta', x: 528, col: B, bg: BG_B, open: false },
    { name: 'TEST', sub: 'Solo consulta', x: 910, col: DIM, bg: CARD, open: false },
  ]
  silos.forEach(sl => {
    drawBlock3D(c, sl.x, 158, 224, 114, 12, sl.bg, 'rgba(255,255,255,0.07)', 'rgba(255,255,255,0.03)', sl.col, sl.open ? 2.2 : 1.5)
    tx(c, sl.name, sl.x + 112, 204, WH, 22, 1, 700, 'center')
    tx(c, sl.sub, sl.x + 112, 240, sl.col, 13.5, 0, 500, 'center')
  })

  // Flow ONLY from TRAIN down into build_vocab_from_iterator forge!
  quadRibbon(c, 258, 276, 258, 360, 420, 412, pPour, G, 3.6, 0, t * 0.65)
  pill(c, 212, 344, '✓ ÚNICA ENTRADA', GL, BG_G, G, 11)

  // Red dashed no-leak barrier strictly above the forge under VAL
  fade(c, pPour, () => {
    line(c, 456, 326, 864, 326, R, 2.4, 1)
    pill(c, 660, 312, '✗ PROHIBIDO ENTRAR AL BUILD (SIN FUGA)', RL, DK, R, 11)
  })

  // Center-bottom vocabulary ledger forged from train, then sealed with padlock
  rrect(c, 426, 376, 428, 208, 18, pLock > 0.4 ? BG_G : CARD, pLock > 0.4 ? GL : S, 2.2)
  tx(c, 'build_vocab_from_iterator(train)', 640, 412, pLock > 0.4 ? GL : SL, 13, 1, 700, 'center')
  rrect(c, 460, 430, 360, 96, 12, DK, BD, 1.3)
  tx(c, '"me" → 12   ·   "gusta" → 7', 640, 466, WH, 15, 1, 700, 'center')
  tx(c, '"aprender" → 31   ·   <unk> → 0', 640, 500, DIM, 14, 1, 700, 'center')

  fade(c, pLock, () => {
    drawLock(c, 820, 408, GL, 1.05)
    pill(c, 640, 544, 'VOCABULARIO CONGELADO · SOLO LECTURA', GL, BG_G, G, 11.5)
    // VAL and TEST route cleanly down the right corridor well away from the red barrier
    quadRibbon(c, 756, 214, 968, 290, 864, 468, pLock, BL, 2.2, 1)
    quadRibbon(c, 1022, 276, 1094, 484, 864, 496, pLock, BL, 2.2, 1)
    tx(c, 'consulta congelada', 1058, 524, BL, 11.5, 1, 700, 'center')
  })

  pill(c, 640, 622, 'CONSTRUYE TU VOCABULARIO SOLO CON TRAIN PARA NO FILTRAR EL EXAMEN', WH, DK, BD, 12)
}

// ============================================================================
// C15 — 4 señales de tráfico: <unk>, <pad>, <bos>/<sos>, <eos>
// Dips: 0.18 (4 señales), 0.35 (<unk>), 0.52 (<pad>), 0.63 (<bos>), 0.85 (<eos>)
// ============================================================================
function drawC15(e: Curso1Env) {
  const { c, cp, amp } = e
  beatHead(c, 'Cuatro tokens especiales:', 'las señales de tráfico del texto')

  // Perspective highway surface along bottom
  drawFloorPlane(c, 640, 504, 1140, 174)
  line(c, 104, 506, 1176, 506, 'rgba(243,242,238,0.22)', 2, 1)

  const signs = [
    { tok: '<unk>', quote: '«Ni idea»', desc: 'Palabra ausente del vocabulario', col: Y, fg: YL, bg: BG_Y, t0: 0.18 },
    { tok: '<pad>', quote: '«Es relleno»', desc: 'Iguala frases cortas en un lote', col: S, fg: SL, bg: BG_S, t0: 0.36 },
    { tok: '<bos> / <sos>', quote: '«¡Arrancamos!»', desc: 'Marca el inicio de la secuencia', col: B, fg: BL, bg: BG_B, t0: 0.54 },
    { tok: '<eos>', quote: '«Para ya»', desc: 'Indica al modelo cuándo detenerse', col: G, fg: GL, bg: BG_G, t0: 0.72 },
  ]

  const xs = [200, 492, 788, 1080]
  signs.forEach((sg, i) => {
    const a = eo(pr(cp, sg.t0, sg.t0 + 0.14))
    const cx = xs[i]
    const isPad = i === 1
    fade(c, Math.max(0.18, a), () => {
      // Road post pole interrupted cleanly behind the plaque (never crosses text!)
      line(c, cx, 316, cx, 376, a > 0.3 ? sg.col : BD, 5)
      line(c, cx, 484, cx, 534, a > 0.3 ? sg.col : BD, 5)
      dot(c, cx, 534, 7, a > 0.3 ? sg.col : FAIN)

      // Custom sculpted traffic sign head at y = 266
      const sy = 258
      if (i === 0) {
        // Amber caution triangle
        c.beginPath()
        c.moveTo(cx, sy - 64)
        c.lineTo(cx + 68, sy + 52)
        c.lineTo(cx - 68, sy + 52)
        c.closePath()
        c.fillStyle = BG_Y
        c.fill()
        c.strokeStyle = Y
        c.lineWidth = 3
        c.stroke()
        tx(c, '?', cx, sy + 28, YL, 48, 1, 700, 'center')
      } else if (i === 1) {
        // Highlighted signal-orange hollow dashed padding square
        drawBlock3D(c, cx - 64, sy - 58, 128, 114, 12, BG_S, 'rgba(255,90,31,0.28)', 'rgba(255,90,31,0.14)', S, 2.6)
        rrect(c, cx - 44, sy - 38, 88, 74, 8, DK, SL, 1.8, 1)
        tx(c, 'PAD', cx, sy + 8, WH, 22, 1, 700, 'center')
        dot(c, cx, sy - 76, 5 + amp * 2.5, S, 14)
      } else if (i === 2) {
        // Cobalt circle with forward launch chevron
        c.beginPath()
        c.arc(cx, sy, 58, 0, Math.PI * 2)
        c.fillStyle = BG_B
        c.fill()
        c.strokeStyle = B
        c.lineWidth = 3
        c.stroke()
        c.beginPath()
        c.moveTo(cx - 16, sy - 24)
        c.lineTo(cx + 24, sy)
        c.lineTo(cx - 16, sy + 24)
        c.closePath()
        c.fillStyle = WH
        c.fill()
      } else {
        // Emerald/Red octagonal STOP sign
        const rad = 58
        c.beginPath()
        for (let k = 0; k < 8; k += 1) {
          const ang = (k * Math.PI) / 4 + Math.PI / 8
          const px = cx + Math.cos(ang) * rad
          const py = sy + Math.sin(ang) * rad
          if (k === 0) c.moveTo(px, py)
          else c.lineTo(px, py)
        }
        c.closePath()
        c.fillStyle = BG_G
        c.fill()
        c.strokeStyle = G
        c.lineWidth = 3
        c.stroke()
        tx(c, 'STOP', cx, sy + 9, WH, 22, 1, 700, 'center')
      }

      // Label plate under sign
      rrect(c, cx - 124, 376, 248, 108, 14, isPad ? BG_S : DK, a > 0.3 ? sg.col : BD, isPad ? 2 : 1.4)
      tx(c, sg.tok, cx, 408, sg.fg, 16, 1, 700, 'center')
      tx(c, sg.quote, cx, 438, WH, 17.5, 0, 500, 'center')
      tx(c, sg.desc, cx, 466, DIM, 13, 0, 400, 'center')
    })
  })

  pill(c, 640, 622, 'RESERVADAS EN EL VOCABULARIO ANTES DE EMPAQUETAR LOTES EN PYTORCH', SL, BG_S, S, 12)
}

// ============================================================================
// C16 — Trío PyTorch: Dataset (almacén) → DataLoader (baraja frases) → collate_fn (tensores)
// Dips: 0.09 (ladrillos), 0.22 (carretilla), 0.34 (Dataset), 0.48 (DataLoader), 0.61 (baraja), 0.76 (collate_fn)
// ============================================================================
function drawC16(e: Curso1Env) {
  const { c, cp } = e
  beatHead(c, 'Carretilla en PyTorch:', 'Dataset → DataLoader → collate_fn')

  const p1 = eo(pr(cp, 0.22, 0.36))
  const p2 = eo(pr(cp, 0.42, 0.56))
  const shuf = eio(pr(cp, 0.52, 0.72))
  const p3 = eo(pr(cp, 0.72, 0.88))

  // Station 1: Dataset (Almacén)
  fade(c, Math.max(0.25, p1), () => {
    rrect(c, 74, 166, 344, 422, 18, CARD, p2 < 0.4 ? BL : BD, p2 < 0.4 ? 2.2 : 1.5)
    pill(c, 246, 190, '1 · EL ALMACÉN', BL, BG_B, B, 11)
    tx(c, 'Dataset', 246, 246, WH, 26, 1, 700, 'center')
    tx(c, '__len__()  ·  __getitem__(i)', 246, 274, BL, 12, 1, 700, 'center')

    const rows = ['[0] «me gusta aprender»', '[1] «buen día»', '[2] «el gato duerme»']
    rows.forEach((rw, i) => {
      rrect(c, 100, 306 + i * 78, 292, 60, 10, DK, B, 1.3)
      tx(c, rw, 118, 342 + i * 78, PP, 15.5, 0, 400)
    })
    tx(c, 'Sabe cuántos ejemplos hay', 246, 560, DIM, 13.5, 0, 400, 'center')
  })

  arrow(c, 424, 376, 462, 376, p2, S, 2.8)

  // Station 2: DataLoader (Repartidor — swaps ENTIRE clamped crates!)
  fade(c, Math.max(0.2, p2), () => {
    rrect(c, 468, 166, 344, 422, 18, p3 < 0.4 ? BG_S : CARD, p3 < 0.4 ? S : BD, p3 < 0.4 ? 2.2 : 1.5)
    pill(c, 640, 190, '2 · EL REPARTIDOR', SL, BG_S, S, 11)
    tx(c, 'DataLoader', 640, 246, WH, 26, 1, 700, 'center')
    tx(c, 'batch_size  ·  shuffle=True', 640, 274, SL, 12, 1, 700, 'center')

    const crates: ReadonlyArray<[number, string, string]> = [
      [306 + shuf * 156, '«me gusta aprender»', S],
      [384, '«buen día»', BL],
      [462 - shuf * 156, '«el gato duerme»', GL],
    ]
    crates.forEach(([ry, txt, col]) => {
      rrect(c, 494, ry, 292, 60, 10, DK, col, 1.8)
      // End clamps showing words inside are WELDED together!
      rrect(c, 494, ry + 12, 6, 36, 3, col)
      rrect(c, 780, ry + 12, 6, 36, 3, col)
      tx(c, txt, 640, ry + 36, WH, 16, 0, 500, 'center')
    })
    pill(c, 640, 544, '✓ BARAJA FRASES · ✗ NUNCA PALABRAS', GL, BG_G, G, 10.5)
  })

  arrow(c, 818, 376, 856, 376, p3, GL, 2.8)

  // Station 3: collate_fn (Empaquetador -> torch.long tensors!)
  fade(c, Math.max(0.2, p3), () => {
    rrect(c, 862, 166, 344, 422, 18, BG_G, GL, 2.2)
    pill(c, 1034, 190, '3 · EL EMPAQUETADOR', GL, DK, G, 11)
    tx(c, 'collate_fn', 1034, 246, WH, 26, 1, 700, 'center')
    tx(c, 'tokenizar → tensores → pad', 1034, 274, GL, 12, 1, 700, 'center')

    // Rigid PyTorch tensor blocks
    drawBlock3D(c, 892, 314, 276, 56, 8, DK, 'rgba(16,185,129,0.2)', 'rgba(16,185,129,0.1)', GL, 1.6)
    tx(c, 'tensor([12, 7, 31])', 1030, 348, WH, 15, 1, 700, 'center')

    drawBlock3D(c, 892, 392, 196, 56, 8, DK, 'rgba(255,90,31,0.2)', 'rgba(255,90,31,0.1)', S, 1.6)
    tx(c, 'tensor([18, 9])', 990, 426, WH, 15, 1, 700, 'center')
    rrect(c, 1098, 392, 70, 56, 8, 'none', S, 1.6, 1)
    tx(c, 'pad?', 1133, 426, SL, 13, 1, 700, 'center')

    // Rejected raw list / str stamp
    rrect(c, 892, 476, 284, 46, 10, BG_R, R, 1.4, 1)
    tx(c, '✗ NUNCA listas ni strings sueltos', 1034, 504, RL, 12, 1, 700, 'center')

    pill(c, 1034, 544, '✓ TENSORES torch.long', GL, DK, G, 11.5)
  })

  pill(c, 640, 622, 'TRABAJAR POR LOTES (BATCHES) = CARRETILLA EN VEZ DE LADRILLO A LADRILLO', WH, DK, BD, 11.8)
}

// ============================================================================
// C17 — pad_sequence por lote → Tensor rectangular [B, S] en 2.5D isométrico
// Dips: 0.13 (pad_sequence), 0.30 (más larga del lote), 0.43 (memoria), 0.54 (12,7,31), 0.71 (18,9+1), 0.86 ([B,S])
// ============================================================================
function drawC17(e: Curso1Env) {
  const { c, cp } = e
  beatHead(c, 'pad_sequence por lote:', 'tensor rectangular [B, S]')

  const pRows = eo(pr(cp, 0.18, 0.52))
  const pDrop = eio(pr(cp, 0.62, 0.80))
  const pFrame = eo(pr(cp, 0.78, 0.94))

  // Top engineering rule badge (only longest in THIS batch)
  rrect(c, 224, 152, 832, 54, 14, CARD, GL, 1.5)
  tx(c, '✓ Iguala hasta la frase más larga DE ESTE LOTE (S = 3)   ·   ✗ No todo el dataset', 640, 184, GL, 13, 1, 700, 'center')

  const x0 = 310
  const y0 = 278
  const cw = 216
  const ch = 104
  const gx = 24
  const gy = 30

  // Outer emerald architectural frame + B / S callouts
  fade(c, pFrame, () => {
    const fw = cw * 3 + gx * 2 + 56
    const fh = ch * 2 + gy + 56
    rrect(c, x0 - 28, y0 - 28, fw, fh, 20, 'rgba(16,185,129,0.06)', GL, 2.4)

    // Left vertical dimension B = 2
    line(c, x0 - 58, y0, x0 - 58, y0 + ch * 2 + gy, BL, 2.4)
    line(c, x0 - 66, y0, x0 - 50, y0, BL, 2)
    line(c, x0 - 66, y0 + ch * 2 + gy, x0 - 50, y0 + ch * 2 + gy, BL, 2)
    tx(c, 'B = 2', x0 - 122, y0 + ch + 14, BL, 24, 1, 700, 'center')
    tx(c, 'frases', x0 - 122, y0 + ch + 38, DIM, 13, 0, 400, 'center')

    // Top horizontal dimension S = 3
    line(c, x0, y0 - 44, x0 + cw * 3 + gx * 2, y0 - 44, GL, 2.4)
    line(c, x0, y0 - 52, x0, y0 - 36, GL, 2)
    line(c, x0 + cw * 3 + gx * 2, y0 - 52, x0 + cw * 3 + gx * 2, y0 - 36, GL, 2)
    tx(c, 'S = 3 tokens (máximo de este lote)', x0 + (cw * 3 + gx * 2) / 2, y0 - 54, GL, 14, 1, 700, 'center')
  })

  // Row 0: «me gusta aprender» [12, 7, 31]
  const row0 = [
    { w: '«me»', id: '12' },
    { w: '«gusta»', id: '7' },
    { w: '«aprender»', id: '31' },
  ]
  fade(c, pRows, () => {
    row0.forEach((cell, j) => {
      const cx = x0 + j * (cw + gx)
      drawBlock3D(c, cx, y0, cw, ch, 12, BG_B, 'rgba(96,165,250,0.22)', 'rgba(96,165,250,0.1)', BL, 1.8)
      tx(c, cell.w, cx + cw / 2, y0 + 36, BL, 15, 0, 500, 'center')
      tx(c, cell.id, cx + cw / 2, y0 + 78, WH, 32, 1, 700, 'center')
    })

    // Row 1: «buen día» [18, 9]
    const row1 = [
      { w: '«buen»', id: '18' },
      { w: '«día»', id: '9' },
    ]
    row1.forEach((cell, j) => {
      const cx = x0 + j * (cw + gx)
      const cy = y0 + ch + gy
      drawBlock3D(c, cx, cy, cw, ch, 12, BG_B, 'rgba(96,165,250,0.22)', 'rgba(96,165,250,0.1)', BL, 1.8)
      tx(c, cell.w, cx + cw / 2, cy + 36, BL, 15, 0, 500, 'center')
      tx(c, cell.id, cx + cw / 2, cy + 78, WH, 32, 1, 700, 'center')
    })

    // Dashed empty socket at (1, 2)
    const px = x0 + 2 * (cw + gx)
    const py = y0 + ch + gy
    rrect(c, px, py, cw, ch, 10, 'none', FAIN, 1.8, 1)
    if (pDrop < 0.3) tx(c, 'hueco vacío', px + cw / 2, py + 58, FAIN, 13, 1, 700, 'center')

    // Dropping orange extruded <pad> = 1 block!
    const dropY = lerp(py - 90, py, pDrop)
    fade(c, cl(pDrop * 2.5), () => {
      drawBlock3D(c, px, dropY, cw, ch, 12, BG_S, 'rgba(255,90,31,0.32)', 'rgba(255,90,31,0.16)', S, 2.4)
      tx(c, '<pad>', px + cw / 2, dropY + 36, SL, 14, 1, 700, 'center')
      tx(c, '1', px + cw / 2, dropY + 78, WH, 32, 1, 700, 'center')
    })
  })

  fade(c, pFrame, () => {
    pill(c, 640, 562, 'pad_sequence(seqs, batch_first=True, padding_value=PAD_IDX)  →  [B, S]', WH, DK, GL, 12)
  })
  pill(c, 640, 622, 'TENSOR RECTANGULAR [2, 3] LISTO PARA PROCESARSE EN PARALELO', GL, BG_G, G, 12)
}

// ============================================================================
// C18 — Trampa silenciosa <pad> != 0 en torchtext (Fase A) → PAD_IDX + pad_mask (Fase B)
// Dips: 0.19 (trampa), 0.30 (nunca 0), 0.45 (0=unk, 1=pad), 0.64 (0 a mano), 0.76 (PAD_IDX), 0.85 (pad_mask)
// ============================================================================
function drawC18(e: Curso1Env) {
  const { c, cp } = e
  const pAOut = 1 - eo(pr(cp, 0.61, 0.67))
  const pB = eo(pr(cp, 0.65, 0.74))

  if (pAOut > 0.01) {
    fade(c, pAOut, () => {
      beatHead(c, 'Trampa silenciosa:', 'nunca asumas que <pad> vale 0')

      const pBug = eo(pr(cp, 0.36, 0.58))

      // Left torchtext vocabulary table
      rrect(c, 82, 168, 566, 412, 18, CARD, BD, 1.6)
      tx(c, 'VOCABULARIO EN TORCHTEXT', 114, 206, BL, 12)
      const entries = [
        { id: '0', tok: '<unk>', desc: 'palabra desconocida real', danger: true, safe: false },
        { id: '1', tok: '<pad>', desc: 'relleno vacío del lote', danger: false, safe: true },
        { id: '2', tok: '"el"', desc: 'token normal', danger: false, safe: false },
        { id: '3', tok: '"perro"', desc: 'token normal', danger: false, safe: false },
      ]
      entries.forEach((en, i) => {
        const ry = 232 + i * 82
        const isHit = en.danger && pBug > 0.25
        const isPad = en.safe
        rrect(c, 110, ry, 510, 66, 12, isHit ? BG_R : isPad ? BG_S : DK, isHit ? R : isPad ? S : BD, isHit || isPad ? 2.2 : 1.2)
        tx(c, en.id, 146, ry + 41, isHit ? RL : isPad ? SL : BL, 24, 1, 700, 'center')
        tx(c, en.tok, 204, ry + 41, WH, 21, 1, 700)
        tx(c, en.desc, 344, ry + 40, DIM, 15, 0, 400)
      })

      // Right danger callout pointing red arrow at ID 0 (<unk>)!
      fade(c, pBug, () => {
        arrow(c, 728, 265, 626, 265, pBug, R, 3.2)
        rrect(c, 738, 196, 464, 234, 18, BG_R, R, 2.2)
        tx(c, '✗ SI ESCRIBES 0 A MANO', 770, 236, RL, 12.5)
        rrect(c, 770, 256, 400, 50, 10, DK, RL, 1.4)
        tx(c, 'padding_value = 0', 970, 287, WH, 20, 1, 700, 'center')
        tx(c, 'Marcas palabras <unk> reales', 970, 342, WH, 18, 0, 500, 'center')
        tx(c, 'como si fueran relleno vacío.', 970, 368, RL, 17, 0, 400, 'center')
        pill(c, 970, 388, 'FALLO SILENCIOSO SIN EXCEPCIÓN', RL, DK, R, 11)

        rrect(c, 738, 456, 464, 118, 16, BG_G, GL, 1.8)
        tx(c, '✓ REGLA SEGURA', 970, 492, GL, 12, 1, 700, 'center')
        tx(c, 'PAD_IDX = vocab["<pad>"]  # → 1', 970, 536, WH, 16.5, 1, 700, 'center')
      })

      pill(c, 640, 622, 'EN TORCHTEXT, 0 ES <unk> Y 1 ES <pad> · CONSULTA SIEMPRE EL VOCABULARIO', RL, BG_R, R, 11.8)
    })
  }

  if (pB > 0.01) {
    fade(c, pB, () => {
      beatHead(c, 'Receta segura:', 'PAD_IDX y máscara booleana pad_mask')

      const pScan = eo(pr(cp, 0.72, 0.90))
      const x0 = 240
      const cw = 250
      const gx = 25

      // Top lookup badge
      rrect(c, 212, 150, 856, 52, 14, BG_G, GL, 1.8)
      tx(c, 'PAD_IDX = vocab["<pad>"]  →  1       |       pad_mask = (padded == PAD_IDX)', 640, 181, WH, 14, 1, 700, 'center')

      // Top tensor plate: padded [2, 3]
      rrect(c, x0 - 28, 224, cw * 3 + gx * 2 + 56, 158, 18, CARD, BL, 1.8)
      tx(c, 'padded  ·  Tensor [2, 3]', x0, 254, BL, 12.5)
      const pRows = [
        ['12 («me»)', '7 («gusta»)', '31 («aprender»)'],
        ['18 («buen»)', '9 («día»)', '1 (<pad>)'],
      ]
      pRows.forEach((row, r) => row.forEach((v, j) => {
        const isP = r === 1 && j === 2
        const cx = x0 + j * (cw + gx)
        const cy = 270 + r * 52
        rrect(c, cx, cy, cw, 42, 9, isP ? BG_S : DK, isP ? S : BD, isP ? 2 : 1.2)
        tx(c, v, cx + cw / 2, cy + 26, isP ? SL : WH, 15, 1, 700, 'center')
      }))

      // Scanning vertical projection arrows
      fade(c, pScan, () => {
        arrow(c, x0 + cw / 2, 384, x0 + cw / 2, 428, pScan, GL, 2.2, 1)
        arrow(c, x0 + 2 * (cw + gx) + cw / 2, 384, x0 + 2 * (cw + gx) + cw / 2, 428, pScan, S, 3)

        // Bottom aligned boolean plate: pad_mask [2, 3]
        rrect(c, x0 - 28, 434, cw * 3 + gx * 2 + 56, 158, 18, CARD, GL, 2)
        tx(c, 'pad_mask = (padded == PAD_IDX)', x0, 464, GL, 12.5)
        const mRows = [
          ['False · LEER ✓', 'False · LEER ✓', 'False · LEER ✓'],
          ['False · LEER ✓', 'False · LEER ✓', 'True · IGNORAR'],
        ]
        mRows.forEach((row, r) => row.forEach((v, j) => {
          const isT = r === 1 && j === 2
          const cx = x0 + j * (cw + gx)
          const cy = 480 + r * 52
          rrect(c, cx, cy, cw, 42, 9, isT ? BG_S : BG_G, isT ? S : GL, isT ? 2.2 : 1.3)
          tx(c, v, cx + cw / 2, cy + 26, isT ? SL : GL, 14.5, 1, 700, 'center')
        }))
      })

      pill(c, 640, 622, 'ENTREGAR (padded, pad_mask) PERMITE IGNORAR RELLENO EN CURSOS SIGUIENTES', GL, BG_G, G, 11.8)
    })
  }
}

// ============================================================================
// C19 — Nota real de trinchera: spacy.blank("fr") + reiniciar kernel Jupyter
// Dips: 0.16 (entorno), 0.37 (spaCy francés), 0.62 (spacy.blank), 0.75 (Jupyter), 0.82 (reinicia)
// ============================================================================
function drawC19(e: Curso1Env) {
  const { c, cp, t } = e
  beatHead(c, 'Realidad de los labs:', 'cuando falla el entorno antes que el modelo')

  const pSpacyFix = eio(pr(cp, 0.44, 0.64))
  const pJup = eo(pr(cp, 0.66, 0.82))
  const pRestart = eio(pr(cp, 0.76, 0.92))

  // LEFT BAY: spaCy fr_core_news_sm -> spacy.blank("fr")
  rrect(c, 74, 166, 542, 422, 18, CARD, pSpacyFix > 0.5 ? GL : RL, 1.8)
  tx(c, 'ATAJO 01 · SPACY SIN DESCARGA PESADA', 104, 200, pSpacyFix > 0.5 ? GL : RL, 12)

  // Failed heavy package box
  rrect(c, 104, 224, 482, 92, 12, pSpacyFix > 0.5 ? DK : BG_R, pSpacyFix > 0.5 ? BD : R, 1.6, pSpacyFix > 0.5 ? 1 : 0)
  tx(c, 'spacy.load("fr_core_news_sm")', 128, 258, pSpacyFix > 0.5 ? FAIN : WH, 16, 1, 700)
  tx(c, pSpacyFix > 0.5 ? 'omitido (paquete pesado no descargado)' : '✗ OSError: paquete de idioma no encontrado', 128, 290, pSpacyFix > 0.5 ? FAIN : RL, 13.5, 0, 500)

  // Tactile hardware toggle switch flipping left -> right
  const swX = 345
  const swY = 358
  rrect(c, swX - 54, swY - 18, 108, 36, 18, DK, pSpacyFix > 0.5 ? GL : S, 1.8)
  const knobX = lerp(swX - 32, swX + 32, pSpacyFix)
  dot(c, knobX, swY, 13, pSpacyFix > 0.5 ? GL : S, 10)
  tx(c, 'BYPASS LIGERO', swX, swY + 34, pSpacyFix > 0.5 ? GL : SL, 10.5, 1, 700, 'center')

  // Clean bypass box
  fade(c, Math.max(0.25, pSpacyFix), () => {
    rrect(c, 104, 416, 482, 140, 14, BG_G, GL, 2.2)
    tx(c, '✓ SOLUCIÓN DE TRINCHERA', 128, 450, GL, 11.5)
    rrect(c, 128, 466, 434, 46, 10, DK, GL, 1.4)
    tx(c, 'nlp = spacy.blank("fr")', 345, 495, WH, 19, 1, 700, 'center')
    tx(c, 'Separa palabras con reglas básicas al instante.', 345, 538, PP, 14.5, 0, 400, 'center')
  })

  // RIGHT BAY: Jupyter pip install -> RESTART KERNEL physical button
  fade(c, Math.max(0.22, pJup), () => {
    rrect(c, 664, 166, 542, 422, 18, CARD, pRestart > 0.5 ? GL : Y, 1.8)
    tx(c, 'ATAJO 02 · LIBRERÍAS NUEVAS EN JUPYTER', 694, 200, pRestart > 0.5 ? GL : YL, 12)

    // Notebook cell box
    rrect(c, 694, 224, 482, 92, 12, DK, pRestart > 0.5 ? GL : Y, 1.6)
    tx(c, '[1]: !pip install -U torchtext spacy', 718, 258, BL, 15, 1, 700)
    tx(c, pRestart > 0.5 ? '✓ Kernel reiniciado · nuevas versiones activas' : '⚠ Choque en memoria hasta reiniciar sesión', 718, 290, pRestart > 0.5 ? GL : YL, 13.5, 0, 500)

    // Large physical circular RESTART KERNEL push-button with emerald pulse waves
    const bx = 935
    const by = 434
    if (pRestart > 0.4) {
      const waveR = 72 + ((t * 48) % 52)
      const waveA = cl(1 - (waveR - 72) / 52) * 0.6
      c.save()
      c.strokeStyle = `rgba(16,185,129,${waveA.toFixed(2)})`
      c.lineWidth = 2.5
      c.beginPath()
      c.arc(bx, by, waveR, 0, Math.PI * 2)
      c.stroke()
      c.restore()
    }
    // Button bezel
    c.save()
    c.fillStyle = pRestart > 0.4 ? BG_G : BG_S
    c.strokeStyle = pRestart > 0.4 ? GL : S
    c.lineWidth = 3
    c.beginPath()
    c.arc(bx, by, 68, 0, Math.PI * 2)
    c.fill()
    c.stroke()
    // Circular restart arrow icon with crisp arrowhead inside button
    const arcEnd = Math.PI * 0.8 + pRestart * Math.PI * 2
    c.strokeStyle = WH
    c.lineWidth = 4
    c.lineCap = 'round'
    c.beginPath()
    c.arc(bx, by, 28, -Math.PI * 0.75 + pRestart * Math.PI * 2, arcEnd)
    c.stroke()
    const ax = bx + Math.cos(arcEnd) * 28
    const ay = by + Math.sin(arcEnd) * 28
    const tang = arcEnd + Math.PI / 2
    c.fillStyle = WH
    c.beginPath()
    c.moveTo(ax + Math.cos(tang) * 7, ay + Math.sin(tang) * 7)
    c.lineTo(ax - Math.cos(tang - 0.75) * 9, ay - Math.sin(tang - 0.75) * 9)
    c.lineTo(ax - Math.cos(tang + 0.75) * 9, ay - Math.sin(tang + 0.75) * 9)
    c.closePath()
    c.fill()
    c.restore()
    tx(c, 'RESTART KERNEL', bx, by + 98, pRestart > 0.4 ? GL : SL, 13, 1, 700, 'center')
    tx(c, 'Antes de asumir que tu código sigue roto', bx, by + 124, DIM, 14, 0, 400, 'center')
  })

  pill(c, 640, 622, 'DIAGNOSTICA EL ENTORNO PRIMERO · DOS ATAJOS REALES DE LABORATORIO', WH, DK, BD, 12)
}

// ============================================================================
// C20 — Grand Finale: Línea de montaje completa → Puerta al Curso 02 (Embeddings)
// Dips: 0.15 (cerramos), 0.38 ([B,S] + pad_mask), 0.56 (dorsales sin significado), 0.74 (Curso 02)
// ============================================================================
function drawC20(e: Curso1Env) {
  const { c, cp, t, amp } = e
  beatHead(c, 'Línea de montaje lista:', 'puerta abierta al Curso 02')

  const pGlide = eio(pr(cp, 0.14, 0.62))
  const pGate = eo(pr(cp, 0.58, 0.88))

  // Top milestone trail summarizing Curso 01 with exact measured pill connectors
  const miles = ['01 Mapa', '02 FLAN-T5', '03 Subwords', '04 Dorsales', '05 [B, S] + pad_mask']
  const mXs = [158, 376, 606, 840, 1086]
  c.font = `700 11px ${M}`
  const mHalves = miles.map(m => c.measureText(m).width / 2 + 14)
  miles.forEach((m, i) => {
    const mx = mXs[i]
    pill(c, mx, 152, m, i === 4 ? GL : BL, i === 4 ? BG_G : CARD, i === 4 ? G : BD, 11)
    if (i < 4) {
      arrow(c, mx + mHalves[i] + 8, 166, mXs[i + 1] - mHalves[i + 1] - 8, 166, 1, BD, 1.8)
    }
  })

  // Perspective assembly floor
  drawFloorPlane(c, 640, 444, 1120, 268)

  // Left/Center: Gliding finished deliverable tray (padded [B, S] + pad_mask)
  const trayX = lerp(96, 224, pGlide)
  drawBlock3D(c, trayX, 268, 344, 240, 16, DK, 'rgba(16,185,129,0.16)', 'rgba(16,185,129,0.08)', GL, 2.2)
  tx(c, 'ENTREGABLE CURSO 01', trayX + 172, 302, GL, 11.5, 1, 700, 'center')
  rrect(c, trayX + 24, 322, 296, 74, 10, BG_B, BL, 1.5)
  tx(c, 'padded · [2, 3]', trayX + 172, 348, BL, 11, 1, 700, 'center')
  tx(c, '[[12, 7, 31], [18, 9, 1]]', trayX + 172, 378, WH, 15.5, 1, 700, 'center')

  rrect(c, trayX + 24, 410, 296, 72, 10, BG_G, GL, 1.5)
  tx(c, 'pad_mask · booleana', trayX + 172, 436, GL, 11, 1, 700, 'center')
  tx(c, '[[F, F, F], [F, F, True]]', trayX + 172, 466, WH, 15.5, 1, 700, 'center')

  // Luminous bridge rail into Curso 02 gateway
  arrow(c, trayX + 366, 388, 700, 388, pGlide, S, 3.4)
  dot(c, lerp(trayX + 366, 700, (t * 0.6) % 1), 388, 5 + amp * 2, WH, 12)

  // Right: Glowing Gateway to Curso 02 · Embeddings (lockers swinging open!)
  fade(c, Math.max(0.3, pGate), () => {
    const gx = 714
    const gy = 224
    const gw = 486
    const gh = 328
    rrect(c, gx, gy, gw, gh, 20, BG_S, S, 2.4)
    tx(c, 'SIGUIENTE PARADA · CURSO 02', gx + gw / 2, gy + 36, SL, 12, 1, 700, 'center')
    tx(c, 'Abrir las taquillas → Embeddings', gx + gw / 2, gy + 74, WH, 24, 0, 500, 'center')

    // 3 opening lockers (#12, #7, #31) releasing vector glow
    const lks = [
      { id: '#12', w: '«me»', v: '[0.14, …]' },
      { id: '#7', w: '«gusta»', v: '[−0.62, …]' },
      { id: '#31', w: '«aprender»', v: '[0.88, …]' },
    ]
    lks.forEach((lk, i) => {
      const lx = gx + 28 + i * 148
      const ly = gy + 104
      rrect(c, lx, ly, 134, 166, 12, BG_G, GL, 1.8)
      tx(c, lk.id, lx + 78, ly + 36, SL, 14, 1, 700, 'center')
      tx(c, lk.w, lx + 78, ly + 68, WH, 15.5, 0, 500, 'center')
      tx(c, lk.v, lx + 78, ly + 114, GL, 13, 1, 700, 'center')
      dot(c, lx + 78, ly + 144, 4.5 + amp * 2, GL, 12)
      // Half-open steel door strip on left edge
      const dw = Math.max(14, 134 * (1 - pGate * 0.89))
      rrect(c, lx, ly, dw, 166, 8, '#181C26', S, 1.8)
    })

    tx(c, 'Dorsales sin significado  →  coordenadas de significado', gx + gw / 2, gy + 304, PP, 14.5, 0, 400, 'center')
  })

  pill(c, 640, 622, 'FIN DEL CURSO 01 · CONTINÚA EN /genai/curso-2/ (EMBEDDINGS, RNN Y MÉTRICAS)', SL, BG_S, S, 11.8)
}

const beats: ReadonlyArray<(e: Curso1Env) => void> = [
  drawC01,
  drawC02,
  drawC03,
  drawC04,
  drawC05,
  drawC06,
  drawC07,
  drawC08,
  drawC09,
  drawC10,
  drawC11,
  drawC12,
  drawC13,
  drawC14,
  drawC15,
  drawC16,
  drawC17,
  drawC18,
  drawC19,
  drawC20,
]

export function renderCurso1(e: Curso1Env) {
  const fn = beats[e.ci] ?? drawC01
  e.c.save()
  fn(e)
  e.c.restore()
}
