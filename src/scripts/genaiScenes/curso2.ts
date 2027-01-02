// Bespoke high-craft Canvas 2.5D procedural renderer for /genai/curso-2/
// 6 scenes · 20 single-focus cues synchronized to measured ElevenLabs RMS pauses.

export type Curso2Env = {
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
      const u = ((((sparkPhase + s * 0.5) % 1) + 1) % 1) * k
      const m = 1 - u
      const sx = m * m * x0 + 2 * m * u * cx + u * u * x1
      const sy = m * m * y0 + 2 * m * u * cy + u * u * y1
      dot(c, sx, sy, Math.max(3, lw * 0.65), WH, 12)
    }
  }
  c.restore()
}

function drawLock(c: CanvasRenderingContext2D, cx: number, cy: number, col: string) {
  c.save()
  c.strokeStyle = col
  c.lineWidth = 2.2
  c.beginPath()
  c.arc(cx, cy - 6, 6.5, Math.PI, 0)
  c.stroke()
  rrect(c, cx - 9, cy - 6, 18, 14, 3.5, col)
  dot(c, cx, cy + 1, 2, '#0B0D11')
  c.restore()
}

function drawGear(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, teeth: number, angle: number, col: string, fill: string) {
  c.save()
  c.translate(cx, cy)
  c.rotate(angle)
  c.beginPath()
  for (let i = 0; i < teeth * 2; i += 1) {
    const rad = i % 2 === 0 ? r + 5.5 : r - 2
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
  c.lineWidth = 1.7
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

function drawBraunGauge(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, pct: number, col: string) {
  c.save()
  c.lineWidth = 12
  c.lineCap = 'round'
  c.strokeStyle = 'rgba(243,242,238,0.12)'
  c.beginPath()
  c.arc(cx, cy, r, Math.PI, Math.PI * 2)
  c.stroke()
  const endAng = Math.PI + Math.PI * cl(pct)
  c.strokeStyle = col
  c.beginPath()
  c.arc(cx, cy, r, Math.PI, endAng)
  c.stroke()
  const nx = cx + Math.cos(endAng) * (r - 15)
  const ny = cy + Math.sin(endAng) * (r - 15)
  line(c, cx, cy, nx, ny, WH, 3)
  dot(c, cx, cy, 6.5, col, 10)
  c.restore()
}

function drawCoordFloor(c: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number) {
  c.save()
  const topW = w * 0.64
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
  grad.addColorStop(0, 'rgba(96,165,250,0.03)')
  grad.addColorStop(1, 'rgba(96,165,250,0.09)')
  c.fillStyle = grad
  c.fill()
  c.strokeStyle = 'rgba(243,242,238,0.13)'
  c.lineWidth = 1.2
  c.stroke()
  for (let i = 1; i < 6; i += 1) {
    const f = i / 6
    const gy = lerp(y0, y1, f * f * 0.35 + f * 0.65)
    const lx = lerp(x0, bx0, (gy - y0) / (y1 - y0))
    const rx = lerp(x1, bx1, (gy - y0) / (y1 - y0))
    line(c, lx, gy, rx, gy, 'rgba(243,242,238,0.065)', 1)
  }
  for (let i = 1; i < 8; i += 1) {
    const f = i / 8
    line(c, lerp(x0, x1, f), y0, lerp(bx0, bx1, f), y1, 'rgba(243,242,238,0.065)', 1)
  }
  c.restore()
}

function drawParkBench(c: CanvasRenderingContext2D, cx: number, cy: number, col: string) {
  c.save()
  rrect(c, cx - 26, cy - 18, 52, 7, 3, 'rgba(16,185,129,0.2)', col, 1.5)
  rrect(c, cx - 26, cy - 8, 52, 7, 3, 'rgba(16,185,129,0.2)', col, 1.5)
  rrect(c, cx - 30, cy + 3, 60, 7, 3, 'rgba(16,185,129,0.28)', col, 1.7)
  line(c, cx - 22, cy + 10, cx - 22, cy + 21, col, 2.2)
  line(c, cx + 22, cy + 10, cx + 22, cy + 21, col, 2.2)
  line(c, cx - 20, cy - 18, cx - 20, cy + 3, col, 1.8)
  line(c, cx + 20, cy - 18, cx + 20, cy + 3, col, 1.8)
  c.restore()
}

function drawBankBuilding(c: CanvasRenderingContext2D, cx: number, cy: number, col: string) {
  c.save()
  c.strokeStyle = col
  c.fillStyle = 'rgba(96,165,250,0.18)'
  c.lineWidth = 1.8
  c.beginPath()
  c.moveTo(cx - 28, cy - 9)
  c.lineTo(cx, cy - 25)
  c.lineTo(cx + 28, cy - 9)
  c.closePath()
  c.fill()
  c.stroke()
  for (let i = -1; i <= 1; i += 1) {
    rrect(c, cx + i * 15 - 3.5, cy - 7, 7, 21, 2, 'rgba(96,165,250,0.22)', col, 1.4)
  }
  rrect(c, cx - 30, cy + 14, 60, 6, 2, 'rgba(96,165,250,0.28)', col, 1.5)
  c.restore()
}

function drawExtrudedBlock(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, fill: string, stroke: string, lw = 1.8) {
  rrect(c, x + 5, y + 6, w, h, 10, 'rgba(0,0,0,0.42)')
  rrect(c, x, y, w, h, 10, fill, stroke, lw)
}

function drawValve(c: CanvasRenderingContext2D, cx: number, cy: number, r: number, angle: number, col: string) {
  c.save()
  c.translate(cx, cy)
  c.rotate(angle)
  c.strokeStyle = col
  c.lineWidth = 2.4
  c.beginPath()
  c.arc(0, 0, r, 0, Math.PI * 2)
  c.stroke()
  line(c, -r + 2, 0, r - 2, 0, col, 2.2)
  line(c, 0, -r + 2, 0, r - 2, col, 2.2)
  dot(c, 0, 0, 4, WH)
  c.restore()
}

// ============================================================================
// C01 — De dorsales y One-Hot ciego a coordenadas entrenables (nn.Embedding)
// ============================================================================
function drawC01(e: Curso2Env) {
  const { c, cp, amp } = e
  beatHead(c, 'De One-Hot ciego a', 'coordenadas entrenables')

  const pOneHot = eo(pr(cp, 0.06, 0.32))
  const pTri = eo(pr(cp, 0.24, 0.44))
  const pEmb = eo(pr(cp, 0.46, 0.64))
  const pGlide = eio(pr(cp, 0.52, 0.78))
  const pParams = eo(pr(cp, 0.74, 0.90))

  // LEFT BAY: ONE-HOT (50.000 casillas, triángulo equilátero ciego)
  fade(c, pOneHot, () => {
    rrect(c, 72, 156, 480, 440, 18, CARD, RL, 1.7)
    tx(c, 'ONE-HOT ENCODING · 50.000 CASILLAS', 98, 190, RL, 12)

    // Perforated tape strip showing 1 active bit + 49.999 zeros
    rrect(c, 98, 206, 428, 52, 10, DK, BD, 1.2)
    const cells = ['1', '0', '0', '0', '…', '0']
    cells.forEach((v, i) => {
      const cx = 112 + i * 68
      const active = i === 0
      rrect(c, cx, 215, 56, 34, 6, active ? BG_S : 'rgba(255,255,255,0.03)', active ? S : BD, active ? 1.8 : 1)
      tx(c, v, cx + 28, 237, active ? WH : FAIN, 14, 1, 700, 'center')
    })
    tx(c, 'gato → [1, 0, 0, …]  ·  49.999 ceros', 312, 282, DIM, 12, 1, 700, 'center')

    // Rigid equilateral wireframe triangle: dist = dist = dist
    fade(c, pTri, () => {
      const gx = 312
      const gy = 336
      const px = 196
      const py = 502
      const cx2 = 428
      const cy2 = 502
      line(c, gx, gy, px, py, RL, 2.2, 1)
      line(c, gx, gy, cx2, cy2, RL, 2.2, 1)
      line(c, px, py, cx2, cy2, RL, 2.2, 1)
      dot(c, gx, gy, 8, S, 12)
      tx(c, 'gato', gx, gy - 16, WH, 18, 0, 500, 'center')
      dot(c, px, py, 8, SL, 12)
      tx(c, 'perro', px, py + 26, WH, 18, 0, 500, 'center')
      dot(c, cx2, cy2, 8, BL, 12)
      tx(c, 'casa', cx2, cy2 + 26, WH, 18, 0, 500, 'center')
      tx(c, 'dist =', 226, 416, RL, 11.5, 1, 700, 'center')
      tx(c, 'dist =', 398, 416, RL, 11.5, 1, 700, 'center')
      tx(c, 'dist (equidistantes)', 312, 558, RL, 12, 1, 700, 'center')
    })
  })

  // Transition arrow
  fade(c, pEmb, () => arrow(c, 560, 376, 616, 376, pEmb, S, 3))

  // RIGHT BAY: NN.EMBEDDING 2.5D VECTOR FLOOR
  fade(c, pEmb, () => {
    rrect(c, 624, 156, 584, 440, 18, CARD, G, 1.8)
    tx(c, 'NN.EMBEDDING · ESPACIO VECTORIAL 2.5D (GPS)', 652, 190, GL, 12)

    drawCoordFloor(c, 916, 354, 520, 224)

    // Semantic cluster halos appearing as gato and perro converge
    fade(c, eo(pr(cp, 0.62, 0.80)), () => {
      c.save()
      c.beginPath()
      c.ellipse(796, 294, 134, 62, -0.06, 0, Math.PI * 2)
      c.fillStyle = BG_S
      c.fill()
      c.strokeStyle = S
      c.lineWidth = 1.8
      c.setLineDash([6, 4])
      c.stroke()
      c.restore()
      tx(c, 'CERCA · animales', 796, 434, SL, 11.5, 1, 700, 'center')
    })

    // 3 2.5D rising pins from shadow points on floor
    const gPos: [number, number] = [lerp(884, 728, pGlide), lerp(282, 276, pGlide)]
    const pPos: [number, number] = [lerp(778, 864, pGlide), lerp(394, 304, pGlide)]
    const cPos: [number, number] = [lerp(962, 1084, pGlide), lerp(398, 356, pGlide)]

    const drawPin = (x: number, y: number, col: string, label: string, vec: string, active: boolean) => {
      line(c, x, y + 48, x, y, col, 2.2, 1)
      dot(c, x, y + 48, 4, 'rgba(243,242,238,0.28)')
      dot(c, x, y, active ? 9.5 + amp * 2 : 8.5, col, active ? 16 : 10)
      tx(c, label, x, y - 15, WH, 19, 0, 500, 'center')
      tx(c, vec, x, y + 66, col, 10.5, 1, 700, 'center')
    }
    drawPin(gPos[0], gPos[1], S, 'gato', '[0.82, 0.41, …]', true)
    drawPin(pPos[0], pPos[1], SL, 'perro', '[0.78, 0.36, …]', true)
    drawPin(cPos[0], cPos[1], BL, 'casa', '[-0.64, 0.12, …]', false)

    // Bottom split inside right panel: Hiperparámetro vs Parámetros
    fade(c, pParams, () => {
      rrect(c, 652, 496, 256, 78, 12, BG_B, B, 1.5)
      tx(c, 'TAMAÑO (20 · 64 · 768)', 780, 524, BL, 11, 1, 700, 'center')
      tx(c, 'Hiperparámetro (lo eliges tú)', 780, 554, WH, 14, 0, 500, 'center')

      rrect(c, 926, 496, 256, 78, 12, BG_G, G, 1.5)
      tx(c, 'VALORES DECIMALES', 1054, 524, GL, 11, 1, 700, 'center')
      tx(c, 'Parámetros (los aprende la red)', 1054, 554, WH, 14, 0, 500, 'center')
    })
  })

  pill(c, 640, 622, 'NN.EMBEDDING · VECTORES DENSOS Y CORTOS QUE ACERCAN PALABRAS CON SIGNIFICADO AFÍN', GL, BG_G, G, 11.8)
}

// ============================================================================
// C02 — AG News (1–4 → 0–3) + nn.EmbeddingBag + offsets = [0, 2, 5] sin <pad>
// ============================================================================
function drawC02(e: Curso2Env) {
  const { c, cp, t } = e
  beatHead(c, 'AG News sin <pad>:', 'nn.EmbeddingBag + offsets')

  const pCats = eo(pr(cp, 0.06, 0.34))
  const pTape = eo(pr(cp, 0.34, 0.56))
  const pCut = eo(pr(cp, 0.58, 0.74))
  const pFunnel = eo(pr(cp, 0.74, 0.90))

  // Top strip: 4 AG News categories shifting 1..4 -> 0..3
  fade(c, pCats, () => {
    const cats = [
      { oldId: '1', newId: '0', name: 'Mundo', col: BL, bg: BG_B },
      { oldId: '2', newId: '1', name: 'Deportes', col: SL, bg: BG_S },
      { oldId: '3', newId: '2', name: 'Negocios', col: GL, bg: BG_G },
      { oldId: '4', newId: '3', name: 'Ciencia / Tech', col: Y, bg: BG_Y },
    ]
    cats.forEach((ct, i) => {
      const x = 76 + i * 288
      rrect(c, x, 154, 268, 56, 12, ct.bg, ct.col, 1.5)
      tx(c, `${ct.oldId} → ${ct.newId}`, x + 18, 188, ct.col, 13.5, 1, 700)
      tx(c, ct.name, x + 92, 188, WH, 18, 0, 500)
    })
  })

  // Middle continuous conveyor belt: 6 extruded word+ID blocks, ZERO <pad>
  const tokens = [
    { w: 'Gol', id: '4', col: S, bg: BG_S, news: 0 },
    { w: 'final', id: '9', col: S, bg: BG_S, news: 0 },
    { w: 'Bolsa', id: '7', col: B, bg: BG_B, news: 1 },
    { w: 'sube', id: '1', col: B, bg: BG_B, news: 1 },
    { w: 'hoy', id: '5', col: B, bg: BG_B, news: 1 },
    { w: 'Órbita', id: '8', col: G, bg: BG_G, news: 2 },
  ]
  const bx0 = 96
  const bw = 172
  const bgap = 12
  const by = 258

  fade(c, pTape, () => {
    tx(c, 'FILA CONTINUA DE TITULARES (0 TOKENS <pad>)', 96, 240, DIM, 11.5)
    tokens.forEach((tk, i) => {
      const x = bx0 + i * (bw + bgap)
      drawExtrudedBlock(c, x, by, bw, 72, tk.bg, tk.col, 1.9)
      tx(c, tk.w, x + bw / 2, by + 34, WH, 22, 0, 500, 'center')
      tx(c, `ID ${tk.id} · pos ${i}`, x + bw / 2, by + 58, tk.col, 11.5, 1, 700, 'center')
    })
  })

  // Laser offset guillotines at pos 0, 2, 5
  const cuts = [
    { idx: 0, label: 'offset 0', col: S },
    { idx: 2, label: 'offset 2', col: B },
    { idx: 5, label: 'offset 5', col: G },
  ]
  fade(c, pCut, () => {
    cuts.forEach((ct, ci) => {
      const a = eo(pr(cp, 0.58 + ci * 0.05, 0.68 + ci * 0.05))
      const lx = bx0 + ct.idx * (bw + bgap) - 6
      fade(c, a, () => {
        const yBot = lerp(248, 356, a)
        line(c, lx, 246, lx, yBot, ct.col, 3.2)
        dot(c, lx, yBot, 5, WH, 10)
        pill(c, lx + 46, 344, ct.label, WH, DK, ct.col, 10.5)
      })
    })
    pill(c, 742, 220, 'offsets = [ 0, 2, 5 ]', SL, BG_S, S, 12)
  })

  // Bottom 3 EmbeddingBag funnels compressing variable-length slices into 3 uniform vectors
  fade(c, pFunnel, () => {
    const newsGroups = [
      { title: 'Noticia 0 (2 tokens)', x0: bx0, x1: bx0 + 2 * bw + bgap, cx: 274, col: S, bg: BG_S, vec: '[0.61, -0.22, …] · 64d' },
      { title: 'Noticia 1 (3 tokens)', x0: bx0 + 2 * (bw + bgap), x1: bx0 + 5 * bw + 4 * bgap, cx: 734, col: B, bg: BG_B, vec: '[-0.14, 0.85, …] · 64d' },
      { title: 'Noticia 2 (1 token)', x0: bx0 + 5 * (bw + bgap), x1: bx0 + 6 * bw + 5 * bgap, cx: 1102, col: G, bg: BG_G, vec: '[0.39, 0.71, …] · 64d' },
    ]
    newsGroups.forEach(ng => {
      // Tapered 2.5D funnel polygon
      c.save()
      c.beginPath()
      c.moveTo(ng.x0 + 14, 396)
      c.lineTo(ng.x1 - 14, 396)
      c.lineTo(ng.cx + 42, 466)
      c.lineTo(ng.cx - 42, 466)
      c.closePath()
      c.fillStyle = ng.bg
      c.fill()
      c.strokeStyle = ng.col
      c.lineWidth = 1.6
      c.stroke()
      c.restore()

      tx(c, 'EmbeddingBag · MEDIA', ng.cx, 434, WH, 10.5, 1, 700, 'center')
      // Traveling compression dot
      const dy = lerp(400, 496, (t * 0.8) % 1)
      dot(c, ng.cx, dy, 4, WH, 8)
      arrow(c, ng.cx, 468, ng.cx, 504, pFunnel, ng.col, 2.4)

      const cardW = ng.cx > 1000 ? 228 : 276
      rrect(c, ng.cx - cardW / 2, 508, cardW, 76, 12, ng.bg, ng.col, 2)
      tx(c, ng.title, ng.cx, 534, ng.col, 11.5, 1, 700, 'center')
      tx(c, ng.vec, ng.cx, 566, WH, 13.5, 1, 700, 'center')
    })
  })

  pill(c, 640, 622, 'NN.EMBEDDINGBAG PROMEDIA CADA TRAMO EN 1 VECTOR SIN PAD · PIERDE EL ORDEN FINO', GL, BG_G, G, 11.6)
}

// ============================================================================
// C03 — Capa Lineal 64 × 4 → 4 logits crudos → argmax sin softmax
// ============================================================================
function drawC03(e: Curso2Env) {
  const { c, cp, t, amp } = e
  beatHead(c, 'Capa Lineal 64 × 4:', 'logits crudos y argmax')

  const pVec = eo(pr(cp, 0.04, 0.24))
  const pMat = eo(pr(cp, 0.16, 0.42))
  const pLogits = eo(pr(cp, 0.36, 0.62))
  const pArg = eo(pr(cp, 0.60, 0.78))
  const pHook = eo(pr(cp, 0.78, 0.94))

  // Left: 64-dim summary vector prism for «Gol final»
  fade(c, pVec, () => {
    rrect(c, 72, 174, 172, 344, 16, BG_B, B, 2)
    tx(c, 'VECTOR NOTICIA', 158, 206, BL, 11, 1, 700, 'center')
    tx(c, '«Gol final»', 158, 234, WH, 19, 0, 500, 'center')
    for (let i = 0; i < 8; i += 1) {
      const sy = 258 + i * 26
      const v = 0.25 + 0.65 * Math.abs(Math.sin(i * 1.4 + 0.5))
      rrect(c, 96, sy, 124, 16, 5, DK, BD, 1)
      rrect(c, 96, sy, 124 * v, 16, 5, i % 2 === 0 ? B : SL)
    }
    tx(c, 'dim = 64', 158, 496, BL, 13, 1, 700, 'center')
  })

  // Center: Isometric 64 × 4 linear weight matrix + projection beams
  fade(c, pMat, () => {
    arrow(c, 250, 346, 304, 346, pMat, BL, 2.8)
    rrect(c, 310, 212, 224, 268, 18, CARD, S, 2)
    tx(c, 'CAPA LINEAL', 422, 246, SL, 12, 1, 700, 'center')
    tx(c, '64 × 4', 422, 286, WH, 32, 1, 700, 'center')
    // Matrix weight grid visual
    for (let r = 0; r < 6; r += 1) {
      for (let col = 0; col < 4; col += 1) {
        const mx = 342 + col * 42
        const my = 314 + r * 22
        const glow = Math.sin(t * 2.5 + r + col * 1.3) > 0.2
        rrect(c, mx, my, 34, 14, 4, glow ? BG_S : DK, glow ? S : BD, 1)
      }
    }
    tx(c, 'pesos W + sesgo b', 422, 464, DIM, 11.5, 1, 700, 'center')
  })

  // Right: 4 raw signed logit bars around a clean zero-axis!
  const scores = [
    { label: '0 · Mundo', val: -0.4, col: BL, win: false },
    { label: '1 · Deportes', val: 2.8, col: S, win: true },
    { label: '2 · Negocios', val: 0.3, col: GL, win: false },
    { label: '3 · Ciencia/Tech', val: -1.1, col: Y, win: false },
  ]
  fade(c, pLogits, () => {
    rrect(c, 594, 166, 612, 358, 18, DK, BD, 1.6)
    tx(c, '4 LOGITS CRUDOS  (PUNTUACIONES ≠ PROBABILIDADES)', 622, 200, SL, 12)

    const zeroX = 910
    line(c, zeroX, 224, zeroX, 462, 'rgba(243,242,238,0.28)', 1.6, 1)
    tx(c, '0.0', zeroX, 480, FAIN, 11, 1, 700, 'center')

    scores.forEach((sc, i) => {
      const ry = 236 + i * 56
      // Connecting ribbon from matrix stopping cleanly at outer card border
      quadRibbon(c, 536, 346, 566, ry + 18, 592, ry + 18, pLogits, sc.win ? S : 'rgba(243,242,238,0.18)', sc.win ? 3 : 1.4, 0, sc.win ? t * 0.7 : undefined)

      tx(c, sc.label, 620, ry + 24, sc.win ? WH : PP, 15.5, 0, sc.win ? 500 : 400)
      const scale = 76
      const barW = Math.abs(sc.val) * scale * pLogits
      const bx = sc.val >= 0 ? zeroX : zeroX - barW
      rrect(c, bx, ry + 4, Math.max(8, barW), 30, 6, sc.win ? S : sc.val >= 0 ? BG_G : BG_R, sc.win ? WH : sc.col, sc.win ? 2 : 1.4)
      const txtX = sc.val >= 0 ? zeroX + barW + 10 : zeroX - barW - 10
      tx(c, sc.val > 0 ? `+${sc.val.toFixed(1)}` : sc.val.toFixed(1), txtX, ry + 24, sc.win ? WH : sc.col, 13.5, 1, 700, sc.val >= 0 ? 'left' : 'right')
    })

    // Argmax mechanical lock without softmax
    fade(c, pArg, () => {
      rrect(c, 622, 488, 294, 24, 12, BG_G, G, 1.3)
      tx(c, '✓ argmax → 1 · Deportes', 769, 504, GL, 11.5, 1, 700, 'center')
      rrect(c, 932, 488, 250, 24, 12, CARD, BD, 1.2, 1)
      tx(c, 'sin necesitar softmax()', 1057, 504, DIM, 11.5, 1, 700, 'center')
    })
  })

  // Bottom causal hook: random initial weights fail -> enter PyTorch engine
  fade(c, pHook, () => {
    rrect(c, 72, 540, 1134, 58, 14, BG_R, R, 1.6)
    dot(c, 102, 569, 6 + amp * 2, RL, 12)
    tx(c, 'AL ARRANCAR CON PESOS AL AZAR FALLA CASI TODO  →  NECESITAMOS EL MOTOR DE ENTRENAMIENTO (PYTORCH)', 124, 574, WH, 13.5, 1, 700)
  })

  pill(c, 640, 622, 'LOGITS CRUDOS PUEDEN SER NEGATIVOS O > 1 · ARGMAX ELIGE GANADORA DIRECTAMENTE', SL, BG_S, S, 11.8)
}

// ============================================================================
// C04 — El motor de PyTorch: zero_grad → Forward → Loss → Backward + Clip → Step → Scheduler
// ============================================================================
function drawC04(e: Curso2Env) {
  const { c, cp, t, amp } = e
  beatHead(c, 'El motor de PyTorch:', 'Forward → Loss → Backward → Step')

  const pZero = eo(pr(cp, 0.12, 0.28))
  const pFwd = eo(pr(cp, 0.26, 0.44))
  const pLoss = eo(pr(cp, 0.42, 0.56))
  const pBack = eo(pr(cp, 0.56, 0.72))
  const pStep = eo(pr(cp, 0.72, 0.86))
  const pSched = eo(pr(cp, 0.82, 0.94))

  // Left intake valve: optimizer.zero_grad()
  fade(c, pZero, () => {
    rrect(c, 72, 266, 210, 212, 16, BG_Y, Y, 1.8)
    tx(c, '0 · LIMPIAR', 177, 298, Y, 11.5, 1, 700, 'center')
    tx(c, 'zero_grad()', 177, 330, WH, 20, 1, 700, 'center')
    // Purging bar dropping cleanly to 0
    const resid = 1 - eo(pr(cp, 0.16, 0.34))
    rrect(c, 98, 354, 158, 20, 6, DK, BD, 1.2)
    if (resid > 0.04) rrect(c, 98, 354, 158 * resid, 20, 6, R)
    tx(c, resid < 0.15 ? 'grad = 0.0 ✓' : 'residuo previo', 177, 398, resid < 0.15 ? GL : RL, 12, 1, 700, 'center')
    tx(c, 'Evita que se acumulen', 177, 434, PP, 13.5, 0, 400, 'center')
    tx(c, 'gradientes entre lotes', 177, 456, DIM, 13.5, 0, 400, 'center')
    arrow(c, 284, 372, 326, 286, pFwd, Y, 2.4)
  })

  // 4-Station Closed Loop Engine (x=330..978, y=164..582)
  // 1. FORWARD (top-left)
  fade(c, Math.max(0.25, pFwd), () => {
    rrect(c, 330, 164, 292, 164, 16, pFwd > 0.3 ? BG_B : CARD, pFwd > 0.3 ? B : BD, 2)
    tx(c, '1 · FORWARD', 356, 196, BL, 12)
    tx(c, 'logits = model(x)', 356, 232, WH, 19, 1, 700)
    tx(c, 'Entrega logits CRUDOS', 356, 266, PP, 15, 0, 400)
    rrect(c, 356, 284, 238, 28, 8, BG_R, RL, 1.2)
    tx(c, '✗ NO aplicar softmax antes', 475, 303, RL, 11, 1, 700, 'center')
  })

  // Ribbon 1 -> 2
  fade(c, pLoss, () => quadRibbon(c, 624, 246, 656, 224, 686, 246, pLoss, S, 3.2, 0, t * 0.8))

  // 2. LOSS (top-right)
  fade(c, Math.max(0.25, pLoss), () => {
    rrect(c, 688, 164, 292, 164, 16, pLoss > 0.3 ? BG_S : CARD, pLoss > 0.3 ? S : BD, 2)
    tx(c, '2 · LOSS', 714, 196, SL, 12)
    tx(c, 'CrossEntropyLoss', 714, 232, WH, 19, 1, 700)
    tx(c, 'Ya aplica softmax por dentro', 714, 266, PP, 14.5, 0, 400)
    tx(c, 'y mide el error del lote', 714, 292, DIM, 14.5, 0, 400)
  })

  // Ribbon 2 -> 3
  fade(c, pBack, () => quadRibbon(c, 834, 330, 862, 372, 834, 412, pBack, Y, 3.2, 0, t * 0.85))

  // 3. BACKWARD + CLIP (bottom-right)
  fade(c, Math.max(0.25, pBack), () => {
    rrect(c, 688, 414, 292, 168, 16, pBack > 0.3 ? BG_Y : CARD, pBack > 0.3 ? Y : BD, 2)
    tx(c, '3 · BACKWARD + CLIP', 714, 446, Y, 12)
    tx(c, 'loss.backward()', 714, 478, WH, 18, 1, 700)
    // Metallic clipping bar visually capping a red spike!
    const clipY = 520
    rrect(c, 714, 496, 240, 64, 10, DK, BD, 1.1)
    line(c, 724, clipY, 944, clipY, R, 2, 1)
    tx(c, 'max_norm = 1.0', 938, clipY - 8, RL, 9.5, 1, 700, 'right')
    const bars = [0.4, 0.7, 0.95, 0.55, 0.82]
    bars.forEach((b, i) => {
      const bx = 736 + i * 40
      const bh = Math.min(30, b * 40)
      rrect(c, bx, 552 - bh, 22, bh, 4, b > 0.78 ? Y : B)
    })
  })

  // Ribbon 3 -> 4
  fade(c, pStep, () => quadRibbon(c, 686, 498, 656, 520, 624, 498, pStep, G, 3.2, 0, t * 0.85))

  // 4. OPTIMIZER.STEP (bottom-left)
  fade(c, Math.max(0.25, pStep), () => {
    rrect(c, 330, 414, 292, 168, 16, pStep > 0.3 ? BG_G : CARD, pStep > 0.3 ? G : BD, 2)
    tx(c, '4 · ACTUALIZAR PESOS', 356, 446, GL, 12)
    tx(c, 'optimizer.step()', 356, 478, WH, 18, 1, 700)
    // True downhill U-valley (y-down: u=0 is bottom valley y=546, u=±1 is rim y=506)
    c.save()
    c.strokeStyle = GL
    c.lineWidth = 2.4
    c.beginPath()
    for (let x = 0; x <= 216; x += 6) {
      const u = (x - 108) / 108
      const py = 546 - u * u * 38
      if (x === 0) c.moveTo(368 + x, py)
      else c.lineTo(368 + x, py)
    }
    c.stroke()
    c.restore()
    const stepU = lerp(-0.78, -0.14, pStep)
    dot(c, 476 + stepU * 108, 546 - stepU * stepU * 38, 6.5 + amp * 2, WH, 12)
    tx(c, 'Mueve pesos cuesta abajo', 476, 570, GL, 12, 1, 700, 'center')
  })

  // Return loop 4 -> 1
  fade(c, pStep, () => quadRibbon(c, 476, 412, 446, 372, 476, 330, pStep, GL, 2.6, 1, t * 0.6))

  // Right outer ratchet gear: scheduler.step() per epoch!
  fade(c, pSched, () => {
    rrect(c, 1006, 266, 200, 212, 16, CARD, GL, 1.8)
    tx(c, 'AL CERRAR ÉPOCA', 1106, 298, GL, 11, 1, 700, 'center')
    drawGear(c, 1106, 366, 34, 10, t * 0.9, GL, BG_G)
    tx(c, 'scheduler.step()', 1106, 434, WH, 14, 1, 700, 'center')
    tx(c, '¡No olvidarlo!', 1106, 460, SL, 12.5, 0, 500, 'center')
    arrow(c, 982, 446, 1006, 404, pSched, GL, 2.2, 1)
  })

  pill(c, 640, 622, 'CICLO TRANSVERSAL DE TODO EL DEEP LEARNING · SIEMPRE LOGITS CRUDOS A CROSSENTROPYLOSS', WH, DK, S, 11.6)
}

// ============================================================================
// C05 — CrossEntropyLoss castiga la soberbia (80 % accuracy: 95 % ✓ vs 99 % ✗)
// ============================================================================
function drawC05(e: Curso2Env) {
  const { c, cp, amp } = e
  beatHead(c, 'CrossEntropyLoss:', 'castiga la soberbia')

  const pTie = eo(pr(cp, 0.08, 0.34))
  const pGood = eo(pr(cp, 0.34, 0.60))
  const pBad = eo(pr(cp, 0.60, 0.86))

  // Top tie banner: both models = 80 % accuracy!
  fade(c, pTie, () => {
    rrect(c, 224, 152, 832, 54, 14, CARD, BL, 1.5)
    tx(c, 'AMBOS MODELOS ACIERTAN EXACTAMENTE EL 80 % DE LAS NOTICIAS (MISMA ACCURACY)', 640, 184, WH, 13.5, 1, 700, 'center')
  })

  // LEFT BAY: Modelo A — Acierto seguro al 95 % -> pérdida diminuta
  fade(c, pGood, () => {
    rrect(c, 76, 228, 536, 364, 18, BG_G, G, 2)
    tx(c, 'MODELO A · CONFIANZA CALIBRADA', 106, 264, GL, 12.5)

    drawBraunGauge(c, 248, 412, 92, 0.95 * pGood, G)
    tx(c, '95 %', 248, 404, WH, 30, 1, 700, 'center')
    tx(c, 'en clase CORRECTA ✓', 248, 456, GL, 15, 0, 500, 'center')

    // Tiny green loss column on right side of bay
    rrect(c, 434, 296, 132, 212, 12, DK, BD, 1.2)
    tx(c, 'PÉRDIDA', 500, 324, DIM, 11, 1, 700, 'center')
    const lh = 22 * pGood
    rrect(c, 466, 488 - lh, 68, lh, 6, G)
    tx(c, 'Diminuta', 500, 548, GL, 15, 0, 500, 'center')
  })

  // RIGHT BAY: Modelo B — Fallo soberbio al 99 % -> castigo enorme!
  fade(c, pBad, () => {
    rrect(c, 668, 228, 536, 364, 18, BG_R, R, 2.2)
    tx(c, 'MODELO B · FALLO SOBERBIO', 698, 264, RL, 12.5)

    drawBraunGauge(c, 840, 412, 92, 0.99 * pBad, R)
    tx(c, '99 %', 840, 404, WH, 30, 1, 700, 'center')
    tx(c, 'en clase FALSA ✗', 840, 456, RL, 15, 0, 500, 'center')

    // Giant red thermal loss spike shooting up!
    rrect(c, 1026, 296, 132, 212, 12, DK, R, 1.6)
    tx(c, 'PÉRDIDA', 1092, 324, RL, 11, 1, 700, 'center')
    const bh = 152 * pBad
    rrect(c, 1058, 488 - bh, 68, bh, 6, R)
    dot(c, 1092, 488 - bh, 6 + amp * 3, RL, 16)
    tx(c, 'CASTIGO ENORME', 1092, 548, RL, 12.5, 1, 700, 'center')
  })

  pill(c, 640, 622, 'CROSS-ENTROPY MIRA LAS PROBABILIDADES REPARTIDAS · CASTIGA APOSTAR FUERTE POR EL ERROR', RL, BG_R, R, 11.5)
}

// ============================================================================
// C06 — Los 6 hiperparámetros clave (consola industrial 3×2 con micro-instrumentos)
// ============================================================================
function drawC06(e: Curso2Env) {
  const { c, cp, t } = e
  beatHead(c, 'Seis hiperparámetros:', 'los mandos del horno')

  const modules = [
    { id: 0, t0: 0.12, title: '1 · Batch size', sub: 'Chico = ruido · Grande = GPU', col: BL, bg: BG_B },
    { id: 1, t0: 0.28, title: '2 · Epoch', sub: 'Pocas = under · Muchas = over', col: SL, bg: BG_S },
    { id: 2, t0: 0.42, title: '3 · Learning rate', sub: 'Alto = rebota · Bajo = eterno', col: S, bg: BG_S },
    { id: 3, t0: 0.56, title: '4 · Optimizador', sub: 'SGD básico vs AdamW adaptativo', col: GL, bg: BG_G },
    { id: 4, t0: 0.70, title: '5 · Gradient clipping', sub: 'Techo contra lotes raros', col: Y, bg: BG_Y },
    { id: 5, t0: 0.80, title: '6 · Scheduler', sub: 'Paso grande → ajuste fino final', col: BL, bg: BG_B },
  ]

  modules.forEach((m, idx) => {
    const colIdx = idx % 3
    const rowIdx = Math.floor(idx / 3)
    const x = 76 + colIdx * 384
    const y = 160 + rowIdx * 222
    const w = 360
    const h = 202
    const a = eo(pr(cp, m.t0, m.t0 + 0.12))

    fade(c, Math.max(0.2, a), () => {
      rrect(c, x, y, w, h, 16, a > 0.3 ? m.bg : CARD, a > 0.3 ? m.col : BD, a > 0.3 ? 2 : 1.2)
      tx(c, m.title.toUpperCase(), x + 22, y + 32, m.col, 13, 1, 700)
      tx(c, m.sub, x + 22, y + 182, PP, 13.5, 0, 400)

      // Instrument screen box inside card
      const sx = x + 22
      const sy = y + 48
      const sw = w - 44
      const sh = 108
      rrect(c, sx, sy, sw, sh, 10, DK, BD, 1.1)

      if (idx === 0) {
        // Batch size: small stack vs large matrix batch
        for (let k = 0; k < 2; k += 1) rrect(c, sx + 22 + k * 24, sy + 44, 18, 22, 4, BG_R, RL, 1.2)
        tx(c, 'ruido', sx + 43, sy + 88, RL, 10.5, 1, 700, 'center')
        arrow(c, sx + 94, sy + 55, sx + 148, sy + 55, a, BL, 2)
        for (let r = 0; r < 2; r += 1) {
          for (let col2 = 0; col2 < 5; col2 += 1) {
            rrect(c, sx + 162 + col2 * 26, sy + 24 + r * 28, 20, 22, 4, BG_B, BL, 1.2)
          }
        }
        tx(c, 'GPU paralela', sx + 224, sy + 94, BL, 10.5, 1, 700, 'center')
      } else if (idx === 1) {
        // Epoch true U-shaped validation error curve: high at under/over, lowest at óptimo!
        c.save()
        c.strokeStyle = SL
        c.lineWidth = 2.6
        c.beginPath()
        for (let px = 0; px <= 240; px += 6) {
          const u = (px - 120) / 120
          const cy2 = sy + 72 - u * u * 46
          if (px === 0) c.moveTo(sx + 38 + px, cy2)
          else c.lineTo(sx + 38 + px, cy2)
        }
        c.stroke()
        c.restore()
        dot(c, sx + 158, sy + 72, 6, GL, 12)
        tx(c, 'under', sx + 48, sy + 94, FAIN, 10.5, 1, 700, 'center')
        tx(c, 'óptimo ✓', sx + 158, sy + 94, GL, 10.5, 1, 700, 'center')
        tx(c, 'over', sx + 266, sy + 94, RL, 10.5, 1, 700, 'center')
      } else if (idx === 2) {
        // Learning rate: bouncing high LR vs clean smooth green descent
        c.save()
        c.strokeStyle = BD
        c.lineWidth = 1.6
        c.beginPath()
        for (let px = 0; px <= 250; px += 6) {
          const u = (px - 125) / 125
          const py = sy + 76 - u * u * 48
          if (px === 0) c.moveTo(sx + 32 + px, py)
          else c.lineTo(sx + 32 + px, py)
        }
        c.stroke()
        c.restore()
        // Red erratic bounce across upper valley walls
        line(c, sx + 60, sy + 42, sx + 252, sy + 40, RL, 1.8, 1)
        dot(c, sx + 60, sy + 42, 4.5, RL)
        dot(c, sx + 252, sy + 40, 4.5, RL)
        // Smooth emerald step toward bottom
        const uStep = lerp(-0.52, -0.05, (Math.sin(t * 1.4) + 1) / 2)
        dot(c, sx + 157 + uStep * 125, sy + 76 - uStep * uStep * 48, 6, GL, 12)
        tx(c, 'rebota (alto)', sx + 157, sy + 24, RL, 10, 1, 700, 'center')
        tx(c, 'paso suave ✓', sx + 157, sy + 98, GL, 10.5, 1, 700, 'center')
      } else if (idx === 3) {
        // Optimizer SGD vs AdamW
        rrect(c, sx + 18, sy + 26, 114, 56, 8, CARD, BD, 1.2)
        tx(c, 'SGD', sx + 75, sy + 52, DIM, 15, 1, 700, 'center')
        tx(c, 'paso fijo', sx + 75, sy + 72, FAIN, 10.5, 0, 400, 'center')
        arrow(c, sx + 138, sy + 54, sx + 174, sy + 54, a, GL, 2.2)
        rrect(c, sx + 180, sy + 26, 118, 56, 8, BG_G, GL, 1.8)
        tx(c, 'AdamW', sx + 239, sy + 52, WH, 15, 1, 700, 'center')
        tx(c, 'paso adaptativo', sx + 239, sy + 72, GL, 10.5, 0, 500, 'center')
      } else if (idx === 4) {
        // Gradient clipping ceiling
        line(c, sx + 18, sy + 42, sx + sw - 18, sy + 42, R, 2.2, 1)
        tx(c, 'TECHO max_norm', sx + sw - 22, sy + 30, RL, 10, 1, 700, 'right')
        const hs = [22, 38, 58, 28, 54, 34]
        hs.forEach((hv, i) => {
          const capped = Math.min(48, hv)
          rrect(c, sx + 34 + i * 44, sy + 92 - capped, 24, capped, 4, hv > 48 ? Y : B)
        })
      } else {
        // Scheduler descending LR staircase
        c.save()
        c.strokeStyle = BL
        c.lineWidth = 3
        c.beginPath()
        c.moveTo(sx + 26, sy + 24)
        c.lineTo(sx + 100, sy + 24)
        c.lineTo(sx + 100, sy + 48)
        c.lineTo(sx + 186, sy + 48)
        c.lineTo(sx + 186, sy + 72)
        c.lineTo(sx + 286, sy + 72)
        c.stroke()
        c.restore()
        tx(c, 'inicio rápido', sx + 64, sy + 18, BL, 10, 1, 700, 'center')
        tx(c, 'ajuste fino ✓', sx + 242, sy + 94, GL, 10.5, 1, 700, 'center')
      }
    })
  })

  pill(c, 640, 622, 'HIPERPARÁMETROS = MANDOS DEL HORNO · PARÁMETROS = PESOS QUE APRENDE LA RED', WH, DK, BD, 11.8)
}

// ============================================================================
// C07 — Train / Val (mejor checkpoint) / Test + model.eval() + torch.no_grad()
// ============================================================================
function drawC07(e: Curso2Env) {
  const { c, cp, t } = e
  beatHead(c, 'Splits y modo examen:', 'model.eval() + torch.no_grad()')

  const pTrain = eo(pr(cp, 0.12, 0.28))
  const pVal = eo(pr(cp, 0.26, 0.44))
  const pTest = eo(pr(cp, 0.42, 0.56))
  const pEval = eo(pr(cp, 0.58, 0.78))
  const pNoGrad = eo(pr(cp, 0.74, 0.90))

  // Top 3 data vaults (y=156..396)
  // 1. TRAIN
  fade(c, pTrain, () => {
    rrect(c, 76, 156, 336, 238, 16, BG_S, S, 1.8)
    tx(c, '1 · TRAIN', 102, 188, SL, 12.5)
    drawGear(c, 156, 266, 28, 9, t * 1.1, SL, DK)
    drawGear(c, 212, 266, 20, 7, -t * 1.4, BL, DK)
    tx(c, 'Entrena pesos y', 252, 256, WH, 16, 0, 500)
    tx(c, 'crea vocabulario', 252, 280, WH, 16, 0, 500)
    pill(c, 244, 344, 'SOLO AQUÍ SE APRENDE', SL, DK, S, 11)
  })

  // 2. VALIDATION (with best checkpoint valley before red overfitting climb)
  fade(c, pVal, () => {
    rrect(c, 444, 156, 408, 238, 16, BG_B, B, 2)
    tx(c, '2 · VALIDATION', 470, 188, BL, 12.5)
    rrect(c, 470, 206, 356, 126, 12, DK, BD, 1.1)
    c.save()
    c.strokeStyle = GL
    c.lineWidth = 2.6
    c.beginPath()
    c.moveTo(492, 234)
    c.quadraticCurveTo(612, 334, 668, 296)
    c.stroke()
    c.strokeStyle = R
    c.beginPath()
    c.moveTo(668, 296)
    c.quadraticCurveTo(732, 266, 800, 224)
    c.stroke()
    c.restore()
    dot(c, 628, 304, 6.5, GL, 14)
    tx(c, '✓ Mejor checkpoint', 624, 266, GL, 11.5, 1, 700, 'center')
    dot(c, 800, 224, 5.5, RL, 10)
    tx(c, 'Última época (overfit)', 744, 316, RL, 10.5, 1, 700, 'center')
    pill(c, 648, 344, 'GUARDA EL MEJOR · NO EL ÚLTIMO', GL, DK, G, 11)
  })

  // 3. TEST (sealed with padlock)
  fade(c, pTest, () => {
    rrect(c, 884, 156, 320, 238, 16, CARD, GL, 1.8)
    tx(c, '3 · TEST', 910, 188, GL, 12.5)
    drawLock(c, 1044, 258, GL)
    tx(c, 'Sellado hasta el final', 1044, 310, WH, 18, 0, 500, 'center')
    pill(c, 1044, 344, 'EXAMEN FINAL SIN TRAMPAS', GL, BG_G, G, 11)
  })

  // Bottom linked dual exam switch (y=420..594)
  fade(c, pEval, () => {
    rrect(c, 76, 420, 1128, 172, 18, BG_G, G, 2)
    tx(c, 'MODO EXAMEN · ACTIVA SIEMPRE LAS DOS ÓRDENES JUNTAS (Y VUELVE A model.train())', 106, 452, GL, 12)

    // Left: model.eval()
    rrect(c, 106, 470, 494, 102, 12, DK, GL, 1.6)
    tx(c, '1 · model.eval()', 130, 500, GL, 15, 1, 700)
    tx(c, 'Apaga Dropout · fija BatchNorm', 130, 528, PP, 14, 0, 400)
    for (let i = 0; i < 6; i += 1) {
      dot(c, 424 + i * 30, 514, 7, GL, 8)
    }
    tx(c, 'Capas estables ✓', 499, 554, GL, 11, 1, 700, 'center')

    // Center coupling bar linking both switches
    line(c, 602, 520, 678, 520, WH, 4)
    pill(c, 640, 506, '+', DK, GL, WH, 13)

    // Right: with torch.no_grad():
    fade(c, pNoGrad, () => {
      rrect(c, 680, 470, 494, 102, 12, DK, GL, 1.6)
      tx(c, '2 · with torch.no_grad():', 704, 500, GL, 15, 1, 700)
      tx(c, 'Sin grafo de gradientes · ahorra RAM', 704, 526, PP, 14, 0, 400)
      rrect(c, 1018, 494, 134, 24, 6, CARD, BD, 1)
      rrect(c, 1018, 494, 28, 24, 6, G)
      tx(c, 'RAM baja ✓', 1085, 554, GL, 11, 1, 700, 'center')
    })
  })

  pill(c, 640, 622, 'EVAL() Y NO_GRAD() HACEN COSAS DISTINTAS · PONLAS SIEMPRE JUNTAS AL VALIDAR', GL, BG_G, G, 11.6)
}

// ============================================================================
// C08 — Phase A: El orden borrado (perro ↔ gato) → Phase B: Trigrama neuronal
// ============================================================================
function drawC08(e: Curso2Env) {
  const { c, cp, t } = e

  const pAOut = 1 - eo(pr(cp, 0.34, 0.40))
  const pBIn = eo(pr(cp, 0.39, 0.48))

  // PHASE A (0..0.39): «El perro persigue al gato» vs «El gato persigue al perro» -> identical average!
  fade(c, pAOut, () => {
    beatHead(c, 'Promediar borra el orden:', '¿quién persigue a quién?')
    const pSwap = eio(pr(cp, 0.08, 0.24))
    const words = ['El', 'perro', 'persigue', 'al', 'gato']
    const xs = [196, 402, 640, 868, 1072]
    const yRow = 266

    words.forEach((w, i) => {
      let wx = xs[i]
      let wy = yRow
      let fill = CARD
      let stroke = BD
      if (i === 1) {
        wx = lerp(xs[1], xs[4], pSwap)
        wy = yRow + Math.sin(pSwap * Math.PI) * 52
        fill = BG_S
        stroke = S
      } else if (i === 4) {
        wx = lerp(xs[4], xs[1], pSwap)
        wy = yRow - Math.sin(pSwap * Math.PI) * 54
        fill = BG_B
        stroke = B
      }
      const bw = i === 2 ? 176 : i === 0 || i === 3 ? 110 : 148
      drawExtrudedBlock(c, wx - bw / 2, wy - 30, bw, 60, fill, stroke, i === 1 || i === 4 ? 2.2 : 1.4)
      tx(c, w, wx, wy + 8, WH, 24, 0, 500, 'center')
    })

    arrow(c, 640, 354, 640, 424, eo(pr(cp, 0.14, 0.28)), RL, 3)
    rrect(c, 224, 434, 832, 134, 18, BG_R, R, 2)
    drawLock(c, 276, 502, RL)
    tx(c, 'PROMEDIO (Bag of Words / EmbeddingBag)  =  [ 0.34, −0.12, 0.78, … ]', 666, 488, WH, 20, 1, 700, 'center')
    tx(c, 'Mismas palabras en otro orden → exactamente el mismo vector, historia opuesta', 666, 530, RL, 15.5, 0, 400, 'center')
    pill(c, 640, 622, 'PARA CONSERVAR EL ORDEN PASAMOS A UN MODELO DE LENGUAJE', SL, BG_S, S, 12)
  })

  // PHASE B (0.40..1.00): Trigram sliding 2-word viewfinder over «hoy quiero aprender algo nuevo»
  fade(c, pBIn, () => {
    beatHead(c, 'Modelo de lenguaje:', 'trigrama sobre 50.000 palabras')
    const pWin1 = eo(pr(cp, 0.52, 0.68))
    const pSlide = eio(pr(cp, 0.72, 0.84))
    const pWin2 = eo(pr(cp, 0.82, 0.94))

    rrect(c, 160, 156, 960, 54, 14, BG_B, B, 1.5)
    tx(c, 'AUTOETIQUETADO · 0 ETIQUETAS MANUALES · LA RESPUESTA ES LA SIGUIENTE PALABRA (50.000 CLASES)', 640, 188, WH, 12.5, 1, 700, 'center')

    const seq = ['hoy', 'quiero', 'aprender', 'algo', 'nuevo']
    const sx0 = 112
    const sw = 196
    const sgap = 20
    const sy = 310

    seq.forEach((word, i) => {
      const x = sx0 + i * (sw + sgap)
      const isTarget1 = i === 2 && pWin1 > 0.4 && pSlide < 0.5
      const isTarget2 = i === 3 && pWin2 > 0.25
      const fill = isTarget1 || isTarget2 ? BG_G : CARD
      const stroke = isTarget1 || isTarget2 ? GL : BD
      drawExtrudedBlock(c, x, sy, sw, 82, fill, stroke, isTarget1 || isTarget2 ? 2.4 : 1.5)
      tx(c, word, x + sw / 2, sy + 50, WH, 26, 0, 500, 'center')
    })

    // Sliding 2-word orange viewfinder frame!
    const winX = lerp(sx0 - 10, sx0 + (sw + sgap) - 10, pSlide)
    rrect(c, winX, sy - 14, sw * 2 + sgap + 20, 110, 18, 'none', S, 3.4)
    pill(c, winX + sw + sgap / 2 + 10, sy - 52, 'VENTANA = 2 PISTAS EN ORDEN', WH, S, S, 11.5)

    // Prediction arc 1: [hoy, quiero] -> aprender
    fade(c, pWin1 * (1 - pSlide * 0.6), () => {
      quadRibbon(c, sx0 + sw + sgap / 2, sy + 96, sx0 + 2 * sw, sy + 148, sx0 + 2 * (sw + sgap) + sw / 2, sy + 90, pWin1, G, 3.2, 0, t * 0.7)
    })
    // Prediction arc 2: [quiero, aprender] -> algo
    fade(c, pWin2, () => {
      quadRibbon(c, sx0 + 2 * sw + sgap * 1.5, sy + 96, sx0 + 3 * sw + sgap, sy + 148, sx0 + 3 * (sw + sgap) + sw / 2, sy + 90, pWin2, GL, 3.4, 0, t * 0.75)
    })

    // Summary pair chips below
    rrect(c, 160, 504, 444, 80, 14, CARD, pSlide < 0.5 ? S : BD, pSlide < 0.5 ? 2 : 1.3)
    tx(c, 'PASO 1 · [ hoy, quiero ]  →  aprender', 382, 550, WH, 16.5, 1, 700, 'center')

    rrect(c, 676, 504, 444, 80, 14, pWin2 > 0.2 ? BG_G : CARD, pWin2 > 0.2 ? GL : BD, pWin2 > 0.2 ? 2 : 1.3)
    tx(c, 'PASO 2 · [ quiero, aprender ]  →  algo', 898, 550, WH, 16.5, 1, 700, 'center')

    pill(c, 640, 622, 'TRIGRAMA = 2 PALABRAS DE CONTEXTO + 1 OBJETIVO · SIGUE SIENDO CLASIFICACIÓN', GL, BG_G, G, 11.8)
  })
}

// ============================================================================
// C09 — Concatenar 2×20 → 40 → Lineal + ReLU real + Greedy y Ventana Miope
// ============================================================================
function drawC09(e: Curso2Env) {
  const { c, cp, t } = e
  beatHead(c, 'Concatenar + ReLU:', 'y el muro de la ventana miope')

  const pSnap = eio(pr(cp, 0.08, 0.28))
  const pRelu = eo(pr(cp, 0.26, 0.54))
  const pGreedy = eo(pr(cp, 0.58, 0.76))
  const pMyope = eo(pr(cp, 0.72, 0.90))

  // Top pipeline (y=160..418)
  // 1. Mechanical concatenation: [20] + [20] snapping into [40]
  rrect(c, 72, 160, 326, 256, 16, CARD, BL, 1.6)
  tx(c, '1 · CONCATENAR (NO PROMEDIAR)', 96, 192, BL, 11.5)
  const gap = lerp(24, 2, pSnap)
  rrect(c, 96, 224, 134, 72, 10, BG_B, B, 1.8)
  tx(c, 'hoy [20]', 163, 266, WH, 16, 1, 700, 'center')
  rrect(c, 96 + 134 + gap, 224, 134, 72, 10, BG_S, S, 1.8)
  tx(c, 'quiero [20]', 96 + 134 + gap + 67, 266, WH, 16, 1, 700, 'center')
  arrow(c, 234, 304, 234, 336, pSnap, GL, 2.4)
  rrect(c, 96, 342, 276, 52, 10, BG_G, GL, 1.8)
  tx(c, 'Vector ordenado = 40', 234, 374, WH, 16, 1, 700, 'center')

  arrow(c, 402, 288, 444, 288, pRelu, S, 2.8)

  // 2. Lineal + Real Cartesian ReLU Hinge Graph!
  fade(c, pRelu, () => {
    rrect(c, 450, 160, 414, 256, 16, DK, S, 1.8)
    tx(c, '2 · CAPA LINEAL + RELU  (max(0, x))', 474, 192, SL, 11.5)

    // Axes
    const ax0 = 492
    const ax1 = 834
    const ayZero = 330
    const axZero = 662
    line(c, ax0, ayZero, ax1, ayZero, 'rgba(243,242,238,0.22)', 1.4)
    line(c, axZero, 212, axZero, 366, 'rgba(243,242,238,0.22)', 1.4)

    // Negative side flattened to 0 (red dashed original vs flat grey zero)
    line(c, ax0 + 20, 362, axZero, ayZero, 'rgba(239,68,68,0.35)', 1.6, 1)
    line(c, ax0 + 20, ayZero, axZero, ayZero, RL, 3.4)
    // Positive 45° ramp glowing bright signal orange!
    line(c, axZero, ayZero, ax1 - 24, 222, S, 4)
    dot(c, axZero, ayZero, 6, WH, 10)
    // Live sliding point on ReLU curve
    const u = Math.sin(t * 2.2)
    const ptX = axZero + u * 136
    const ptY = u > 0 ? ayZero - u * 98 : ayZero
    dot(c, ptX, ptY, 6, u > 0 ? GL : RL, 12)

    tx(c, 'negativos → 0', 574, 314, RL, 11, 1, 700, 'center')
    tx(c, 'positivos pasan', 762, 314, GL, 11, 1, 700, 'center')
    tx(c, 'Sin no linealidad, 10 capas lineales = 1 sola', 657, 396, DIM, 13, 0, 400, 'center')
  })

  arrow(c, 868, 288, 910, 288, pGreedy, Y, 2.8)

  // 3. Greedy Decoding loop (argmax)
  fade(c, pGreedy, () => {
    rrect(c, 916, 160, 290, 256, 16, BG_Y, Y, 1.8)
    tx(c, '3 · GREEDY DECODING', 940, 192, Y, 11.5)
    tx(c, 'siempre argmax', 1061, 224, WH, 17, 1, 700, 'center')
    // Circular repetition track
    c.save()
    c.strokeStyle = Y
    c.lineWidth = 2.6
    c.beginPath()
    c.arc(1061, 296, 48, 0, Math.PI * 2)
    c.stroke()
    c.restore()
    const ang = t * 2.8
    dot(c, 1061 + Math.cos(ang) * 48, 296 + Math.sin(ang) * 48, 6, WH, 10)
    tx(c, '«y el… y el…»', 1061, 300, Y, 11, 1, 700, 'center')
    tx(c, 'Determinista, pero', 1061, 372, PP, 14, 0, 400, 'center')
    tx(c, 'tiende a repetirse', 1061, 396, Y, 14.5, 0, 500, 'center')
  })

  // Bottom: Myopic fixed window dark curtain hiding start of paragraph!
  fade(c, pMyope, () => {
    rrect(c, 72, 438, 1134, 160, 18, CARD, R, 1.8)
    tx(c, 'MURO ESTRUCTURAL · VENTANA FIJA MIOPE (NO RECUERDA EL INICIO DEL PÁRRAFO)', 100, 468, RL, 12)

    const longWords = ['El', 'gato', 'de', 'mi', 'vecina', 'en', 'Valencia', 'hoy', 'quiero', '→ ?']
    longWords.forEach((w, i) => {
      const wx = 98 + i * 108
      const inWin = i >= 7
      rrect(c, wx, 488, 98, 52, 10, inWin ? (i === 9 ? BG_G : BG_S) : 'rgba(255,255,255,0.02)', inWin ? (i === 9 ? GL : S) : 'rgba(243,242,238,0.08)', inWin ? 2 : 1)
      tx(c, w, wx + 49, 520, inWin ? WH : 'rgba(243,242,238,0.22)', 17, 0, inWin ? 500 : 300, 'center')
    })
    // Red dim veil over forgotten start
    rrect(c, 92, 482, 756, 64, 12, 'rgba(239,68,68,0.10)', RL, 1.4, 1)
    pill(c, 470, 558, '✗ FUERA DE LA VENTANA · OLVIDADO', RL, DK, R, 10.5)
  })

  pill(c, 640, 622, 'CONCATENAR PRESERVA EL ORDEN · RELU APORTA NO LINEALIDAD · VENTANA FIJA ES MIOPE', SL, BG_S, S, 11.5)
}

// ============================================================================
// C10 — 4 bugs reales cazados en los labs de N-gramas (cuadrícula 2×2 industrial)
// ============================================================================
function drawC10(e: Curso2Env) {
  const { c, cp } = e
  beatHead(c, 'Errata Datasheet:', '4 bugs reales de los labs')

  const bugs = [
    {
      num: 'BUG 01', t0: 0.08, title: 'Generación rota',
      bad: 'Releía tokens originales', fix: 'Inyectar palabra generada en la ventana',
      x: 76, y: 162,
    },
    {
      num: 'BUG 02', t0: 0.28, title: 'Nombre confuso',
      bad: 'Llamaba «2gram» a 2 pistas', fix: '2 contexto + 1 objetivo = TRIGRAMA',
      x: 656, y: 162,
    },
    {
      num: 'BUG 03', t0: 0.50, title: 'Scheduler olvidado',
      bad: 'Instanciado sin llamarlo', fix: 'Ejecutar scheduler.step() en el bucle',
      x: 76, y: 386,
    },
    {
      num: 'BUG 04', t0: 0.70, title: 'Relleno circular',
      bad: 'Pegaba el inicio al final', fix: 'Inventa continuaciones inexistentes',
      x: 656, y: 386,
    },
  ]

  bugs.forEach((b, idx) => {
    const a = eo(pr(cp, b.t0, b.t0 + 0.14))
    const w = 548
    const h = 200
    fade(c, Math.max(0.22, a), () => {
      rrect(c, b.x, b.y, w, h, 16, a > 0.3 ? BG_R : CARD, a > 0.3 ? R : BD, a > 0.3 ? 2 : 1.3)
      pill(c, b.x + 64, b.y + 18, b.num, RL, DK, R, 11)
      tx(c, b.title, b.x + 128, b.y + 39, WH, 22, 0, 500)

      // Micro visual graphic inside right corner of each errata card
      const gx = b.x + 382
      const gy = b.y + 22
      rrect(c, gx, gy, 144, 72, 10, DK, BD, 1.1)
      if (idx === 0) {
        tx(c, 'tokens[]', gx + 42, gy + 32, RL, 11, 1, 700, 'center')
        line(c, gx + 76, gy + 26, gx + 122, gy + 26, RL, 2, 1)
        tx(c, 'nuevo ✗', gx + 106, gy + 56, GL, 11, 1, 700, 'center')
      } else if (idx === 1) {
        tx(c, '2gram', gx + 46, gy + 42, RL, 14, 1, 700, 'center')
        line(c, gx + 20, gy + 36, gx + 72, gy + 36, R, 2.4)
        tx(c, '3-gram', gx + 108, gy + 42, GL, 13.5, 1, 700, 'center')
      } else if (idx === 2) {
        line(c, gx + 18, gy + 34, gx + 126, gy + 34, RL, 2.6)
        line(c, gx + 18, gy + 34, gx + 126, gy + 60, GL, 2, 1)
        tx(c, 'LR fijo', gx + 72, gy + 23, RL, 9.5, 1, 700, 'center')
      } else {
        c.save()
        c.strokeStyle = R
        c.lineWidth = 2.4
        c.setLineDash([4, 3])
        c.beginPath()
        c.arc(gx + 72, gy + 36, 22, 0, Math.PI * 2)
        c.stroke()
        c.restore()
        tx(c, 'fin→ini', gx + 72, gy + 40, RL, 10, 1, 700, 'center')
      }

      // Cause & fix lines
      rrect(c, b.x + 22, b.y + 106, w - 44, 34, 8, DK, RL, 1.1)
      tx(c, `✗  ${b.bad}`, b.x + 38, b.y + 128, RL, 14, 0, 500)
      rrect(c, b.x + 22, b.y + 148, w - 44, 34, 8, BG_G, GL, 1.2)
      tx(c, `✓  ${b.fix}`, b.x + 38, b.y + 170, GL, 14, 0, 500)
    })
  })

  pill(c, 640, 622, 'REVISAR LOS LABS DE CERCA REVELA ERRORES SILENCIOSOS QUE NO LANZAN EXCEPCIÓN', RL, BG_R, R, 11.8)
}

// ============================================================================
// C11 — Word2Vec sin etiquetas: CBOW (vecinos → centro) y Skip-gram (centro → vecinos)
// ============================================================================
function drawC11(e: Curso2Env) {
  const { c, cp, t } = e
  beatHead(c, 'Word2Vec sin etiquetas:', 'CBOW y Skip-gram')

  const pCbow = eo(pr(cp, 0.22, 0.48))
  const pSkip = eo(pr(cp, 0.48, 0.72))
  const pKeep = eo(pr(cp, 0.72, 0.90))

  // Left panel: CBOW (Vecinos -> Centro)
  fade(c, pCbow, () => {
    rrect(c, 76, 158, 536, 286, 18, BG_B, B, 2)
    tx(c, 'CBOW · VECINOS → PALABRA CENTRAL', 104, 192, BL, 12.5)

    const ctxNodes = [
      { w: 'el', x: 162, y: 274 },
      { w: 'duerme', x: 344, y: 234 },
      { w: 'tranquilo', x: 520, y: 274 },
    ]
    const cx = 344
    const cy = 378

    ctxNodes.forEach(n => {
      quadRibbon(c, n.x, n.y + 24, (n.x + cx) / 2, 326, cx, cy - 30, pCbow, B, 2.8, 0, t * 0.75)
      drawExtrudedBlock(c, n.x - 56, n.y - 20, 112, 42, DK, BL, 1.5)
      tx(c, n.w, n.x, n.y + 7, WH, 17, 0, 500, 'center')
    })

    drawExtrudedBlock(c, cx - 72, cy - 28, 144, 54, BG_S, S, 2.4)
    tx(c, 'gato', cx, cy + 7, WH, 24, 0, 500, 'center')
  })

  // Right panel: Skip-gram (Centro -> Vecinos)
  fade(c, pSkip, () => {
    rrect(c, 668, 158, 536, 286, 18, BG_G, G, 2)
    tx(c, 'SKIP-GRAM · PALABRA CENTRAL → VECINOS', 696, 192, GL, 12.5)

    const cx = 936
    const cy = 260
    const outNodes = [
      { w: 'el', x: 754, y: 374 },
      { w: 'duerme', x: 936, y: 394 },
      { w: 'tranquilo', x: 1112, y: 374 },
    ]

    outNodes.forEach(n => {
      quadRibbon(c, cx, cy + 28, (cx + n.x) / 2, 328, n.x, n.y - 22, pSkip, G, 2.8, 0, t * 0.75)
      drawExtrudedBlock(c, n.x - 56, n.y - 20, 112, 42, DK, GL, 1.5)
      tx(c, n.w, n.x, n.y + 7, WH, 17, 0, 500, 'center')
    })

    drawExtrudedBlock(c, cx - 72, cy - 28, 144, 54, BG_S, S, 2.4)
    tx(c, 'gato', cx, cy + 7, WH, 24, 0, 500, 'center')
  })

  // Bottom harvest: discard prediction head -> keep learned embedding table!
  fade(c, pKeep, () => {
    rrect(c, 76, 474, 344, 114, 16, CARD, RL, 1.5, 1)
    tx(c, 'CAPA DE PREDICCIÓN', 248, 514, RL, 12, 1, 700, 'center')
    tx(c, '✗ Se descarta al terminar', 248, 550, DIM, 16, 0, 400, 'center')

    arrow(c, 434, 531, 506, 531, pKeep, GL, 3)

    rrect(c, 518, 474, 686, 114, 16, BG_G, GL, 2.2)
    tx(c, 'TESORO CONSERVADO · TABLA DE EMBEDDINGS ENTRENADA', 548, 508, GL, 12)
    for (let r = 0; r < 2; r += 1) {
      for (let col = 0; col < 6; col += 1) {
        rrect(c, 548 + col * 104, 524 + r * 26, 92, 18, 4, r === 0 && col < 2 ? BG_S : DK, r === 0 && col < 2 ? S : GL, 1)
      }
    }
  })

  pill(c, 640, 622, 'APRENDE MIRANDO ATRÁS Y DELANTE SOBRE MILLONES DE TEXTOS SIN ETIQUETAR', GL, BG_G, G, 11.8)
}

// ============================================================================
// C12 — GloVe (censo global), Similitud Coseno y Desfase Silencioso de IDs
// ============================================================================
function drawC12(e: Curso2Env) {
  const { c, cp, t } = e
  beatHead(c, 'GloVe, coseno y', 'el desfase silencioso de IDs')

  const pGlove = eo(pr(cp, 0.06, 0.34))
  const pCos = eo(pr(cp, 0.34, 0.56))
  const pShift = eio(pr(cp, 0.62, 0.86))

  // Top-left: GloVe Global Co-occurrence Matrix + Freeze toggle
  fade(c, pGlove, () => {
    rrect(c, 72, 156, 536, 214, 16, CARD, GL, 1.7)
    tx(c, 'GLOVE · CENSO GLOBAL DE CO-OCURRENCIA', 98, 188, GL, 11.5)

    const ws = ['gato', 'perro', 'duerme', 'casa']
    const vals = [
      [0.2, 0.9, 0.85, 0.12],
      [0.9, 0.2, 0.65, 0.15],
      [0.85, 0.65, 0.2, 0.1],
    ]
    ws.forEach((w, i) => tx(c, w, 206 + i * 70, 218, DIM, 10.5, 1, 700, 'center'))
    vals.forEach((row, r) => {
      tx(c, ws[r], 162, 248 + r * 36, PP, 11.5, 1, 700, 'right')
      row.forEach((v, col) => {
        const cx = 176 + col * 70
        const cy = 228 + r * 36
        const fill = v > 0.7 ? BG_G : v > 0.5 ? BG_S : DK
        const st = v > 0.7 ? GL : v > 0.5 ? S : BD
        rrect(c, cx, cy, 60, 28, 6, fill, st, 1.2)
        tx(c, v > 0.7 ? 'ALTA' : v > 0.5 ? 'MEDIA' : 'BAJA', cx + 30, cy + 18, v > 0.7 ? GL : v > 0.5 ? SL : FAIN, 9.5, 1, 700, 'center')
      })
    })
    // Freeze / Unfreeze toggle
    drawLock(c, 534, 260, BL)
    tx(c, 'AG News:', 534, 294, DIM, 10.5, 1, 700, 'center')
    tx(c, 'Congelar o', 534, 314, BL, 11.5, 0, 500, 'center')
    tx(c, 'descongelar', 534, 334, GL, 11.5, 0, 500, 'center')
  })

  // Bottom-left: Cosine Similarity Protractors (1 = aligned vs 0 = 90°)
  fade(c, pCos, () => {
    rrect(c, 72, 390, 536, 198, 16, DK, BL, 1.6)
    tx(c, 'SIMILITUD COSENO · DIRECCIÓN ENTRE VECTORES', 98, 420, BL, 11.5)

    // Left compass: cos = 1 (same direction)
    const c1x = 204
    const c1y = 512
    c.save()
    c.strokeStyle = BD
    c.lineWidth = 1.4
    c.beginPath()
    c.arc(c1x, c1y, 56, Math.PI, Math.PI * 2)
    c.stroke()
    c.restore()
    arrow(c, c1x, c1y, c1x + 52, c1y - 42, pCos, G, 3)
    arrow(c, c1x, c1y, c1x + 46, c1y - 50, pCos, GL, 2.5)
    tx(c, 'cos = 1.0', c1x, 546, GL, 13, 1, 700, 'center')
    tx(c, 'misma dirección', c1x, 568, DIM, 11.5, 0, 400, 'center')

    // Right compass: cos = 0 (perpendicular 90°)
    const c2x = 466
    const c2y = 512
    c.save()
    c.strokeStyle = BD
    c.lineWidth = 1.4
    c.beginPath()
    c.arc(c2x, c2y, 56, Math.PI, Math.PI * 2)
    c.stroke()
    c.restore()
    arrow(c, c2x, c2y, c2x, c2y - 60, pCos, B, 2.8)
    arrow(c, c2x, c2y, c2x + 60, c2y, pCos, SL, 2.8)
    rrect(c, c2x, c2y - 14, 14, 14, 1, 'none', FAIN, 1.3)
    tx(c, 'cos = 0.0', c2x, 546, BL, 13, 1, 700, 'center')
    tx(c, 'perpendiculares (90°)', c2x, 568, DIM, 11.5, 0, 400, 'center')
  })

  // Right Bay: Silent ID-shift bug when inserting <unk> / <pad> without realigning GloVe!
  fade(c, eo(pr(cp, 0.54, 0.68)), () => {
    rrect(c, 638, 156, 568, 432, 18, BG_R, R, 2)
    tx(c, 'TRAMPA REAL · DESFASE SILENCIOSO DE IDS', 666, 190, RL, 12.5)

    tx(c, 'TU VOCABULARIO', 770, 224, WH, 11.5, 1, 700, 'center')
    tx(c, 'MATRIZ GLOVE (FIJA)', 1068, 224, BL, 11.5, 1, 700, 'center')

    const rowH = 54
    const y0 = 242
    // Inserted <unk> and <pad> sliding in at top of Vocab column!
    fade(c, pShift, () => {
      rrect(c, 668, y0, 204, 44, 8, R, WH, 1.8)
      tx(c, '0: <unk>  (nuevo)', 770, y0 + 27, WH, 13, 1, 700, 'center')
      rrect(c, 668, y0 + rowH, 204, 44, 8, R, WH, 1.8)
      tx(c, '1: <pad>  (nuevo)', 770, y0 + rowH + 27, WH, 13, 1, 700, 'center')
    })

    // Original words pushed DOWN by 2 rows while GloVe rows stay stationary!
    const vocabWords = ['gato', 'perro', 'casa']
    vocabWords.forEach((w, i) => {
      const vy = y0 + (i + pShift * 2) * rowH
      if (vy < 514) {
        rrect(c, 668, vy, 204, 44, 8, DK, pShift > 0.3 ? RL : GL, 1.6)
        tx(c, `${Math.round(i + pShift * 2)}: ${w}`, 770, vy + 27, WH, 14.5, 1, 700, 'center')
      }
    })

    const gloveRows = [
      'fila 0: vec(gato)',
      'fila 1: vec(perro)',
      'fila 2: vec(casa)',
      'fila 3: vec(mesa)',
      'fila 4: vec(sol)',
    ]
    gloveRows.forEach((gr, i) => {
      const gy = y0 + i * rowH
      rrect(c, 962, gy, 212, 44, 8, DK, i >= 2 && pShift > 0.4 ? RL : BL, 1.4)
      tx(c, gr, 1068, gy + 27, i >= 2 && pShift > 0.4 ? RL : PP, 12.5, 1, 700, 'center')
    })

    // Red mismatched horizontal arrows at row 2: "2: gato" reads "fila 2: vec(casa)"!
    if (pShift > 0.4) {
      const pulse = 0.65 + 0.35 * Math.sin(t * 6)
      arrow(c, 876, y0 + 2 * rowH + 22, 956, y0 + 2 * rowH + 22, pShift, R, 3.2)
      arrow(c, 876, y0 + 3 * rowH + 22, 956, y0 + 3 * rowH + 22, pShift, R, 3.2)
      rrect(c, 668, 524, 506, 46, 10, DK, R, 1.8)
      tx(c, `✗ «gato» recibe el vector de «casa» · 0 errores en consola`, 921, 552, `rgba(252,165,165,${pulse.toFixed(2)})`, 12.5, 1, 700, 'center')
    }
  })

  pill(c, 640, 622, 'AL REUTILIZAR GLOVE, REALINEA SIEMPRE CADA FILA CON EL ID EXACTO DE TU VOCABULARIO', RL, BG_R, R, 11.5)
}

// ============================================================================
// C13 — Dos muros del vector estático: antónimos («el café está ___») y «banco» fijo
// ============================================================================
function drawC13(e: Curso2Env) {
  const { c, cp, t, amp } = e
  beatHead(c, 'Dos muros estáticos:', 'antónimos y «banco» fijo')

  const pWall1 = eo(pr(cp, 0.12, 0.48))
  const pPull1 = eio(pr(cp, 0.24, 0.54))
  const pWall2 = eo(pr(cp, 0.52, 0.72))
  const pTension = eo(pr(cp, 0.66, 0.90))

  // LEFT BAY: MURO 1 — Parecido contextual ≠ sinónimo («el café está ___»)
  fade(c, pWall1, () => {
    rrect(c, 72, 156, 548, 434, 18, CARD, Y, 1.8)
    tx(c, 'MURO 1 · PARECIDO CONTEXTUAL ≠ SINÓNIMO', 100, 190, Y, 12)

    rrect(c, 132, 214, 428, 58, 14, DK, S, 1.8)
    tx(c, '«El café está   [  ___  ]»', 346, 250, WH, 22, 0, 500, 'center')

    // Magnetic halo attracting opposites into the exact same neighborhood
    c.save()
    c.beginPath()
    c.ellipse(346, 396, 174, 96, 0, 0, Math.PI * 2)
    c.fillStyle = BG_Y
    c.fill()
    c.strokeStyle = Y
    c.lineWidth = 1.8
    c.setLineDash([6, 4])
    c.stroke()
    c.restore()

    // Pair 1: caliente / frío pulled together
    const calX = lerp(164, 276, pPull1)
    const friX = lerp(528, 416, pPull1)
    rrect(c, calX - 60, 326, 120, 44, 10, BG_S, S, 2)
    tx(c, 'caliente', calX, 354, WH, 18, 0, 500, 'center')
    rrect(c, friX - 60, 326, 120, 44, 10, BG_B, B, 2)
    tx(c, 'frío', friX, 354, WH, 18, 0, 500, 'center')
    tx(c, '≠', 346, 356, RL, 22, 1, 700, 'center')

    // Pair 2: grande / pequeño pulled together
    const graX = lerp(164, 276, pPull1)
    const peqX = lerp(528, 416, pPull1)
    rrect(c, graX - 60, 414, 120, 44, 10, BG_S, SL, 1.8)
    tx(c, 'grande', graX, 442, WH, 18, 0, 500, 'center')
    rrect(c, peqX - 60, 414, 120, 44, 10, BG_B, BL, 1.8)
    tx(c, 'pequeño', peqX, 442, WH, 18, 0, 500, 'center')
    tx(c, '≠', 346, 444, RL, 22, 1, 700, 'center')

    pill(c, 346, 532, 'VECINOS EN EL MAPA · PERO SON OPUESTOS', Y, DK, Y, 11.5)
  })

  // RIGHT BAY: MURO 2 — 1 único vector estático para «banco» (parque vs hipoteca)
  fade(c, pWall2, () => {
    rrect(c, 656, 156, 552, 434, 18, CARD, S, 2)
    tx(c, 'MURO 2 · 1 ÚNICO VECTOR FIJO', 684, 190, SL, 12)

    drawCoordFloor(c, 932, 404, 480, 210)

    // Top-left context: Parque
    rrect(c, 684, 214, 232, 100, 14, BG_G, G, 1.8)
    drawParkBench(c, 742, 266, GL)
    tx(c, 'PARQUE', 790, 252, GL, 12, 1, 700)
    tx(c, 'Sentarse', 790, 282, WH, 17, 0, 500)

    // Top-right context: Hipoteca
    rrect(c, 948, 214, 232, 100, 14, BG_B, B, 1.8)
    drawBankBuilding(c, 1004, 266, BL)
    tx(c, 'HIPOTECA', 1052, 252, BL, 12, 1, 700)
    tx(c, 'Crédito', 1052, 282, WH, 17, 0, 500)

    // Opposing tension cords pulling the single locked «banco» pin
    const jx = pTension > 0.2 ? Math.sin(t * 16) * 2.5 : 0
    const bx = 932 + jx
    const by = 414
    arrow(c, 800, 316, bx - 22, by - 20, pTension, G, 2.8)
    arrow(c, 1064, 316, bx + 22, by - 20, pTension, B, 2.8)

    // Single bolted orange pin
    rrect(c, bx - 102, by - 24, 204, 92, 16, BG_S, S, 2.6)
    drawLock(c, bx, by - 4, SL)
    tx(c, '«banco»', bx, by + 32, WH, 26, 0, 500, 'center')
    tx(c, '[ 0.31, −0.44, 0.82 ]', bx, by + 56, SL, 12, 1, 700, 'center')
    dot(c, bx, by - 24, 6 + amp * 2, S, 14)

    pill(c, 932, 532, 'MISMO PUNTO FIJO · MOTIVA EL CURSO 03', RL, BG_R, R, 11.5)
  })

  pill(c, 640, 622, 'LOS EMBEDDINGS ESTÁTICOS NO CAMBIAN SEGÚN LA FRASE · NECESITAMOS SEGUIR EL HILO', SL, BG_S, S, 11.6)
}

// ============================================================================
// C14 — RNN paso a paso y desvanecimiento del gradiente (frase de Valencia)
// ============================================================================
function drawC14(e: Curso2Env) {
  const { c, cp, t } = e
  beatHead(c, 'RNN paso a paso:', 'cuando el gradiente se apaga')

  const pChain = eo(pr(cp, 0.08, 0.44))
  const pFade = eo(pr(cp, 0.48, 0.78))
  const pFail = eo(pr(cp, 0.68, 0.90))

  const chunks = [
    { w: 'El gato', sig: 0.96 },
    { w: 'adoptó', sig: 0.74 },
    { w: 'mi vecina', sig: 0.52 },
    { w: 'en Valencia', sig: 0.34 },
    { w: 'no', sig: 0.20, key: true },
    { w: 'quiere', sig: 0.09 },
    { w: 'comer', sig: 0.04, end: true },
  ]

  // Main 2.5D RNN chain box (y=158..434)
  rrect(c, 72, 158, 1136, 274, 18, CARD, BD, 1.6)
  tx(c, 'MISMA CELDA RNN (PESOS COMPARTIDOS) · ESTADO OCULTO PASO A PASO', 100, 190, SL, 12)

  chunks.forEach((ch, i) => {
    const a = eo(pr(pChain, i * 0.11, i * 0.11 + 0.25))
    const x = 94 + i * 158
    const y = 232
    const w = 134
    const h = 66
    fade(c, a, () => {
      // Recurrent self-loop cap above each cell
      c.save()
      c.strokeStyle = ch.key ? S : 'rgba(243,242,238,0.22)'
      c.lineWidth = 1.6
      c.beginPath()
      c.arc(x + w / 2, y, 20, Math.PI, Math.PI * 2)
      c.stroke()
      c.restore()

      const col = ch.key ? S : ch.end ? R : i < 2 ? SL : BD
      const bg = ch.key ? BG_S : ch.end ? BG_R : CARD
      drawExtrudedBlock(c, x, y, w, h, bg, col, ch.key || ch.end ? 2.2 : 1.4)
      tx(c, ch.w, x + w / 2, y + 40, ch.key ? WH : ch.end ? RL : PP, ch.key ? 24 : 18, 0, ch.key ? 500 : 400, 'center')

      if (i < chunks.length - 1) {
        arrow(c, x + w + 4, y + h / 2, x + 154, y + h / 2, a, i < 3 ? SL : FAIN, 2.2)
      }

      // Exponentially decaying memory bar under each token!
      fade(c, pFade, () => {
        const bw = 110
        const bx = x + 12
        const by = 322
        rrect(c, bx, by, bw, 16, 8, DK, BD, 1)
        const barCol = ch.sig > 0.5 ? S : ch.sig > 0.18 ? Y : R
        rrect(c, bx, by, Math.max(10, bw * ch.sig * pFade), 16, 8, barCol)
        tx(c, `${Math.round(ch.sig * 100)} %`, x + w / 2, by + 36, barCol, 12.5, 1, 700, 'center')
      })
    })
  })

  // Backward vanishing gradient pulse sweeping right-to-left from «comer»
  fade(c, pFade, () => {
    const u = (t * 0.45) % 1
    const gx = lerp(1110, 180, u)
    const alpha = Math.pow(1 - u, 1.8)
    dot(c, gx, 388, 4 + alpha * 6, `rgba(239,68,68,${(0.2 + alpha * 0.8).toFixed(2)})`, 14)
    line(c, 180, 388, 1110, 388, 'rgba(239,68,68,0.22)', 1.6, 1)
    tx(c, '← gradiente backward() se encoge paso a paso', 640, 414, RL, 11.5, 1, 700, 'center')
  })

  // Bottom dual failure cards: Desvanecimiento vs Explosión sin clipping
  fade(c, pFail, () => {
    rrect(c, 72, 456, 712, 134, 16, BG_R, R, 2)
    tx(c, 'FALLO 1 · DESVANECIMIENTO DEL GRADIENTE', 100, 488, RL, 12.5)
    tx(c, 'Al llegar a «comer», la red ya olvidó el «no» y el sujeto inicial.', 100, 524, WH, 18, 0, 500)
    tx(c, 'Multiplicar números pequeños en cada paso apaga la señal de aprendizaje.', 100, 558, DIM, 14.5, 0, 400)

    rrect(c, 808, 456, 400, 134, 16, BG_Y, Y, 1.8)
    tx(c, 'FALLO 2 · EXPLOSIÓN', 836, 488, Y, 12.5)
    tx(c, 'El caso opuesto: crece sin freno', 836, 524, WH, 17, 0, 500)
    tx(c, 'si falta gradient clipping.', 836, 558, Y, 15, 0, 400)
  })

  pill(c, 640, 622, 'UNA RNN SUPERA LA VENTANA FIJA, PERO SU MEMORIA SE APAGA EN FRASES LARGAS', RL, BG_R, R, 11.8)
}

// ============================================================================
// C15 — GRU (válvulas 1 estado) y LSTM (cinta transportadora cell state + 3 puertas)
// ============================================================================
function drawC15(e: Curso2Env) {
  const { c, cp, t, amp } = e
  beatHead(c, 'GRU y LSTM:', 'puertas y cinta transportadora')

  const pGru = eo(pr(cp, 0.08, 0.36))
  const pLstm = eo(pr(cp, 0.36, 0.62))
  const pGates = eo(pr(cp, 0.60, 0.86))
  const pRide = eio(pr(cp, 0.56, 0.90))

  // LEFT BAY: GRU (compact 1-channel valve engine)
  fade(c, pGru, () => {
    rrect(c, 72, 160, 316, 428, 18, BG_B, B, 1.8)
    tx(c, 'GRU · 1 SOLO ESTADO', 100, 194, BL, 12.5)
    tx(c, 'Válvulas aprendidas', 100, 228, WH, 20, 0, 500)

    // Single horizontal pipe with 2 rotating valves
    rrect(c, 98, 282, 264, 134, 14, DK, BD, 1.2)
    line(c, 116, 344, 344, 344, B, 5)
    drawValve(c, 182, 344, 22, t * 1.4, BL)
    drawValve(c, 280, 344, 22, -t * 1.1, GL)
    tx(c, 'cuánto conservar / mezclar', 230, 396, DIM, 12, 0, 400, 'center')

    pill(c, 230, 466, '✓ MÁS LIGERA Y RÁPIDA', BL, DK, B, 11.5)
    tx(c, 'Sin segundo canal separado', 230, 534, DIM, 14, 0, 400, 'center')
  })

  // RIGHT HERO BAY: LSTM (Doble canal + Cinta transportadora Cell State + 3 Puertas)
  fade(c, pLstm, () => {
    rrect(c, 414, 160, 792, 428, 18, CARD, G, 2.2)
    tx(c, 'LSTM · DOBLE CANAL + CINTA TRANSPORTADORA (CELL STATE)', 442, 194, GL, 12.5)

    // UPPER CONVEYOR HIGHWAY: CELL STATE
    rrect(c, 442, 214, 736, 98, 14, BG_G, G, 2)
    tx(c, 'CELL STATE · CINTA TRANSPORTADORA SUPERIOR', 466, 240, GL, 11.5)
    line(c, 470, 276, 1152, 276, GL, 5.5)
    // Conveyor rollers underneath belt
    for (let i = 0; i < 9; i += 1) {
      dot(c, 496 + i * 78, 286, 4, 'rgba(110,231,183,0.45)')
    }

    // Glowing «no» capsule gliding intact along conveyor belt toward «comer»!
    const capX = lerp(584, 1044, pRide)
    rrect(c, capX - 66, 250, 132, 44, 22, G, WH, 2.2)
    tx(c, '«no» 100 %', capX, 278, DK, 15, 1, 700, 'center')
    dot(c, capX + 54, 272, 4 + amp * 2, WH, 10)

    // THREE ARTICULATED MECHANICAL GATES (y=336..452)
    const gates = [
      { n: '1 · OLVIDO', desc: 'Qué borro', x: 462, col: RL, bg: BG_R, t0: 0.60 },
      { n: '2 · ENTRADA', desc: 'Qué apunto', x: 702, col: Y, bg: BG_Y, t0: 0.68 },
      { n: '3 · SALIDA', desc: 'Qué uso ahora', x: 942, col: SL, bg: BG_S, t0: 0.76 },
    ]
    gates.forEach((gt, gi) => {
      const ga = eo(pr(cp, gt.t0, gt.t0 + 0.12))
      fade(c, Math.max(0.25, ga), () => {
        const cx = gt.x + 108
        rrect(c, gt.x, 344, 216, 104, 14, ga > 0.3 ? gt.bg : DK, ga > 0.3 ? gt.col : BD, 1.8)
        drawValve(c, gt.x + 36, 396, 17, (gi % 2 ? -1 : 1) * t * 1.6, gt.col)
        tx(c, gt.n, gt.x + 66, 384, gt.col, 12.5, 1, 700)
        tx(c, gt.desc, gt.x + 66, 414, WH, 16.5, 0, 500)
        // Pipe connecting gate up to cell state and down to hidden state
        if (gi === 1) arrow(c, cx, 344, cx, 314, pGates, Y, 2.6)
        else if (gi === 2) arrow(c, cx, 314, cx, 344, pGates, S, 2.6)
        else line(c, cx, 314, cx, 344, RL, 2, 1)
      })
    })

    // LOWER SHORT-TERM CHANNEL: HIDDEN STATE
    rrect(c, 442, 474, 736, 92, 14, DK, BD, 1.4)
    tx(c, 'HIDDEN STATE (CORTO PLAZO)', 466, 500, DIM, 11)
    rrect(c, 466, 514, 172, 38, 8, CARD, BD, 1.1)
    tx(c, 'El gato … Valencia', 552, 539, DIM, 14, 0, 400, 'center')
    rrect(c, 750, 514, 112, 38, 8, BG_G, GL, 1.8)
    tx(c, '«no»', 806, 539, WH, 16, 0, 500, 'center')
    arrow(c, 806, 512, 806, 452, pGates, Y, 2.2)
    rrect(c, 982, 514, 162, 38, 8, BG_S, S, 1.8)
    tx(c, '«comer» ✓', 1063, 539, WH, 16, 0, 500, 'center')
    arrow(c, 1050, 452, 1050, 512, pGates, S, 2.2)
  })

  pill(c, 640, 622, 'LAS PUERTAS DECIDEN QUÉ CONSERVAR · LA CINTA CELL STATE LLEVA «no» HASTA «comer»', GL, BG_G, G, 11.6)
}

// ============================================================================
// C16 — Seq2Seq Multi30K (EN → DE): Encoder LSTM + Teacher Forcing vs Inferencia
// ============================================================================
function drawC16(e: Curso2Env) {
  const { c, cp, t } = e
  beatHead(c, 'Seq2Seq en Multi30K:', 'traducir con Teacher Forcing')

  const pEnc = eo(pr(cp, 0.06, 0.34))
  const pTf = eo(pr(cp, 0.44, 0.70))
  const pInf = eo(pr(cp, 0.70, 0.92))

  // Left: ENCODER LSTM (Multi30K English)
  fade(c, pEnc, () => {
    rrect(c, 72, 174, 344, 410, 18, BG_B, B, 2)
    tx(c, 'ENCODER (LSTM)', 244, 212, BL, 13, 1, 700, 'center')
    tx(c, 'Lee toda la frase en inglés', 244, 246, WH, 18, 0, 500, 'center')

    const en = ['The', 'cat', 'sleeps']
    en.forEach((w, i) => {
      const y = 282 + i * 74
      drawExtrudedBlock(c, 118, y, 252, 54, DK, BL, 1.5)
      tx(c, w, 244, y + 35, WH, 22, 0, 500, 'center')
    })
    pill(c, 244, 526, 'MULTI30K · LONGITUD N', BL, DK, B, 11.5)
  })

  // Center context vector pipe
  fade(c, pEnc, () => {
    arrow(c, 420, 378, 496, 378, pEnc, S, 3.4)
    rrect(c, 426, 326, 66, 36, 8, BG_S, S, 1.6)
    tx(c, 'h_N', 459, 349, WH, 13, 1, 700, 'center')
  })

  // Top-right lane: ENTRENAMIENTO · TEACHER FORCING (Emerald)
  fade(c, pTf, () => {
    rrect(c, 506, 174, 700, 192, 18, BG_G, G, 2.2)
    tx(c, 'ENTRENAMIENTO · TEACHER FORCING (RUEDITAS DE BICI)', 534, 206, GL, 12)

    // Real reference rail above
    rrect(c, 742, 222, 140, 36, 8, G, WH, 1.8)
    tx(c, 'real: Katze ✓', 812, 245, DK, 12.5, 1, 700, 'center')

    const steps = ['<bos>', 'Die', 'Hund ✗', 'schläft ✓']
    steps.forEach((st, i) => {
      const sx = 534 + i * 166
      const isErr = i === 2
      drawExtrudedBlock(c, sx, 286, 136, 52, isErr ? BG_R : DK, isErr ? R : GL, isErr ? 2 : 1.5)
      tx(c, st, sx + 68, 318, isErr ? RL : WH, 16, i === 0 ? 1 : 0, 500, 'center')
      if (i < 2) arrow(c, sx + 138, 312, sx + 162, 312, pTf, GL, 2.2)
    })

    // Teacher Forcing guide arrow overriding «Hund ✗» with real «Katze ✓» into step 4!
    quadRibbon(c, 884, 244, 984, 250, 1068, 282, pTf, GL, 3.2, 0, t * 0.7)
    tx(c, 'evita bola de nieve', 1068, 224, GL, 11, 1, 700, 'center')
  })

  // Bottom-right lane: INFERENCIA · AUTORREGRESIVO (Orange dashed)
  fade(c, pInf, () => {
    rrect(c, 506, 392, 700, 192, 18, CARD, SL, 2, 1)
    tx(c, 'INFERENCIA · AUTORREGRESIVO SIN CHULETA (<bos> → <eos>)', 534, 424, SL, 12)

    const out = ['<bos>', 'Die', 'Katze', '<eos>']
    out.forEach((w, i) => {
      const sx = 534 + i * 166
      drawExtrudedBlock(c, sx, 450, 136, 50, DK, i === 0 || i === 3 ? SL : S, 1.8)
      tx(c, w, sx + 68, 481, WH, 16.5, i === 0 || i === 3 ? 1 : 0, 500, 'center')
      if (i < 3) {
        // Autoregressive feedback loop arc cleanly above bottom caption
        quadRibbon(c, sx + 106, 504, sx + 150, 538, sx + 186, 504, pInf, S, 2.4, 0, t * 0.65 + i * 0.25)
      }
    })
    tx(c, 'Genera alemán paso a paso realimentando sus propias salidas', 856, 566, DIM, 13.5, 0, 400, 'center')
  })

  pill(c, 640, 622, 'SEQ2SEQ ADMITE LONGITUDES DISTINTAS · TEACHER FORCING SOLO EN ENTRENAMIENTO', WH, DK, S, 11.8)
}

// ============================================================================
// C17 — El cuello de botella de Seq2Seq (40 palabras → 1 post-it) → Atención C03
// ============================================================================
function drawC17(e: Curso2Env) {
  const { c, cp, t, amp } = e
  beatHead(c, 'El cuello de botella:', '40 palabras en un solo post-it')

  const pFlow = eo(pr(cp, 0.06, 0.42))
  const pStress = eo(pr(cp, 0.36, 0.66))
  const pBreak = eo(pr(cp, 0.64, 0.90))

  // Left: Wide stream of 40 English words entering funnel
  fade(c, pFlow, () => {
    rrect(c, 72, 174, 344, 404, 18, BG_B, B, 1.8)
    tx(c, 'FRASE LARGA · 40 PALABRAS', 244, 210, BL, 12.5, 1, 700, 'center')
    tx(c, 'Sujeto, matices, negación…', 244, 240, PP, 16, 0, 400, 'center')

    // Dense 6×5 mosaic of glowing token chips streaming right
    for (let r = 0; r < 5; r += 1) {
      for (let col = 0; col < 6; col += 1) {
        const bx = 98 + col * 49 + Math.sin(t * 2 + r + col) * 2
        const by = 266 + r * 48
        rrect(c, bx, by, 40, 32, 6, (r + col) % 3 === 0 ? BG_S : DK, (r + col) % 3 === 0 ? S : BL, 1.3)
      }
    }
    tx(c, 'Todo debe comprimirse antes de traducir', 244, 544, DIM, 13.5, 0, 400, 'center')
  })

  // Center: Steep 2.5D Industrial Funnel crushing 40 tokens into 1 stressed Post-it!
  fade(c, pFlow, () => {
    c.save()
    c.beginPath()
    c.moveTo(426, 188)
    c.lineTo(576, 320)
    c.lineTo(576, 434)
    c.lineTo(426, 566)
    c.closePath()
    c.fillStyle = 'rgba(255,90,31,0.12)'
    c.fill()
    c.strokeStyle = S
    c.lineWidth = 2.4
    c.stroke()
    c.restore()

    // Lost detail sparks spilling outside bottleneck
    fade(c, pStress, () => {
      for (let i = 0; i < 6; i += 1) {
        const sp = ((t * 0.7 + i * 0.17) % 1)
        const sx = lerp(520, 566, sp)
        const sy = i % 2 === 0 ? lerp(258, 198, sp) : lerp(496, 558, sp)
        dot(c, sx, sy, 4 * (1 - sp * 0.4), RL, 8)
      }
      tx(c, 'detalles perdidos', 562, 204, RL, 11, 1, 700, 'center')
    })

    // Single glowing, vibrating Post-it vector box
    const jx = pStress > 0.2 ? Math.sin(t * 20) * 1.8 : 0
    rrect(c, 580 + jx, 304, 188, 146, 16, BG_S, S, 3)
    tx(c, 'CUELLO DE BOTELLA', 674 + jx, 336, RL, 11, 1, 700, 'center')
    tx(c, '1 VECTOR', 674 + jx, 378, WH, 26, 1, 700, 'center')
    tx(c, 'FIJO', 674 + jx, 408, WH, 24, 1, 700, 'center')
    pill(c, 674 + jx, 464, '40 PALABRAS → 1 POST-IT', RL, BG_R, R, 11)
  })

  // Right: Fracture rays bursting into Curso 03 · Atención!
  fade(c, pBreak, () => {
    arrow(c, 778, 377, 858, 377, pBreak, G, 3.6)
    rrect(c, 868, 174, 338, 404, 18, BG_G, GL, 2.4)
    pill(c, 1037, 202, 'EL SIGUIENTE SALTO', GL, DK, G, 11.5)
    tx(c, 'ATENCIÓN', 1037, 290, WH, 36, 0, 500, 'center')
    tx(c, 'Curso 03 · Transformers', 1037, 326, GL, 16, 1, 700, 'center')

    // Multi-word lookup arcs inside preview card
    const miniY = 420
    for (let i = 0; i < 4; i += 1) {
      const mx = 918 + i * 78
      rrect(c, mx - 24, miniY, 48, 34, 6, DK, GL, 1.4)
      quadRibbon(c, 1037, 506, (1037 + mx) / 2, 468, mx, miniY + 36, pBreak, i === 1 ? S : GL, i === 1 ? 2.8 : 1.6, 0, i === 1 ? t * 0.8 : undefined)
    }
    dot(c, 1037, 512, 8 + amp * 2, S, 14)
    tx(c, 'Consulta cada palabra original', 1037, 552, PP, 15, 0, 400, 'center')
  })

  pill(c, 640, 622, 'ROMPER EL VECTOR ÚNICO FIJO ES EXACTAMENTE LO QUE DISPARA LA ATENCIÓN → CURSO 03', GL, BG_G, G, 11.6)
}

// ============================================================================
// C18 — Texto libre y Perplejidad (exp(loss media) + abanico + 3 candados)
// ============================================================================
function drawC18(e: Curso2Env) {
  const { c, cp, amp } = e
  beatHead(c, 'Texto libre y Perplejidad:', 'entre cuántas opciones duda')

  const pPara = eo(pr(cp, 0.06, 0.34))
  const pDial = eo(pr(cp, 0.34, 0.68))
  const pLocks = eo(pr(cp, 0.70, 0.92))

  // Top equivalence strip: «el coche es rápido» ≈ «el automóvil es veloz»
  fade(c, pPara, () => {
    rrect(c, 72, 154, 464, 62, 14, BG_G, G, 1.6)
    tx(c, '«El coche es rápido»', 304, 193, WH, 22, 0, 500, 'center')
    pill(c, 640, 171, '≈ IGUAL DE VÁLIDAS', GL, DK, G, 11.5)
    rrect(c, 744, 154, 464, 62, 14, BG_G, G, 1.6)
    tx(c, '«El automóvil es veloz»', 976, 193, WH, 22, 0, 500, 'center')
  })

  // Centerpiece: Braun Perplexity Gauge + Contracting Candidate Fan Wheel
  fade(c, pDial, () => {
    // Left card: Braun dial Perplejidad = exp(loss media)
    rrect(c, 72, 236, 548, 252, 18, DK, BL, 1.8)
    tx(c, 'PERPLEJIDAD  =  exp(cross-entropy media)', 346, 268, BL, 12.5, 1, 700, 'center')

    const dialPct = lerp(0.86, 0.22, pDial)
    drawBraunGauge(c, 346, 398, 94, dialPct, dialPct < 0.4 ? G : Y)
    tx(c, dialPct < 0.4 ? 'BAJA ✓' : 'ALTA', 346, 438, dialPct < 0.4 ? GL : Y, 22, 1, 700, 'center')
    tx(c, 'MENOR = MENOS SORPRESA', 346, 468, WH, 12.5, 1, 700, 'center')

    // Right card: Probability candidate fan narrowing from 14 -> 2 bright rays!
    rrect(c, 660, 236, 548, 252, 18, CARD, G, 1.8)
    tx(c, '¿ENTRE CUÁNTAS PALABRAS DUDA POR TOKEN?', 934, 268, GL, 12, 1, 700, 'center')

    const fx = 934
    const fy = 434
    const rayCount = 13
    for (let i = 0; i < rayCount; i += 1) {
      const f = (i / (rayCount - 1)) - 0.5
      const ang = -Math.PI / 2 + f * Math.PI * 0.84
      const isCore = Math.abs(f) < 0.14
      const len = isCore ? 128 : lerp(116, 48, pDial)
      const col = isCore ? GL : `rgba(243,242,238,${lerp(0.32, 0.1, pDial).toFixed(2)})`
      line(c, fx, fy, fx + Math.cos(ang) * len, fy + Math.sin(ang) * len, col, isCore ? 3.4 : 1.5)
      if (isCore) dot(c, fx + Math.cos(ang) * len, fy + Math.sin(ang) * len, 5 + amp * 1.5, WH, 10)
    }
    dot(c, fx, fy, 7, S, 12)
    pill(c, 934, 448, '⚠ NO MIDE VERACIDAD DEL TEXTO', Y, BG_Y, Y, 11)
  })

  // Bottom 3 validity locks required to compare Perplexity honestly
  fade(c, pLocks, () => {
    const rules = [
      { t: '1 · MISMO TOKENIZADOR', d: 'Vocabulario idéntico', col: GL },
      { t: '2 · MISMOS DATOS', d: 'Exacto conjunto de test', col: BL },
      { t: '3 · SIN <pad>', d: 'ignore_index = PAD_IDX', col: SL },
    ]
    rules.forEach((rl, i) => {
      const rx = 72 + i * 388
      rrect(c, rx, 508, 360, 82, 14, DK, rl.col, 1.7)
      drawLock(c, rx + 36, 549, rl.col)
      tx(c, rl.t, rx + 68, 540, rl.col, 12.5, 1, 700)
      tx(c, rl.d, rx + 68, 568, PP, 14.5, 0, 400)
    })
  })

  pill(c, 640, 622, 'PERPLEJIDAD SOLO ES COMPARABLE CON MISMO TOKENIZADOR, MISMOS DATOS Y SIN <pad>', BL, BG_B, B, 11.6)
}

// ============================================================================
// C19 — Phase A: Precisión / Recall / F1 → Phase B: Tribunal BLEU · ROUGE · METEOR
// ============================================================================
function drawC19(e: Curso2Env) {
  const { c, cp, t } = e

  const pAOut = 1 - eo(pr(cp, 0.44, 0.49))
  const pBIn = eo(pr(cp, 0.48, 0.56))

  // PHASE A (0..0.48): «el gato duerme tranquilo» vs «el gato» -> Precisión 100%, Recall 50%, F1 balance!
  fade(c, pAOut, () => {
    beatHead(c, 'Referencia humana:', 'Precisión, Recall y F1')

    const refW = ['el', 'gato', 'duerme', 'tranquilo']
    const rx0 = 264
    const rw = 172
    const rgap = 20

    tx(c, 'REFERENCIA HUMANA (4 palabras)', 264, 174, BL, 12)
    refW.forEach((w, i) => {
      const x = rx0 + i * (rw + rgap)
      drawExtrudedBlock(c, x, 188, rw, 58, BG_B, B, 1.6)
      tx(c, w, x + rw / 2, 224, WH, 22, 0, 500, 'center')
    })

    tx(c, 'SALIDA DEL MODELO (2 palabras)', 264, 286, GL, 12)
    refW.forEach((w, i) => {
      const x = rx0 + i * (rw + rgap)
      if (i < 2) {
        drawExtrudedBlock(c, x, 300, rw, 58, BG_G, GL, 2)
        tx(c, `${w} ✓`, x + rw / 2, 336, WH, 22, 0, 500, 'center')
        line(c, x + rw / 2, 248, x + rw / 2, 298, GL, 2.2)
      } else {
        rrect(c, x, 300, rw, 58, 10, BG_R, RL, 1.6, 1)
        tx(c, 'falta ✗', x + rw / 2, 336, RL, 17, 1, 700, 'center')
      }
    })

    // Hydraulic columns for Precision 100%, Recall 50%, bridged by F1!
    const pBars = eo(pr(cp, 0.14, 0.36))
    rrect(c, 128, 396, 308, 184, 16, BG_G, G, 2)
    tx(c, 'PRECISIÓN  =  2 / 2', 282, 430, GL, 13, 1, 700, 'center')
    tx(c, '100 %', 282, 488, WH, 40, 1, 700, 'center')
    rrect(c, 160, 514, 244, 18, 9, DK)
    rrect(c, 160, 514, 244 * pBars, 18, 9, G)
    tx(c, 'Todo lo escrito estaba bien', 282, 560, PP, 14, 0, 400, 'center')

    rrect(c, 844, 396, 308, 184, 16, BG_Y, Y, 2)
    tx(c, 'RECALL  =  2 / 4', 998, 430, Y, 13, 1, 700, 'center')
    tx(c, '50 %', 998, 488, WH, 40, 1, 700, 'center')
    rrect(c, 876, 514, 244, 18, 9, DK)
    rrect(c, 876, 514, 122 * pBars, 18, 9, Y)
    tx(c, 'Se dejó media frase fuera', 998, 560, PP, 14, 0, 400, 'center')

    // Center F1 balance beam
    rrect(c, 488, 424, 304, 128, 16, DK, S, 2.2)
    tx(c, 'EQUILIBRIO · F1', 640, 462, SL, 13, 1, 700, 'center')
    tx(c, 'Impide trampas cortas', 640, 504, WH, 18, 0, 500, 'center')
    line(c, 436, 488, 486, 488, GL, 2.6)
    line(c, 794, 488, 844, 488, Y, 2.6)

    pill(c, 640, 622, 'PRECISIÓN (LO ACERTADO) × RECALL (LO CUBIERTO) → F1 LOS EQUILIBRA', WH, DK, S, 11.8)
  })

  // PHASE B (0.48..1.00): 3 Tribunal Podiums — BLEU · ROUGE · METEOR (clean at cp = 0.78..0.88!)
  fade(c, pBIn, () => {
    beatHead(c, 'Tres jueces clásicos:', 'BLEU, ROUGE y METEOR')

    const pBleu = eo(pr(cp, 0.50, 0.66))
    const pRouge = eo(pr(cp, 0.66, 0.80))
    const pMeteor = eo(pr(cp, 0.78, 0.92))

    // 1. BLEU (Traducción · Cobalt Blue)
    fade(c, Math.max(0.25, pBleu), () => {
      rrect(c, 72, 164, 356, 424, 18, BG_B, B, 2)
      pill(c, 250, 188, '01 · TRADUCCIÓN', BL, DK, B, 11.5)
      tx(c, 'BLEU', 250, 260, WH, 38, 1, 700, 'center')
      tx(c, 'Precisión de n-gramas (1 a 4)', 250, 294, BL, 15, 0, 500, 'center')

      // Visual blade slicing cheating repetition «gato gato gato»
      rrect(c, 100, 326, 300, 136, 12, DK, BD, 1.2)
      tx(c, 'RECORTA REPETICIONES TRAMPOSAS', 250, 352, DIM, 10, 1, 700, 'center')
      const reps = ['gato', 'gato', 'gato']
      reps.forEach((w, i) => {
        const rx = 118 + i * 92
        const cut = i > 0
        rrect(c, rx, 372, 80, 42, 8, cut ? BG_R : BG_G, cut ? R : G, 1.5)
        tx(c, w, rx + 40, 398, cut ? RL : WH, 15, 0, 500, 'center')
      })
      // Slicing shear line over duplicates
      line(c, 206, 366, 390, 420, R, 3)
      tx(c, '+ penaliza textos muy cortos', 250, 444, BL, 12, 1, 700, 'center')

      pill(c, 250, 518, 'FOCO: PRECISIÓN', BL, DK, B, 12)
    })

    // 2. ROUGE (Resúmenes · Signal Orange)
    fade(c, Math.max(0.25, pRouge), () => {
      rrect(c, 462, 164, 356, 424, 18, BG_S, S, 2)
      pill(c, 640, 188, '02 · RESÚMENES', SL, DK, S, 11.5)
      tx(c, 'ROUGE', 640, 260, WH, 38, 1, 700, 'center')
      tx(c, 'Prioriza cobertura (recall)', 640, 294, SL, 15, 0, 500, 'center')

      // 4 stacked translucent coverage plates: 1, 2, L, S
      const variants = [
        { k: 'ROUGE-1', d: 'Palabras sueltas' },
        { k: 'ROUGE-2', d: 'Pares seguidos' },
        { k: 'ROUGE-L', d: 'Secuencia más larga' },
        { k: 'ROUGE-S', d: 'Pares con saltos' },
      ]
      variants.forEach((v, i) => {
        const vy = 322 + i * 44
        rrect(c, 492, vy, 296, 36, 8, DK, i === 2 ? S : SL, i === 2 ? 1.8 : 1.2)
        tx(c, v.k, 510, vy + 23, SL, 12, 1, 700)
        tx(c, v.d, 616, vy + 23, PP, 13.5, 0, 400)
      })

      pill(c, 640, 518, 'FOCO: COBERTURA', SL, DK, S, 12)
    })

    // 3. METEOR (Sinónimos y raíces · Emerald)
    fade(c, Math.max(0.25, pMeteor), () => {
      rrect(c, 852, 164, 356, 424, 18, BG_G, G, 2)
      pill(c, 1030, 188, '03 · ALINEACIÓN', GL, DK, G, 11.5)
      tx(c, 'METEOR', 1030, 260, WH, 38, 1, 700, 'center')
      tx(c, 'Sinónimos, raíces y orden', 1030, 294, GL, 15, 0, 500, 'center')

      rrect(c, 880, 326, 300, 136, 12, DK, BD, 1.2)
      // Elastic emerald bridges connecting roots & synonyms
      rrect(c, 896, 344, 110, 36, 8, BG_G, GL, 1.4)
      tx(c, 'correr', 951, 368, WH, 15, 0, 500, 'center')
      rrect(c, 1054, 344, 110, 36, 8, BG_G, GL, 1.4)
      tx(c, 'corriendo', 1109, 368, WH, 15, 0, 500, 'center')
      quadRibbon(c, 1008, 362, 1030, 340, 1052, 362, pMeteor, GL, 2.4, 0, t * 0.6)

      rrect(c, 896, 404, 110, 36, 8, BG_B, BL, 1.4)
      tx(c, 'rápido', 951, 428, WH, 15, 0, 500, 'center')
      rrect(c, 1054, 404, 110, 36, 8, BG_B, BL, 1.4)
      tx(c, 'veloz', 1109, 428, WH, 15, 0, 500, 'center')
      quadRibbon(c, 1008, 422, 1030, 444, 1052, 422, pMeteor, BL, 2.4, 0, t * 0.6 + 0.5)

      pill(c, 1030, 518, 'FOCO: SINÓNIMOS + RAÍCES', GL, DK, G, 11.5)
    })

    pill(c, 640, 622, 'TRES BRÚJULAS COMPLEMENTARIAS PARA COMPARAR EXPERIMENTOS FRENTE A REFERENCIAS', WH, DK, BD, 11.6)
  })
}

// ============================================================================
// C20 — Trampa de la negación (balanza volcada por «NO») + Puente doble al Curso 03
// ============================================================================
function drawC20(e: Curso2Env) {
  const { c, cp, amp } = e
  beatHead(c, 'La trampa de la negación:', 'brújula  ≠  verdad')

  const pMatch = eo(pr(cp, 0.08, 0.36))
  const pTilt = eio(pr(cp, 0.34, 0.62))
  const pRule = eo(pr(cp, 0.56, 0.74))
  const pBridge = eo(pr(cp, 0.74, 0.92))

  // Top deceptive automated score bar (BLEU / ROUGE sky-high in false green!)
  fade(c, pMatch, () => {
    rrect(c, 224, 150, 832, 50, 14, DK, G, 1.6)
    tx(c, 'BLEU / ROUGE AUTOMÁTICO:', 256, 181, GL, 12.5, 1, 700)
    rrect(c, 474, 165, 316, 20, 10, CARD)
    rrect(c, 474, 165, 286 * pMatch, 20, 10, G)
    tx(c, 'ALTÍSIMO (4/5 n-gramas iguales)', 806, 181, GL, 12, 1, 700)
  })

  // Centerpiece: Mechanical 2.5D Balance Scale tipped violently by the heavy red «NO» block!
  const pivotX = 640
  const pivotY = 382
  const tiltAng = lerp(0, 0.11, pTilt) // tips cleanly down to the right with air above verdict pill

  // Pedestal fulcrum triangle
  c.save()
  c.beginPath()
  c.moveTo(pivotX - 34, 434)
  c.lineTo(pivotX + 34, 434)
  c.lineTo(pivotX, pivotY)
  c.closePath()
  c.fillStyle = CARD
  c.fill()
  c.strokeStyle = BD
  c.lineWidth = 2
  c.stroke()
  c.restore()

  // Rotating balance beam
  const halfSpan = 354
  const lx = pivotX - Math.cos(tiltAng) * halfSpan
  const ly = pivotY - Math.sin(tiltAng) * halfSpan
  const rx = pivotX + Math.cos(tiltAng) * halfSpan
  const ry = pivotY + Math.sin(tiltAng) * halfSpan
  line(c, lx, ly, rx, ry, pTilt > 0.3 ? RL : WH, 5)
  dot(c, pivotX, pivotY, 8, S, 12)

  // Left pan card: «El paciente tiene fiebre» (Emerald)
  rrect(c, lx - 208, ly - 104, 416, 96, 16, BG_G, G, 2)
  tx(c, 'REFERENCIA REAL', lx, ly - 74, GL, 11, 1, 700, 'center')
  tx(c, '«El paciente tiene fiebre»', lx, ly - 36, WH, 24, 0, 500, 'center')

  // Right pan card: «El paciente [NO] tiene fiebre» — 3 aligned segments so ZERO overlap!
  rrect(c, rx - 216, ry - 104, 432, 96, 16, BG_R, R, 2.2)
  tx(c, 'SALIDA DEL MODELO', rx, ry - 74, RL, 11, 1, 700, 'center')
  tx(c, '«El paciente', rx - 40, ry - 36, WH, 23, 0, 500, 'right')
  tx(c, 'tiene fiebre»', rx + 36, ry - 36, WH, 23, 0, 500, 'left')

  // Heavy glowing red 3D prism block «NO» dropping cleanly into the 76px center gap!
  const noY = lerp(218, ry - 62, pTilt)
  rrect(c, rx - 29, noY, 54, 36, 8, R, WH, 2.2)
  tx(c, 'NO', rx - 2, noY + 25, WH, 19, 1, 700, 'center')
  dot(c, rx - 2, noY + 18, 4 + amp * 2, RL, 14)

  // Verdict badge directly below fulcrum
  fade(c, pRule, () => {
    pill(c, 640, 454, '✗ SENTIDO 180° OPUESTO · LAS MÉTRICAS JAMÁS SUSTITUYEN LEER SALIDAS REALES', RL, BG_R, R, 11.8)
  })

  // Bottom twin-portal handoff closing Curso 02 -> Curso 03!
  fade(c, pBridge, () => {
    rrect(c, 72, 504, 356, 94, 16, BG_S, S, 1.8)
    tx(c, 'MURO 1 · LISTO PARA ROMPER', 250, 534, SL, 11, 1, 700, 'center')
    tx(c, 'Vector estático de «banco»', 250, 568, WH, 19, 0, 500, 'center')

    arrow(c, 434, 551, 476, 551, pBridge, GL, 2.8)

    rrect(c, 484, 504, 312, 94, 16, BG_G, GL, 2.4)
    tx(c, 'SIGUIENTE PARADA', 640, 534, GL, 11.5, 1, 700, 'center')
    tx(c, 'CURSO 03 · ATENCIÓN', 640, 568, WH, 20, 1, 700, 'center')

    arrow(c, 846, 551, 804, 551, pBridge, GL, 2.8)

    rrect(c, 852, 504, 356, 94, 16, BG_B, B, 1.8)
    tx(c, 'MURO 2 · LISTO PARA ROMPER', 1030, 534, BL, 11, 1, 700, 'center')
    tx(c, 'Post-it único de Seq2Seq', 1030, 568, WH, 19, 0, 500, 'center')
  })

  pill(c, 640, 622, 'FIN DEL CURSO 02 · SIGNIFICADO, MOTOR PYTORCH, MEMORIA Y MÉTRICAS DOMINADOS', GL, BG_G, G, 11.8)
}

const CUE_RENDERERS: ReadonlyArray<(e: Curso2Env) => void> = [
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

export function renderCurso2(e: Curso2Env) {
  const fn = CUE_RENDERERS[e.ci] ?? drawC01
  fn(e)
}
