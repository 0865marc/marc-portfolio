// Bespoke high-craft Canvas 2.5D renderer for /genai/curso-4/
// 6 scenes · 20 single-focus cues synchronized to measured ElevenLabs RMS pauses.

export type Curso4Env = {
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
      const u = (((sparkPhase + s * 0.5) % 1) + 1) % 1 * k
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

// Rotating precision gear for PyTorch mechanical engine & tokenizer interlock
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

// 3D book volume (encyclopedia)
function drawBook3D(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, depth: number, col: string, fill: string, label: string, sub: string) {
  c.save()
  // Right pages edge
  c.beginPath()
  c.moveTo(x + w, y)
  c.lineTo(x + w + depth, y - depth * 0.55)
  c.lineTo(x + w + depth, y + h - depth * 0.55)
  c.lineTo(x + w, y + h)
  c.closePath()
  c.fillStyle = 'rgba(243,242,238,0.14)'
  c.fill()
  c.strokeStyle = BD
  c.lineWidth = 1.2
  c.stroke()
  // Top pages edge
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x + depth, y - depth * 0.55)
  c.lineTo(x + w + depth, y - depth * 0.55)
  c.lineTo(x + w, y)
  c.closePath()
  c.fillStyle = 'rgba(243,242,238,0.1)'
  c.fill()
  c.strokeStyle = BD
  c.stroke()
  // Cover front
  rrect(c, x, y, w, h, 8, fill, col, 2)
  // Spine rib
  line(c, x + 16, y + 8, x + 16, y + h - 8, col, 1.5)
  tx(c, label, x + w / 2 + 6, y + h * 0.46, WH, 16, 1, 700, 'center')
  if (sub) tx(c, sub, x + w / 2 + 6, y + h * 0.62, col, 11.5, 1, 700, 'center')
  c.restore()
}

// ============================================================================
// C01 — Transfer Learning: el periodista y el ciclo de vida de 3 fases (+ continuo)
// ============================================================================
function drawC01(e: Curso4Env) {
  const { c, cp, amp } = e
  beatHead(c, 'Transfer Learning:', 'contratar a quien ya sabe leer')

  const pPhases = eo(pr(cp, 0.34, 0.58))
  const pCont = eo(pr(cp, 0.54, 0.72))
  const pFT = eo(pr(cp, 0.66, 0.82))
  const pInf = eo(pr(cp, 0.78, 0.92))

  // Top journalist motivation strip
  rrect(c, 80, 154, 1120, 74, 14, CARD, BD, 1.3)
  tx(c, 'MISIÓN: CLASIFICAR CRÍTICAS DE CINE', 106, 182, SL, 11.5)
  tx(c, '«Me encantó la película»', 106, 210, WH, 19, 0, 500)
  tx(c, '✗ Enseñar el abecedario desde cero (millones $)', 454, 198, RL, 14.5, 0, 400)
  tx(c, '✓ Contratar a un periodista formado', 862, 198, GL, 15.5, 0, 600)

  // 3 main lifecycle stations across the middle
  const stY = 276
  const stH = 166
  // Station 1: Preentrenamiento
  fade(c, eo(pr(cp, 0.14, 0.38)), () => {
    rrect(c, 80, stY, 326, stH, 16, BG_B, BL, 1.8)
    tx(c, '1 · PREENTRENAMIENTO', 104, stY + 32, BL, 12)
    tx(c, 'Educación general', 104, stY + 64, WH, 20, 0, 500)
    tx(c, 'Millones de textos sin etiquetas', 104, stY + 94, DIM, 14, 0, 400)
    tx(c, '(siguiente token o MLM)', 104, stY + 116, DIM, 13.5, 0, 400)
    pill(c, 243, stY + 128, 'CAMBIA PESOS (DESDE CERO)', BL, DK, B, 10.5)
  })

  // Arrow 1 -> 2
  fade(c, pFT, () => arrow(c, 408, stY + 83, 466, stY + 83, pFT, SL, 2.8))

  // Station 2: Fine-Tuning
  fade(c, pFT, () => {
    rrect(c, 472, stY, 336, stH, 16, BG_S, S, 2.2)
    tx(c, '2 · FINE-TUNING', 496, stY + 32, SL, 12)
    tx(c, 'Especializar en tu tarea', 496, stY + 64, WH, 20, 0, 500)
    tx(c, 'Miles de ejemplos etiquetados', 496, stY + 94, PP, 14, 0, 400)
    tx(c, '(clasificar, responder, extraer)', 496, stY + 116, DIM, 13.5, 0, 400)
    pill(c, 640, stY + 128, 'AJUSTA PESOS YA BUENOS', SL, DK, S, 10.5)
  })

  // Arrow 2 -> 3
  fade(c, pInf, () => arrow(c, 810, stY + 83, 868, stY + 83, pInf, GL, 2.8))

  // Station 3: Inferencia
  fade(c, pInf, () => {
    rrect(c, 874, stY, 326, stH, 16, BG_G, GL, 2)
    drawLock(c, 1170, stY + 28, GL)
    tx(c, '3 · INFERENCIA', 898, stY + 32, GL, 12)
    tx(c, 'Usar en producción', 898, stY + 64, WH, 20, 0, 500)
    tx(c, 'Milisegundos / segundos', 898, stY + 94, PP, 14, 0, 400)
    tx(c, '→ «POSITIVA»', 898, stY + 116, GL, 14.5, 1, 700)
    pill(c, 1037, stY + 128, 'SOLO LECTURA · 0 CAMBIOS', GL, DK, G, 10.5)
  })

  // Optional domain branch underneath (Preentrenamiento continuo)
  fade(c, pCont, () => {
    // Route dashed branch cleanly from Card 1 bottom into LEFT edge of optional box, and TOP of box up into Card 2
    quadRibbon(c, 243, stY + stH + 4, 243, 536, 332, 536, pCont, GL, 2.4, 1)
    arrow(c, 640, 486, 640, stY + stH + 6, pCont, GL, 2.4, 1)
    rrect(c, 336, 488, 540, 96, 14, CARD, GL, 1.5, 1)
    tx(c, 'PASO OPCIONAL · PREENTRENAMIENTO CONTINUO', 360, 518, GL, 11.5)
    tx(c, 'Textos de tu sector sin etiquetas (medicina, derecho…)', 360, 546, WH, 16, 0, 500)
    tx(c, 'Gana vocabulario de dominio antes del fine-tuning', 360, 570, DIM, 13.5, 0, 400)
  })

  // Traveling voice-reactive dot on active station
  const activeX = pInf > 0.5 ? 1037 : pFT > 0.5 ? 640 : 243
  fade(c, pPhases, () => dot(c, activeX, stY - 12, 6 + amp * 2.5, pInf > 0.5 ? GL : S, 14))

  pill(c, 640, 622, 'TRANSFER LEARNING · APROVECHA UN MODELO PREENTRENADO EN VEZ DE PARTIR DE CERO', WH, DK, BD, 11.8)
}

// ============================================================================
// C02 — PyTorch (motor mecánico abajo) + Hugging Face (4 librerías arriba)
// ============================================================================
function drawC02(e: Curso4Env) {
  const { c, cp, t } = e
  beatHead(c, 'PyTorch + Hugging Face:', 'no son rivales, van apilados')

  const pMotor = eo(pr(cp, 0.24, 0.44))
  const pHF = eo(pr(cp, 0.48, 0.88))

  // TOP DECK: 4 Hugging Face modular tool drawers
  rrect(c, 80, 156, 1120, 232, 18, CARD, BL, 1.6)
  tx(c, 'HUGGING FACE · CAJA DE HERRAMIENTAS Y TIENDA DE MODELOS (ENCIMA)', 106, 188, BL, 12)

  const libs = [
    { name: 'transformers', sub: 'Modelos y Trainer', desc: 'BERT, DistilBERT, GPT-2, OPT, T5 y tokenizadores', col: S, bg: BG_S, t0: 0.52 },
    { name: 'datasets', sub: 'Datos eficientes', desc: 'Descarga, filtra y divide sin ahogar la RAM', col: B, bg: BG_B, t0: 0.62 },
    { name: 'peft', sub: 'Ajuste ligero', desc: 'LoRA, QLoRA, Adapters y Soft Prompts', col: G, bg: BG_G, t0: 0.72 },
    { name: 'trl', sub: 'Alineamiento', desc: 'SFTTrainer, RewardTrainer, PPO y DPO', col: Y, bg: BG_Y, t0: 0.8 },
  ]

  libs.forEach((lib, i) => {
    const a = eo(pr(cp, lib.t0, lib.t0 + 0.12))
    const lx = 104 + i * 272
    fade(c, Math.max(0.18, a), () => {
      rrect(c, lx, 212, 254, 152, 14, a > 0.3 ? lib.bg : DK, a > 0.3 ? lib.col : BD, a > 0.3 ? 2 : 1.2)
      tx(c, lib.name, lx + 18, 246, WH, 19, 1, 700)
      tx(c, lib.sub, lx + 18, 272, lib.col, 13.5, 0, 500)
      line(c, lx + 18, 288, lx + 236, 288, BD, 1)
      // Wrap description into 2 clean lines
      const words = lib.desc.split(' ')
      const mid = Math.ceil(words.length / 2)
      tx(c, words.slice(0, mid).join(' '), lx + 18, 316, PP, 13.5, 0, 400)
      tx(c, words.slice(mid).join(' '), lx + 18, 338, DIM, 13.5, 0, 400)
    })
    // Vertical drive shaft down into PyTorch engine
    fade(c, pHF, () => {
      line(c, lx + 127, 366, lx + 127, 424, lib.col, 2.2, 1)
      dot(c, lx + 127, 424, 4.5, lib.col)
    })
  })

  // BOTTOM DECK: Live Rotating PyTorch Mechanical Engine!
  fade(c, pMotor, () => {
    rrect(c, 80, 426, 1120, 162, 18, 'rgba(255,90,31,0.08)', S, 2)
    tx(c, 'PYTORCH · MOTOR BASE Y TALLER DE CÁLCULO (DEBAJO)', 106, 458, SL, 12.5)

    // 3 intermeshing rotating gears on left half
    drawGear(c, 224, 520, 34, 10, t * 1.1, SL, BG_S)
    drawGear(c, 302, 520, 26, 8, -t * 1.37 + 0.3, BL, BG_B)
    drawGear(c, 368, 520, 22, 8, t * 1.62, GL, BG_G)

    // Engine component readouts on right half
    const parts = [
      { k: 'Tensores + GPU', d: 'cálculo matricial', x: 460 },
      { k: 'backward()', d: 'gradientes automáticos', x: 706 },
      { k: 'Optimizadores', d: 'actualización de pesos', x: 966 },
    ]
    parts.forEach(pt => {
      rrect(c, pt.x, 480, 210, 82, 12, DK, BD, 1.4)
      tx(c, pt.k, pt.x + 105, 514, WH, 16, 1, 700, 'center')
      tx(c, pt.d, pt.x + 105, 540, DIM, 13, 0, 400, 'center')
    })
  })

  pill(c, 640, 622, 'CARGAS MODELOS CON HUGGING FACE Y ENTRENAS SOBRE EL MOTOR DE PYTORCH', GL, BG_G, G, 12)
}

// ============================================================================
// C03 — pipeline en 3 líneas (5 tareas) → trampa del SPAM (confianza ≠ verdad)
// ============================================================================
function drawC03(e: Curso4Env) {
  const { c, cp, t } = e
  beatHead(c, 'Pipeline y la trampa del spam:', 'confianza no es verdad')

  const pPipeOut = 1 - eo(pr(cp, 0.38, 0.46))
  const pSpam = eo(pr(cp, 0.45, 0.56))
  const pGauge = eo(pr(cp, 0.56, 0.76))
  const pHole = eo(pr(cp, 0.72, 0.88))

  // PHASE A (cp 0..0.44): 5 specialist pipelines in 3 lines
  fade(c, pPipeOut, () => {
    rrect(c, 160, 164, 960, 84, 14, CARD, BL, 1.6)
    tx(c, 'PIPELINE EN 3 LÍNEAS:  Texto  →  Tokenizador  →  Modelo  →  Respuesta legible', 640, 214, WH, 18, 1, 700, 'center')

    const tasks = [
      { m: 'DistilBERT', t: 'Sentimiento', ex: 'Positivo / Negativo', col: S },
      { m: 'GPT-2', t: 'Continuar', ex: 'Genera texto', col: B },
      { m: 'Detector', t: 'Idioma', ex: 'ES / EN / FR', col: G },
      { m: 'T5', t: 'Traducción', ex: 'EN → DE', col: Y },
      { m: 'BERT', t: 'Rellenar', ex: 'Hueco [MASK]', col: SL },
    ]
    tasks.forEach((tk, i) => {
      const tx0 = 86 + i * 228
      const active = Math.floor(cp * 12) % 5 === i
      rrect(c, tx0, 290, 212, 232, 16, active ? BG_S : CARD, active ? tk.col : BD, active ? 2.2 : 1.4)
      tx(c, `ESPECIALISTA ${i + 1}`, tx0 + 106, 326, tk.col, 11, 1, 700, 'center')
      tx(c, tk.m, tx0 + 106, 372, WH, 22, 0, 600, 'center')
      pill(c, tx0 + 106, 400, tk.t, tk.col, DK, tk.col, 11.5)
      tx(c, tk.ex, tx0 + 106, 476, DIM, 14, 0, 400, 'center')
    })
  })

  // PHASE B (cp 0.45..1.0): Golden SPAM envelope enters DistilBERT sentiment classifier!
  fade(c, pSpam, () => {
    // Left: Golden Spam Envelope
    rrect(c, 80, 206, 316, 178, 16, BG_Y, Y, 2)
    tx(c, 'MENSAJE ENTRANTE (SPAM)', 238, 238, Y, 11.5, 1, 700, 'center')
    tx(c, '«¡Enhorabuena! Has', 238, 286, WH, 20, 0, 500, 'center')
    tx(c, 'ganado un premio!»', 238, 314, WH, 20, 0, 500, 'center')
    pill(c, 238, 338, 'TU PREGUNTA: ¿ES SPAM?', RL, BG_R, R, 11.5)

    arrow(c, 398, 294, 466, 294, pSpam, Y, 2.8)

    // Center: DistilBERT Sentiment Machine + Braun Confidence Gauge
    rrect(c, 472, 172, 344, 396, 18, CARD, BL, 1.8)
    tx(c, 'DISTILBERT · SENTIMIENTO', 644, 206, BL, 12.5, 1, 700, 'center')

    // Braun semicircular confidence gauge
    const gcx = 644
    const gcy = 342
    const gr = 104
    c.save()
    c.lineWidth = 14
    c.lineCap = 'round'
    c.strokeStyle = 'rgba(243,242,238,0.12)'
    c.beginPath()
    c.arc(gcx, gcy, gr, Math.PI, Math.PI * 2)
    c.stroke()
    const fillEnd = Math.PI + Math.PI * 0.91 * pGauge
    c.strokeStyle = S
    c.beginPath()
    c.arc(gcx, gcy, gr, Math.PI, fillEnd)
    c.stroke()
    // Needle
    const nx = gcx + Math.cos(fillEnd) * (gr - 16)
    const ny = gcy + Math.sin(fillEnd) * (gr - 16)
    line(c, gcx, gcy, nx, ny, WH, 3.2)
    dot(c, gcx, gcy, 7, SL, 10)
    c.restore()

    tx(c, 'CONFIANZA ALTA', gcx, gcy + 34, SL, 13, 1, 700, 'center')
    tx(c, 'softmax → «POSITIVO»', gcx, gcy + 62, WH, 19, 1, 700, 'center')
    tx(c, 'Solo conoce tono emocional,', gcx, gcy + 106, DIM, 14, 0, 400, 'center')
    tx(c, 'no sabe qué es correo basura.', gcx, gcy + 128, DIM, 14, 0, 400, 'center')

    // Right: Available output chutes vs MISSING Spam chute!
    arrow(c, 818, 294, 876, 294, pGauge, SL, 2.6)
    rrect(c, 882, 172, 318, 396, 18, CARD, BD, 1.5)
    tx(c, 'SALIDAS QUE EXISTEN EN EL MODELO', 1041, 206, DIM, 11, 1, 700, 'center')

    rrect(c, 912, 236, 258, 72, 12, BG_S, S, 2.2)
    tx(c, '✓ POSITIVO', 1041, 278, WH, 20, 1, 700, 'center')

    rrect(c, 912, 326, 258, 66, 12, DK, BD, 1.2)
    tx(c, 'NEGATIVO', 1041, 366, DIM, 18, 1, 700, 'center')

    // Missing hollow red SPAM slot!
    fade(c, pHole, () => {
      const pulse = 0.65 + 0.35 * Math.sin(t * 5)
      rrect(c, 912, 422, 258, 114, 14, BG_R, R, 2.2, 1)
      tx(c, '✗  ¿SPAM?', 1041, 466, RL, 22, 1, 700, 'center')
      tx(c, 'NO EXISTE ESTA SALIDA', 1041, 502, `rgba(252,165,165,${pulse.toFixed(2)})`, 12, 1, 700, 'center')
    })

    pill(c, 640, 622, 'UN MODELO SOLO RESPONDE LA PREGUNTA PARA LA QUE FUE ENTRENADO · SOFTMAX ≠ VERDAD', RL, BG_R, R, 11.5)
  })
}

// ============================================================================
// C04 — from_config vs from_pretrained + WikiText (autosupervisado) vs SNLI (supervisado)
// ============================================================================
function drawC04(e: Curso4Env) {
  const { c, cp, t } = e
  beatHead(c, 'Carga y datos:', 'from_config vs from_pretrained')

  const pLoaded = eo(pr(cp, 0.32, 0.56))
  const pData = eo(pr(cp, 0.62, 0.88))

  // Top Left: BertForMaskedLM(config) — empty random noise shell
  rrect(c, 80, 158, 536, 266, 18, BG_R, RL, 1.6)
  tx(c, '✗  BertForMaskedLM(config)', 108, 192, RL, 14.5)
  tx(c, 'Solo el plano de la biblioteca (pesos aleatorios)', 108, 220, PP, 15.5, 0, 400)

  // Random vibrating noise grid
  rrect(c, 108, 242, 480, 118, 12, DK, 'rgba(239,68,68,0.4)', 1.3, 1)
  for (let r = 0; r < 3; r += 1) {
    for (let col = 0; col < 10; col += 1) {
      const jx = Math.sin(t * 9 + r * 3.1 + col * 1.7) * 4
      const jy = Math.cos(t * 8 + col * 2.3 + r) * 3
      dot(c, 144 + col * 44 + jx, 268 + r * 32 + jy, 4.5, RL)
    }
  }
  tx(c, 'No sabe leer todavía · arquitectura vacía', 348, 396, RL, 13, 1, 700, 'center')

  // Top Right: .from_pretrained("bert-base-uncased") + interlocking tokenizer gear
  fade(c, pLoaded, () => {
    rrect(c, 664, 158, 536, 266, 18, BG_G, GL, 2)
    tx(c, '✓  .from_pretrained("bert-base-uncased")', 692, 192, GL, 14)
    tx(c, 'Biblioteca llena de libros (pesos ya entrenados)', 692, 220, WH, 15.5, 0, 500)

    // Structured glowing shelves + meshing tokenizer gear
    rrect(c, 692, 242, 310, 118, 12, DK, GL, 1.5)
    for (let r = 0; r < 3; r += 1) {
      rrect(c, 712, 258 + r * 32, 270, 18, 5, 'rgba(16,185,129,0.28)', GL, 1)
    }
    drawGear(c, 1084, 300, 32, 10, t * 0.9, BL, BG_B)
    tx(c, 'Tokenizador', 1084, 354, BL, 11, 1, 700, 'center')
    line(c, 1002, 300, 1044, 300, GL, 2.4)
    tx(c, 'Pesos entrenados + tokenizador casado con sus embeddings', 932, 396, GL, 12, 1, 700, 'center')
  })

  // Bottom Contrast Band: WikiText MLM 15 % vs SNLI
  fade(c, pData, () => {
    rrect(c, 80, 456, 536, 134, 16, CARD, BL, 1.6)
    tx(c, 'WIKITEXT · MLM 15 %', 108, 488, BL, 12.5)
    pill(c, 496, 468, 'AUTOSUPERVISADO', BL, BG_B, B, 11)
    tx(c, '«La película fue [MASK]» → el propio texto trae la respuesta', 108, 526, PP, 15, 0, 400)
    tx(c, 'DataCollatorForLanguageModeling · 0 etiquetas manuales', 108, 560, DIM, 12.5)

    rrect(c, 664, 456, 536, 134, 16, CARD, SL, 1.6)
    tx(c, 'SNLI · PARES DE FRASES', 692, 488, SL, 12.5)
    pill(c, 1094, 468, 'SUPERVISADO', SL, BG_S, S, 11)
    tx(c, 'Etiquetas humanas: Implicación · Contradicción · Neutro', 692, 526, WH, 15, 0, 500)
    tx(c, 'Requiere anotación humana explícita para cada par', 692, 560, DIM, 12.5)
  })

  pill(c, 640, 622, 'CARGA PESOS CON .from_pretrained() Y EMPAREJA SIEMPRE SU TOKENIZADOR', WH, DK, BD, 12)
}

// ============================================================================
// C05 — Cirugía de cabeza: AG News (4) → IMDB (2) en PyTorch & BERT → Yelp (5 estrellas 0..4) en HF
// ============================================================================
function drawC05(e: Curso4Env) {
  const { c, cp } = e
  beatHead(c, 'Cirugía de cabeza:', 'mismo cuerpo, nueva última capa')

  const pSwap = eio(pr(cp, 0.24, 0.54))
  const pYelp = eo(pr(cp, 0.58, 0.86))

  // LEFT BAY: PyTorch AG News (4) -> IMDB (2)
  rrect(c, 76, 162, 540, 428, 18, CARD, BL, 1.6)
  tx(c, 'LAB PYTORCH · AG NEWS (4) → IMDB (2)', 104, 196, BL, 12)

  // Conserved Transformer Body
  rrect(c, 106, 266, 204, 240, 16, BG_B, B, 2)
  tx(c, 'CUERPO', 208, 366, WH, 18, 1, 700, 'center')
  tx(c, 'TRANSFORMER', 208, 392, BL, 15, 1, 700, 'center')
  pill(c, 208, 426, 'SE CONSERVA', GL, BG_G, G, 11)

  // Old 4-class AG News head sliding upward and fading
  const oldY = lerp(318, 224, pSwap)
  fade(c, 1 - pSwap * 0.68, () => {
    rrect(c, 364, oldY, 220, 96, 12, DK, BD, 1.3, 1)
    tx(c, 'ANTIGUA: AG NEWS (4)', 474, oldY + 32, DIM, 11, 1, 700, 'center')
    tx(c, 'Mundo · Dep · Neg · Tech', 474, oldY + 62, FAIN, 12.5, 0, 400, 'center')
  })

  // New 2-class IMDB head snapping cleanly into the socket!
  const newX = lerp(430, 364, pSwap)
  fade(c, cl(pSwap * 1.4), () => {
    arrow(c, 312, 412, newX - 4, 412, pSwap, S, 3)
    rrect(c, newX, 356, 224, 118, 14, BG_S, S, 2.2)
    tx(c, 'NUEVA CABEZA · IMDB', newX + 112, 386, SL, 11.5, 1, 700, 'center')
    rrect(c, newX + 16, 404, 90, 48, 8, BG_G, GL, 1.5)
    tx(c, 'Positiva', newX + 61, 434, WH, 14.5, 0, 500, 'center')
    rrect(c, newX + 118, 404, 90, 48, 8, BG_R, RL, 1.5)
    tx(c, 'Negativa', newX + 163, 434, WH, 14.5, 0, 500, 'center')
  })

  // RIGHT BAY: Hugging Face BERT -> Yelp (5 estrellas, índices 0..4)
  fade(c, pYelp, () => {
    rrect(c, 664, 162, 540, 428, 18, CARD, S, 1.6)
    tx(c, 'LAB HUGGING FACE · BERT → YELP (num_labels=5)', 692, 196, SL, 12)

    // BERT Body
    rrect(c, 694, 266, 174, 240, 16, BG_B, B, 2)
    tx(c, 'BERT', 781, 370, WH, 22, 1, 700, 'center')
    tx(c, 'preentrenado', 781, 398, BL, 13, 0, 400, 'center')

    // 5 fanned star medallions mapped 0..4
    const stars = ['★', '★★', '★★★', '★★★★', '★★★★★']
    stars.forEach((st, i) => {
      const sy = 242 + i * 62
      quadRibbon(c, 870, 386, 916, sy + 20, 944, sy + 20, pYelp, i === 4 ? GL : SL, 2)
      rrect(c, 948, sy, 228, 44, 10, i === 4 ? BG_G : DK, i === 4 ? GL : BD, i === 4 ? 1.8 : 1.2)
      tx(c, `idx ${i}`, 984, sy + 27, BL, 12, 1, 700, 'center')
      tx(c, st, 1096, sy + 28, i === 4 ? GL : Y, 17, 0, 500, 'center')
    })
  })

  pill(c, 640, 622, 'CONSERVAS EL CEREBRO QUE ENTIENDE TEXTO Y ENTRENAS LA NUEVA DECISIÓN FINAL', GL, BG_G, G, 11.8)
}

// ============================================================================
// C06 — Muro de VRAM (4 estratos + olvido) vs Freezing (requires_grad=False)
// ============================================================================
function drawC06(e: Curso4Env) {
  const { c, cp, t } = e
  beatHead(c, 'Full Fine-Tuning vs Freezing:', 'muro de VRAM y requires_grad')

  const pStack = eo(pr(cp, 0.12, 0.44))
  const pFreeze = eio(pr(cp, 0.54, 0.84))

  // LEFT: Full Fine-Tuning VRAM Tank Overflowing (conceptual heights, zero invented GB!)
  rrect(c, 80, 166, 518, 422, 18, CARD, RL, 1.6)
  tx(c, 'FULL FINE-TUNING · 100 % ENTRENABLE', 108, 198, RL, 12)

  // Translucent GPU Tank walls
  const tx0 = 136
  const tw = 310
  const tankBot = 532
  const tankTop = 286
  line(c, tx0, tankTop, tx0, tankBot, BD, 2.2)
  line(c, tx0 + tw, tankTop, tx0 + tw, tankBot, BD, 2.2)
  line(c, tx0, tankBot, tx0 + tw, tankBot, BD, 2.2)
  // Dashed Red VRAM Ceiling
  line(c, tx0 - 16, tankTop, tx0 + tw + 16, tankTop, R, 2.4, 1)
  tx(c, 'TECHO VRAM GPU', tx0 + tw + 24, tankTop + 4, RL, 11)

  const layers = [
    { name: '1 · Pesos del modelo', h: 66, col: B, bg: BG_B },
    { name: '2 · Gradientes', h: 64, col: S, bg: BG_S },
    { name: '3 · Activaciones', h: 64, col: Y, bg: BG_Y },
    { name: '4 · Estado del optimizador', h: 86, col: R, bg: BG_R },
  ]
  let curY = tankBot - 6
  layers.forEach((ly, i) => {
    const a = eo(pr(pStack, i * 0.2, 0.42 + i * 0.2))
    const hh = ly.h * a
    curY -= hh
    fade(c, a, () => {
      rrect(c, tx0 + 10, curY, tw - 20, Math.max(8, hh - 4), 8, ly.bg, ly.col, 1.8)
      if (hh > 28) tx(c, ly.name, tx0 + tw / 2, curY + hh / 2 + 4, WH, 13.5, 0, 500, 'center')
    })
  })
  tx(c, '⚠ También arriesga OLVIDO CATASTRÓFICO', 339, 566, RL, 13, 1, 700, 'center')

  // RIGHT: Freezing with requires_grad = False (forward alive, backward only on head!)
  fade(c, pFreeze, () => {
    rrect(c, 646, 166, 554, 422, 18, CARD, GL, 2)
    tx(c, 'FREEZING · param.requires_grad = False', 674, 198, GL, 12.5)

    // Frozen Body
    rrect(c, 690, 282, 256, 214, 16, BG_B, B, 2)
    drawLock(c, 918, 310, BL)
    tx(c, 'CUERPO BASE', 818, 356, WH, 18, 1, 700, 'center')
    tx(c, 'CONGELADO', 818, 382, BL, 15, 1, 700, 'center')
    tx(c, '✓ Sigue haciendo forward()', 818, 424, GL, 13, 0, 500, 'center')
    tx(c, '✗ Sin gradientes ni step()', 818, 452, DIM, 13, 0, 400, 'center')

    // Forward green pulse arcing cleanly OVER the frozen body into the orange head
    quadRibbon(c, 668, 306, 845, 212, 1022, 326, pFreeze, GL, 3.2, 0, t * 0.65)
    tx(c, 'forward() activo →', 845, 240, GL, 12, 1, 700, 'center')

    // Trainable Orange Head
    rrect(c, 1024, 302, 146, 142, 14, BG_S, S, 2.2)
    tx(c, 'CABEZA', 1097, 356, WH, 16, 1, 700, 'center')
    tx(c, 'NUEVA', 1097, 380, SL, 14, 1, 700, 'center')
    tx(c, 'grad = True', 1097, 414, Y, 12, 1, 700, 'center')

    // Backward amber loop strictly updating head ONLY
    quadRibbon(c, 1140, 448, 1097, 514, 1054, 448, pFreeze, Y, 3, 0, t * 0.7)
    tx(c, 'backward() + step() solo aquí', 1024, 534, Y, 12.5, 1, 700, 'center')
    tx(c, 'Barato y rápido · si la tarea difiere mucho, se queda corto', 923, 566, DIM, 13, 0, 400, 'center')
  })

  pill(c, 640, 622, 'CONGELAR ≠ APAGAR · EL CUERPO CALCULA HACIA DELANTE SIN GASTAR GRADIENTES', GL, BG_G, G, 11.8)
}

// ============================================================================
// C07 — Los dos ejes ortogonales (Eje A Tarea × Eje B Pesos) + SFT OPT-350m + puente C05
// ============================================================================
function drawC07(e: Curso4Env) {
  const { c, cp, amp } = e
  beatHead(c, 'Dos ejes ortogonales:', 'qué enseñas × qué pesos mueves')

  const pAxes = eo(pr(cp, 0.08, 0.34))
  const pSFT = eo(pr(cp, 0.34, 0.62))
  const pCross = eo(pr(cp, 0.66, 0.88))

  // LEFT/CENTER: 2D Orthogonal Engineering Grid (x=80..816, y=164..586)
  rrect(c, 80, 164, 736, 424, 18, DK, BD, 1.5)
  const ox = 216
  const oy = 508
  const xMax = 768
  const yTop = 212

  // Axes
  arrow(c, ox, oy, xMax, oy, pAxes, SL, 2.8)
  arrow(c, ox, oy, ox, yTop, pAxes, BL, 2.8)
  tx(c, 'EJE A · QUÉ TAREA ENSEÑAS →', (ox + xMax) / 2, oy + 54, SL, 12.5, 1, 700, 'center')
  tx(c, 'EJE B · PESOS', ox - 12, yTop - 16, BL, 11.5, 1, 700, 'center')

  const cols = [
    { label: 'Clasificar', x: 320 },
    { label: 'Conversar (SFT)', x: 500 },
    { label: 'Preferencias', x: 686 },
  ]
  const rows = [
    { label: 'Full FT', y: 448 },
    { label: 'Solo cabeza', y: 382 },
    { label: 'LoRA', y: 316 },
    { label: 'QLoRA', y: 250 },
  ]

  // Faint grid lines & axis ticks
  cols.forEach(clItem => {
    line(c, clItem.x, yTop + 14, clItem.x, oy, 'rgba(243,242,238,0.08)', 1, 1)
    tx(c, clItem.label, clItem.x, oy + 26, PP, 13, 0, 500, 'center')
  })
  rows.forEach(rw => {
    line(c, ox, rw.y, xMax - 12, rw.y, 'rgba(243,242,238,0.08)', 1, 1)
    tx(c, rw.label, ox - 14, rw.y + 5, BL, 12.5, 1, 700, 'right')
  })

  // Intersection 1: Clasificar × QLoRA (Lab 06 DistilBERT!)
  fade(c, pCross, () => {
    line(c, 320, oy, 320, 250, 'rgba(16,185,129,0.45)', 1.8, 1)
    line(c, ox, 250, 320, 250, 'rgba(16,185,129,0.45)', 1.8, 1)
    dot(c, 320, 250, 9 + amp * 2, GL, 16)
    pill(c, 454, 236, 'DistilBERT + QLoRA (aquí)', GL, BG_G, G, 11)
  })

  // Intersection 2: SFT × LoRA (Curso 05 bridge!)
  fade(c, pCross, () => {
    line(c, 500, oy, 500, 316, 'rgba(255,90,31,0.55)', 2, 1)
    line(c, ox, 316, 500, 316, 'rgba(255,90,31,0.55)', 2, 1)
    dot(c, 500, 316, 10 + amp * 2.5, S, 18)
    pill(c, 634, 302, 'SFT + LoRA → CURSO 05', SL, BG_S, S, 11.5)
  })

  // RIGHT PANEL: SFT Lab detail + RLHF / DPO bridge
  fade(c, pSFT, () => {
    rrect(c, 846, 164, 358, 224, 16, CARD, S, 1.8)
    tx(c, 'LAB SFT · OPT-350M + OPENASSISTANT', 870, 196, SL, 11.5)
    rrect(c, 870, 216, 310, 44, 8, BG_B, BL, 1.2)
    tx(c, 'Pregunta usuario (contexto · sin loss)', 1025, 243, BL, 12, 1, 700, 'center')
    rrect(c, 870, 270, 310, 44, 8, BG_S, S, 1.8)
    tx(c, 'Respuesta asistente (SÍ calcula loss)', 1025, 297, WH, 12, 1, 700, 'center')
    tx(c, 'SFTTrainer (trl) · siguiente token', 1025, 344, DIM, 12.5, 1, 700, 'center')
    tx(c, 'enmascarando la pregunta', 1025, 366, SL, 13.5, 0, 500, 'center')

    rrect(c, 846, 412, 358, 176, 16, CARD, GL, 1.6)
    tx(c, 'ADELANTO AL CURSO 05 · PREFERENCIAS', 870, 444, GL, 11.5)
    tx(c, '• RLHF:', 870, 480, WH, 15, 1, 700)
    tx(c, 'Reward Model + PPO', 944, 480, PP, 15, 0, 400)
    tx(c, '• DPO:', 870, 514, WH, 15, 1, 700)
    tx(c, 'Directo en pares (elegida vs rech.)', 936, 514, GL, 14, 0, 500)
    tx(c, 'Sin necesidad de Reward Model aparte', 870, 550, DIM, 13.5, 0, 400)
  })

  pill(c, 640, 622, 'NO MEZCLES LOS DOS EJES: CUALQUIER TAREA SE COMBINA CON CUALQUIER TÉCNICA PEFT', WH, DK, BD, 11.5)
}

// ============================================================================
// C08 — Filosofía PEFT: Enciclopedia de 10.000 páginas para 5 clientes (< 1 %)
// ============================================================================
function drawC08(e: Curso4Env) {
  const { c, cp } = e
  beatHead(c, 'Filosofía PEFT:', '1 enciclopedia congelada + notas adhesivas')

  const pCollapse = eio(pr(cp, 0.34, 0.6))
  const pNotes = eo(pr(cp, 0.52, 0.78))
  const pThree = eo(pr(cp, 0.74, 0.92))

  // Phase A -> Phase B: 5 massive encyclopedias collapse cleanly into ONE frozen volume!
  const nBooks = 5
  for (let i = nBooks - 1; i >= 0; i -= 1) {
    const bx = lerp(110 + i * 206, 128, pCollapse)
    const by = lerp(246 + (i % 2) * 14, 240, pCollapse)
    const a = i === 0 ? 1 : 1 - pCollapse
    fade(c, a, () => {
      drawBook3D(c, bx, by, 174, 260, 26, i === 0 ? B : RL, i === 0 ? BG_B : BG_R, i === 0 ? '10.000 pág.' : `Copia ${i + 1}`, i === 0 ? 'BASE CONGELADA' : '100 % duplicada')
    })
  }
  fade(c, 1 - pCollapse, () => {
    pill(c, 640, 588, '✗ FULL FINE-TUNING: IMPRIMIR 5 ENCICLOPEDIAS COMPLETAS', RL, BG_R, R, 12)
  })

  // Lock on single frozen base once collapsed
  fade(c, pCollapse, () => {
    drawLock(c, 215, 212, BL)
    pill(c, 224, 540, '1 SOLA COPIA EN MEMORIA', BL, BG_B, B, 11.5)
  })

  // 5 fanned glowing orange sticky-note packs per client
  fade(c, pNotes, () => {
    for (let i = 0; i < 5; i += 1) {
      const ny = 182 + i * 74
      quadRibbon(c, 330, 368, 410, ny + 26, 466, ny + 26, pNotes, S, 2)
      rrect(c, 472, ny, 246, 54, 10, BG_S, S, 1.8)
      tx(c, `Cliente ${i + 1}`, 496, ny + 33, WH, 15.5, 0, 500)
      tx(c, '< 1 % params', 698, ny + 33, SL, 12, 1, 700, 'right')
    }
  })

  // Right: The 3 PEFT strategies preview
  fade(c, pThree, () => {
    rrect(c, 774, 176, 428, 398, 18, CARD, GL, 1.8)
    tx(c, 'TRES GRANDES ESTRATEGIAS PEFT', 804, 214, GL, 12.5)
    const strats = [
      { n: '01 · Adapters', d: 'Cuellos de botella residuales dentro', col: B },
      { n: '02 · Soft Prompts', d: 'Vectores virtuales entrenables', col: Y },
      { n: '03 · LoRA y QLoRA', d: 'Láminas de bajo rango (estándar)', col: S },
    ]
    strats.forEach((st, i) => {
      const sy = 248 + i * 102
      rrect(c, 804, sy, 368, 82, 12, DK, st.col, 1.8)
      tx(c, st.n, 826, sy + 34, st.col, 17, 1, 700)
      tx(c, st.d, 826, sy + 62, PP, 14.5, 0, 400)
    })
  })

  fade(c, pCollapse, () => {
    pill(c, 640, 622, 'PEFT · CONGELA LA BASE Y ENTRENA PAQUETES DIMINUTOS POR TAREA', SL, BG_S, S, 12)
  })
}

// ============================================================================
// C09 — Adapters: reloj de arena residual 100 → 50 → activación → 100 + entrada
// ============================================================================
function drawC09(e: Curso4Env) {
  const { c, cp, t } = e
  beatHead(c, 'Estrategia 1 · Adapters:', 'cuello de botella 100 → 50 → 100')

  const pFunnel = eo(pr(cp, 0.14, 0.48))
  const pRes = eo(pr(cp, 0.5, 0.76))
  const pLat = eo(pr(cp, 0.76, 0.92))

  // Left: Frozen Transformer input (100 dims)
  rrect(c, 76, 318, 152, 156, 14, BG_B, B, 2)
  drawLock(c, 152, 294, BL)
  tx(c, 'ENTRADA', 152, 378, BL, 12, 1, 700, 'center')
  tx(c, '100 dims', 152, 412, WH, 22, 1, 700, 'center')
  tx(c, 'capa congelada', 152, 444, DIM, 11.5, 0, 400, 'center')

  // Center: Precision 2.5D Hourglass Bottleneck (100 -> 50 -> Activation -> 100)
  fade(c, pFunnel, () => {
    arrow(c, 230, 396, 290, 396, pFunnel, SL, 2.8)

    // Left compressing trapezoid (100 -> 50)
    c.save()
    c.beginPath()
    c.moveTo(296, 312)
    c.lineTo(526, 354)
    c.lineTo(526, 438)
    c.lineTo(296, 480)
    c.closePath()
    c.fillStyle = BG_S
    c.fill()
    c.strokeStyle = S
    c.lineWidth = 2
    c.stroke()
    c.restore()
    tx(c, '100 → 50', 402, 402, WH, 17, 1, 700, 'center')
    tx(c, 'Comprimir', 402, 508, SL, 12.5, 1, 700, 'center')

    // Center Nonlinear Activation lens (mini smooth curve inside)
    rrect(c, 534, 342, 148, 108, 14, DK, Y, 2.2)
    c.save()
    c.strokeStyle = Y
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(558, 418)
    c.lineTo(604, 418)
    c.quadraticCurveTo(618, 418, 658, 366)
    c.stroke()
    c.restore()
    tx(c, 'NO LINEAL', 608, 438, Y, 11, 1, 700, 'center')

    // Right expanding trapezoid (50 -> 100)
    c.save()
    c.beginPath()
    c.moveTo(690, 354)
    c.lineTo(920, 312)
    c.lineTo(920, 480)
    c.lineTo(690, 438)
    c.closePath()
    c.fillStyle = BG_S
    c.fill()
    c.strokeStyle = S
    c.lineWidth = 2
    c.stroke()
    c.restore()
    tx(c, '50 → 100', 814, 402, WH, 17, 1, 700, 'center')
    tx(c, 'Expandir', 814, 508, SL, 12.5, 1, 700, 'center')

    arrow(c, 924, 396, 982, 396, pFunnel, SL, 2.8)
  })

  // Overhead Luminous Emerald Residual Highway (+ entrada original)
  fade(c, pRes, () => {
    quadRibbon(c, 152, 314, 588, 148, 1024, 352, pRes, GL, 4, 0, t * 0.65)
    pill(c, 588, 180, 'CONEXIÓN RESIDUAL  (+ entrada original)', GL, DK, G, 12.5)
  })

  // Summing node + Output
  rrect(c, 988, 356, 72, 80, 36, DK, GL, 2.4)
  tx(c, '+', 1024, 406, GL, 34, 1, 700, 'center')
  arrow(c, 1062, 396, 1106, 396, 1, GL, 2.8)
  rrect(c, 1110, 336, 94, 120, 14, BG_G, GL, 2)
  tx(c, '100', 1157, 390, WH, 22, 1, 700, 'center')
  tx(c, 'dims', 1157, 418, GL, 13, 1, 700, 'center')

  // Trade-off readout below
  fade(c, pLat, () => {
    rrect(c, 224, 540, 832, 56, 12, CARD, Y, 1.4)
    tx(c, 'Lab AG News → IMDB (entrenas adaptadores + cabeza)   ·   Peaje: ligera latencia extra al responder', 640, 574, Y, 13.5, 0, 500, 'center')
  })

  pill(c, 640, 622, 'COMPRIMIR REDUCE PARÁMETROS Y LA RESIDUAL EVITA ROMPER EL MODELO AL ARRANCAR', GL, BG_G, G, 11.5)
}

// ============================================================================
// C10 — Soft Prompts ≠ texto manual (vectores virtuales entrenados por backprop)
// ============================================================================
function drawC10(e: Curso4Env) {
  const { c, cp, t } = e
  beatHead(c, 'Estrategia 2 · Soft Prompts:', 'vectores virtuales que SÍ entrenan')

  const pSoft = eo(pr(cp, 0.36, 0.64))
  const pBack = eo(pr(cp, 0.62, 0.88))

  // Top contrast card: Hard Prompt (manual text)
  rrect(c, 80, 158, 1120, 108, 16, CARD, BD, 1.4)
  tx(c, 'HARD PROMPT (PROMPT ENGINEERING MANUAL)', 108, 190, DIM, 11.5)
  rrect(c, 108, 206, 468, 42, 9, DK, BD, 1.2)
  tx(c, '«Resume este correo en 3 puntos»', 342, 233, PP, 16, 0, 500, 'center')
  tx(c, 'Texto humano legible  ·  Ensayo y error  ·  NO modifica parámetros', 612, 233, DIM, 15, 0, 400)

  // Main hero diagram: Soft Prompt (unreadable numeric virtual tokens trained by backprop!)
  fade(c, pSoft, () => {
    rrect(c, 80, 294, 1120, 298, 18, CARD, S, 1.8)
    tx(c, 'SOFT PROMPT · TOKENS VIRTUALES ENTRENABLES POR RETROPROPAGACIÓN', 108, 328, SL, 12)

    // 4 animated numeric virtual vector columns prepended to real text
    const vx0 = 116
    for (let i = 0; i < 4; i += 1) {
      const cx = vx0 + i * 62
      rrect(c, cx, 348, 48, 114, 9, BG_S, S, 2)
      tx(c, `v${i + 1}`, cx + 24, 369, SL, 11.5, 1, 700, 'center')
      for (let b = 0; b < 4; b += 1) {
        const w = 14 + Math.sin(t * 3.2 + i * 1.4 + b * 0.9) * 10 * pBack
        rrect(c, cx + 10, 381 + b * 18, Math.max(8, w), 9, 3, S)
      }
    }
    tx(c, 'Vectores numéricos', 236, 548, SL, 12, 1, 700, 'center')
    tx(c, '(no son palabras del diccionario)', 236, 568, DIM, 12, 0, 400, 'center')

    // Plus real text tokens
    tx(c, '+', 380, 412, WH, 24, 1, 700, 'center')
    rrect(c, 404, 368, 174, 76, 12, BG_B, BL, 1.5)
    tx(c, 'Texto real', 491, 402, WH, 17, 0, 500, 'center')
    tx(c, '«El correo…»', 491, 428, BL, 13.5, 0, 400, 'center')

    arrow(c, 582, 406, 636, 406, pSoft, BL, 2.6)

    // Frozen Base Transformer
    rrect(c, 642, 348, 246, 114, 14, BG_B, B, 2)
    drawLock(c, 860, 374, BL)
    tx(c, 'MODELO BASE', 765, 398, WH, 17, 1, 700, 'center')
    tx(c, 'CONGELADO', 765, 424, BL, 14, 1, 700, 'center')
    tx(c, 'pesos intactos', 765, 448, DIM, 12, 0, 400, 'center')

    arrow(c, 892, 406, 944, 406, pSoft, GL, 2.6)

    // Labeled Loss Box
    rrect(c, 950, 354, 224, 102, 14, BG_G, GL, 1.8)
    tx(c, 'LOSS', 1062, 396, WH, 20, 1, 700, 'center')
    tx(c, 'Ejemplos etiquetados', 1062, 426, GL, 13.5, 0, 500, 'center')

    // Amber Backpropagation wave flowing cleanly ABOVE bottom captions directly into v1..v4!
    fade(c, pBack, () => {
      quadRibbon(c, 1062, 462, 650, 538, 236, 468, pBack, Y, 3.6, 0, t * 0.7)
      pill(c, 710, 542, '← BACKPROPAGATION AJUSTA SOLO LOS VECTORES VIRTUALES', Y, DK, Y, 11.5)
    })
  })

  pill(c, 640, 622, 'SOFT PROMPTING SÍ ENTRENA · NECESITA EJEMPLOS ETIQUETADOS Y GRADIENTES', Y, BG_Y, Y, 11.8)
}

// ============================================================================
// C11 — Tres variantes Soft Prompts: Prompt Tuning, Prefix Tuning, P-Tuning
// ============================================================================
function drawC11(e: Curso4Env) {
  const { c, cp } = e
  beatHead(c, 'Tres variantes Soft Prompts:', 'dónde se inyectan las pistas')

  const p1 = eo(pr(cp, 0.16, 0.34))
  const p2 = eo(pr(cp, 0.42, 0.62))
  const p3 = eo(pr(cp, 0.68, 0.86))

  const drawBuilding = (bx: number, title: string, sub: string, col: string, active: number, mode: 0 | 1 | 2) => {
    fade(c, Math.max(0.22, active), () => {
      rrect(c, bx, 162, 354, 424, 18, CARD, active > 0.4 ? col : BD, active > 0.4 ? 2 : 1.3)
      tx(c, title, bx + 177, 198, col, 16, 1, 700, 'center')
      tx(c, sub, bx + 177, 224, DIM, 13.5, 0, 400, 'center')

      // 4 frozen Transformer floors
      for (let fl = 0; fl < 4; fl += 1) {
        const fy = 250 + fl * 54
        const fx = mode === 1 ? bx + 114 : bx + 78
        const fw = mode === 1 ? 204 : 210
        rrect(c, fx, fy, fw, 42, 8, BG_B, B, 1.4)
        tx(c, `Capa ${4 - fl} (Atención)`, fx + fw / 2, fy + 26, BL, 12, 1, 700, 'center')

        // Mode 1 (Prefix Tuning): inject K, V prefixes into EVERY floor!
        if (mode === 1) {
          rrect(c, bx + 32, fy + 4, 62, 34, 7, BG_S, S, 1.8)
          tx(c, 'K, V', bx + 63, fy + 25, WH, 12, 1, 700, 'center')
          arrow(c, bx + 95, fy + 21, fx - 2, fy + 21, active, S, 2)
        }
      }

      // Ground-floor input embeddings bar
      const inY = 486
      if (mode === 0) {
        // Prompt Tuning: orange tag ONLY on cover/input
        rrect(c, bx + 36, inY, 82, 46, 8, BG_S, S, 2)
        tx(c, 'Prompt', bx + 77, inY + 28, WH, 12.5, 1, 700, 'center')
        rrect(c, bx + 128, inY, 190, 46, 8, DK, BD, 1.2)
        tx(c, 'Embeddings texto', bx + 223, inY + 28, PP, 13, 0, 400, 'center')
        tx(c, 'Solo en la portada (entrada)', bx + 177, 562, SL, 12.5, 1, 700, 'center')
      } else if (mode === 1) {
        // Prefix Tuning: clean input, action is in ALL K/V floors!
        rrect(c, bx + 78, inY, 224, 46, 8, DK, BD, 1.2)
        tx(c, 'Embeddings texto', bx + 190, inY + 28, PP, 13, 0, 400, 'center')
        tx(c, 'K y V en TODAS las capas', bx + 177, 562, GL, 12.5, 1, 700, 'center')
      } else {
        // P-Tuning: compact auxiliary generator network producing input vectors
        rrect(c, bx + 28, inY - 6, 114, 54, 10, BG_Y, Y, 2)
        tx(c, 'Mini-red', bx + 85, inY + 17, WH, 12.5, 1, 700, 'center')
        tx(c, 'auxiliar', bx + 85, inY + 35, Y, 11.5, 1, 700, 'center')
        arrow(c, bx + 144, inY + 22, bx + 176, inY + 22, active, Y, 2.2)
        rrect(c, bx + 180, inY, 146, 46, 8, BG_S, S, 1.8)
        tx(c, 'Pistas + texto', bx + 253, inY + 28, WH, 13, 0, 500, 'center')
        tx(c, 'Generador facilita optimizar', bx + 177, 562, Y, 12.5, 1, 700, 'center')
      }
    })
  }

  drawBuilding(76, '1 · PROMPT TUNING', 'Nota pegada en la portada', SL, p1, 0)
  drawBuilding(463, '2 · PREFIX TUNING', 'Pistas en cada planta', GL, p2, 1)
  drawBuilding(850, '3 · P-TUNING', 'Red auxiliar generadora', Y, p3, 2)

  pill(c, 640, 622, 'BASE CONGELADA EN LAS 3 VARIANTES  ·  TAMBIÉN: MULTITASK PROMPT TUNING', WH, DK, BD, 11.8)
}

// ============================================================================
// C12 — LoRA: analogía fotográfica de 8 deslizadores → descomposición ΔW ≈ A · B
// ============================================================================
function drawC12(e: Curso4Env) {
  const { c, cp, t } = e
  beatHead(c, 'Estrategia 3 · LoRA:', '8 deslizadores en vez de cada píxel')

  const pSliders = eo(pr(cp, 0.2, 0.5))
  const pDecomp = eo(pr(cp, 0.54, 0.86))

  // LEFT: Photo-editing console analogy (pixel-by-pixel vs 8 sliders r=8)
  rrect(c, 76, 166, 492, 420, 18, CARD, BD, 1.5)
  tx(c, 'ANALOGÍA · EDITAR UNA FOTOGRAFÍA', 104, 198, SL, 12)

  // Cinema frame preview reacting live to slider motion!
  const warm = 0.5 + 0.5 * Math.sin(t * 1.8)
  const fx = 108
  const fy = 222
  const fw = 428
  const fh = 152
  const grad = c.createLinearGradient(fx, fy, fx + fw, fy + fh)
  grad.addColorStop(0, `rgba(${Math.round(35 + warm * 65)},${Math.round(45 + warm * 35)},${Math.round(90 - warm * 25)},0.9)`)
  grad.addColorStop(1, `rgba(${Math.round(255 * warm * 0.55)},${Math.round(90 * warm * 0.65)},31,0.55)`)
  rrect(c, fx, fy, fw, fh, 12, 'none', SL, 1.6)
  c.save()
  c.beginPath()
  c.roundRect(fx, fy, fw, fh, 12)
  c.fillStyle = grad
  c.fill()
  c.restore()
  // Subtle pixel grid overlay on left third ("Full FT: píxel a píxel")
  for (let gx = fx + 18; gx < fx + 144; gx += 18) line(c, gx, fy + 8, gx, fy + fh - 8, 'rgba(255,255,255,0.16)', 1)
  for (let gy = fy + 18; gy < fy + fh; gy += 18) line(c, fx + 8, gy, fx + 144, gy, 'rgba(255,255,255,0.16)', 1)
  tx(c, 'Full FT: cada píxel', fx + 78, fy + 136, WH, 11, 1, 700, 'center')
  tx(c, 'LoRA: 8 deslizadores', fx + 294, fy + 84, WH, 19, 0, 600, 'center')

  // 8 animated Braun sliders below photo
  fade(c, pSliders, () => {
    const names = ['Bri', 'Con', 'Cal', 'Sat', 'Som', 'Luz', 'Ton', 'Exp']
    for (let i = 0; i < 8; i += 1) {
      const sx = 128 + i * 54
      line(c, sx, 410, sx, 514, BD, 3)
      const val = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2 + i * 0.85))
      const ky = lerp(506, 418, val)
      rrect(c, sx - 11, ky - 6, 22, 12, 4, S, WH, 1.2)
      tx(c, names[i], sx, 538, DIM, 10.5, 1, 700, 'center')
    }
    tx(c, 'Pocos controles (rango r) cambian toda la imagen', 322, 568, SL, 13.5, 0, 500, 'center')
  })

  // RIGHT: Mathematical Low-Rank Adaptation schematic (W frozen + A·B trainable)
  fade(c, pDecomp, () => {
    arrow(c, 574, 376, 616, 376, pDecomp, GL, 2.8)
    rrect(c, 622, 166, 582, 420, 18, CARD, GL, 1.8)
    tx(c, 'LOW-RANK ADAPTATION · ΔW ≈ A · B', 652, 198, GL, 12.5)

    // Frozen matrix W
    rrect(c, 654, 250, 194, 210, 14, BG_B, B, 2)
    drawLock(c, 822, 278, BL)
    tx(c, 'W', 751, 344, WH, 44, 1, 700, 'center')
    tx(c, 'CONGELADA', 751, 382, BL, 13, 1, 700, 'center')
    tx(c, 'matriz original', 751, 410, DIM, 13, 0, 400, 'center')

    // Plus sign
    tx(c, '+', 882, 366, WH, 34, 1, 700, 'center')

    // Thin vertical slab A & thin horizontal slab B
    rrect(c, 916, 250, 48, 210, 10, BG_S, S, 2.2)
    tx(c, 'A', 940, 362, WH, 22, 1, 700, 'center')
    tx(c, 'r', 940, 236, SL, 13.5, 1, 700, 'center')

    tx(c, '·', 984, 362, SL, 28, 1, 700, 'center')

    rrect(c, 1004, 330, 144, 48, 10, BG_S, S, 2.2)
    tx(c, 'B', 1076, 361, WH, 22, 1, 700, 'center')
    tx(c, 'r', 1166, 359, SL, 13.5, 1, 700, 'center')

    tx(c, 'Solo entrenas A y B', 1042, 434, SL, 15, 0, 500, 'center')
    pill(c, 913, 514, 'h(x) = W·x  +  (A·B)·x', WH, DK, GL, 14)
  })

  pill(c, 640, 622, 'LORA CONGELA W Y APRENDE UNA CORRECCIÓN DE BAJO RANGO CON DOS LÁMINAS FLACAS', SL, BG_S, S, 11.8)
}

// ============================================================================
// C13 — Números reales del lab PyTorch: 100×128 = 12.800 → A(100×2) + B(2×128) = 456 (~28×)
// ============================================================================
function drawC13(e: Curso4Env) {
  const { c, cp } = e
  beatHead(c, 'Números reales del lab:', 'de 12.800 pesos a solo 456')

  const pW = eo(pr(cp, 0.14, 0.36))
  const pAB = eo(pr(cp, 0.42, 0.72))
  const pSum = eo(pr(cp, 0.7, 0.88))

  // LEFT: Monumental frozen matrix W (100 x 128 = 12.800)
  fade(c, pW, () => {
    const wx = 138
    const wy = 228
    const ww = 356
    const wh = 278
    rrect(c, wx, wy, ww, wh, 14, BG_B, B, 2.2)
    // Subtle internal matrix grid
    for (let i = 1; i < 8; i += 1) line(c, wx + (ww * i) / 8, wy + 8, wx + (ww * i) / 8, wy + wh - 8, 'rgba(96,165,250,0.16)', 1)
    for (let j = 1; j < 6; j += 1) line(c, wx + 8, wy + (wh * j) / 6, wx + ww - 8, wy + (wh * j) / 6, 'rgba(96,165,250,0.16)', 1)
    drawLock(c, wx + ww - 26, wy + 28, BL)

    // Dimension lines
    line(c, wx, wy - 18, wx + ww, wy - 18, BL, 1.5)
    tx(c, '128 columnas', wx + ww / 2, wy - 28, BL, 13, 1, 700, 'center')
    line(c, wx - 20, wy, wx - 20, wy + wh, BL, 1.5)
    tx(c, '100', wx - 32, wy + wh / 2 + 5, BL, 14, 1, 700, 'right')

    // Center bold readout
    rrect(c, wx + 46, wy + 92, 264, 96, 12, DK, B, 1.8)
    tx(c, 'W · CONGELADA', wx + ww / 2, wy + 124, BL, 12, 1, 700, 'center')
    tx(c, '12.800 pesos', wx + ww / 2, wy + 164, WH, 28, 1, 700, 'center')
  })

  // Arrow W -> A · B
  fade(c, pAB, () => {
    arrow(c, 514, 366, 566, 366, pAB, SL, 3)

    // Right: Thin factorized plates A (100x2) and B (2x128)
    rrect(c, 584, 196, 618, 224, 18, CARD, S, 1.8)
    tx(c, 'CON RANGO r = 2 · SOLO 2 LÁMINAS ENTRENABLES', 612, 228, SL, 12)

    // A vertical slim slab
    rrect(c, 616, 250, 56, 146, 10, BG_S, S, 2.2)
    tx(c, 'A', 644, 328, WH, 24, 1, 700, 'center')
    tx(c, '100 × 2', 690, 304, SL, 15, 1, 700)
    tx(c, '= 200 pesos', 690, 330, WH, 16, 1, 700)

    tx(c, '+', 862, 326, WH, 28, 1, 700, 'center')

    // B horizontal slim slab
    rrect(c, 908, 272, 260, 48, 10, BG_S, S, 2.2)
    tx(c, 'B  (2 × 128)', 1038, 302, WH, 16, 1, 700, 'center')
    tx(c, '= 256 pesos', 1038, 354, WH, 17, 1, 700, 'center')
  })

  // Bottom right triumphant summary card (456 weights -> ~28x fewer!)
  fade(c, pSum, () => {
    rrect(c, 584, 444, 618, 134, 18, BG_G, GL, 2.2)
    tx(c, '200 + 256  =', 618, 502, GL, 22, 1, 700)
    tx(c, '456', 816, 514, WH, 52, 1, 700)
    pill(c, 1068, 482, '≈ 28× MENOS', WH, BG_S, S, 15)
    tx(c, 'parámetros entrenables en esta capa (sin contar sesgos)', 618, 554, PP, 14.5, 0, 400)
  })

  pill(c, 640, 622, 'LAB PYTORCH (GLOVE + CAPAS LINEALES) · LORALAYER AL DESNUDO', BL, BG_B, B, 12)
}

// ============================================================================
// C14 — Inicialización crítica: A aleatoria y B = 0 (nunca ambas a cero!)
// ============================================================================
function drawC14(e: Curso4Env) {
  const { c, cp, t } = e
  beatHead(c, 'Inicialización LoRA:', '¿por qué A aleatoria y B = 0?')

  const pZero = eo(pr(cp, 0.24, 0.5))
  const pSym = eo(pr(cp, 0.54, 0.78))
  const pLearn = eo(pr(cp, 0.72, 0.92))

  // Top Branch: Frozen W producing untouched original signal W(x)
  rrect(c, 76, 304, 108, 76, 12, CARD, BL, 1.6)
  tx(c, 'Entrada', 130, 336, BL, 11.5, 1, 700, 'center')
  tx(c, 'x', 130, 364, WH, 22, 1, 700, 'center')

  // Upper path -> W(x)
  quadRibbon(c, 184, 322, 260, 212, 356, 212, 1, B, 2.8)
  rrect(c, 362, 168, 220, 88, 14, BG_B, B, 2)
  drawLock(c, 556, 192, BL)
  tx(c, 'W congelada', 472, 208, WH, 17, 1, 700, 'center')
  tx(c, 'salida = W(x)', 472, 236, BL, 13.5, 1, 700, 'center')
  quadRibbon(c, 584, 212, 710, 212, 774, 314, 1, GL, 3.2, 0, t * 0.6)

  // Lower path -> A (Gaussian noise) -> B (= 0)
  quadRibbon(c, 184, 352, 240, 404, 290, 404, 1, S, 2.8)

  // Matrix A (Gaussian noise bars)
  rrect(c, 296, 346, 152, 114, 14, BG_S, S, 2)
  tx(c, 'A · RUIDO', 372, 372, SL, 12, 1, 700, 'center')
  for (let i = 0; i < 6; i += 1) {
    const bh = 14 + Math.abs(Math.sin(i * 1.9 + 0.5)) * 30
    rrect(c, 316 + i * 20, 428 - bh, 12, bh, 3, SL)
  }
  tx(c, 'aleatoria ≠ 0', 372, 449, WH, 11.5, 1, 700, 'center')

  arrow(c, 450, 404, 496, 404, 1, SL, 2.6)

  // Matrix B (= 0 at step 0 -> receives gradient!)
  rrect(c, 502, 346, 152, 114, 14, BG_G, GL, 2.2)
  tx(c, 'B = CEROS', 578, 372, GL, 12, 1, 700, 'center')
  tx(c, '0  0  0', 578, 412, WH, 22, 1, 700, 'center')
  tx(c, 'paso 0 → 0', 578, 446, GL, 11.5, 1, 700, 'center')

  // Output of A·B = 0 joining summing node +
  fade(c, pZero, () => {
    quadRibbon(c, 656, 404, 730, 404, 774, 348, pZero, FAIN, 2.6, 1)
    tx(c, 'A·B = 0', 710, 434, GL, 13, 1, 700, 'center')
  })

  // Summing node + Output wave
  rrect(c, 776, 294, 68, 72, 34, DK, GL, 2.4)
  tx(c, '+', 810, 340, GL, 30, 1, 700, 'center')
  arrow(c, 846, 330, 892, 330, 1, GL, 2.8)

  rrect(c, 898, 246, 304, 168, 16, BG_G, GL, 2)
  tx(c, 'SALIDA EN EL PASO 0', 1050, 278, GL, 12, 1, 700, 'center')
  tx(c, 'W(x) + 0 = W(x)', 1050, 326, WH, 24, 1, 700, 'center')
  tx(c, 'Arranca 100 % intacto,', 1050, 364, PP, 15, 0, 500, 'center')
  tx(c, 'sin estropear el preentrenado', 1050, 388, DIM, 14, 0, 400, 'center')

  // Bottom comparison cards: Why NOT A=0 & B=0 vs Active gradient on B!
  fade(c, pSym, () => {
    rrect(c, 76, 518, 520, 82, 14, BG_R, RL, 1.8)
    tx(c, '✗  SI A = 0 Y B = 0 A LA VEZ', 102, 550, RL, 12.5)
    tx(c, 'Gradiente = 0 por simetría muerta → nunca aprende nada', 102, 582, WH, 15.5, 0, 500)
  })

  fade(c, pLearn, () => {
    rrect(c, 636, 518, 566, 82, 14, BG_Y, Y, 2)
    tx(c, '✓  CON A ALEATORIA Y B = 0', 662, 550, Y, 12.5)
    tx(c, 'B recibe gradiente vivo desde el paso 1 y empieza a aprender', 662, 582, WH, 15.5, 0, 500)
    // Luminous amber gradient arrow looping cleanly into bottom of B across generous 56px channel
    quadRibbon(c, 740, 516, 626, 494, 578, 466, pLearn, Y, 3, 0, t * 0.8)
  })

  pill(c, 640, 622, 'ARRANQUE SILENCIOSO (A·B = 0) + GRADIENTE VIVO EN B DESDE EL PRIMER PASO', GL, BG_G, G, 11.8)
}

// ============================================================================
// C15 — LoraConfig (CAUSAL_LM) + Fusión W_final = W + escala·(A·B) (0 latencia) + DoRA
// ============================================================================
function drawC15(e: Curso4Env) {
  const { c, cp } = e
  beatHead(c, 'Configurar y fusionar LoRA:', 'cero latencia extra en producción')

  const pFuse = eio(pr(cp, 0.48, 0.74))
  const pDoRA = eo(pr(cp, 0.8, 0.94))

  // LEFT: Real Hugging Face LoraConfig card (CAUSAL_LM)
  rrect(c, 76, 166, 444, 418, 18, CARD, BL, 1.6)
  tx(c, 'RECETA HUGGING FACE · CAUSAL_LM', 104, 200, BL, 12)

  const cfg = [
    { k: 'r = 16', d: 'grosor de A y B (capacidad)', col: S },
    { k: 'lora_alpha = 32', d: 'escala de la corrección', col: SL },
    { k: 'lora_dropout = 0.1', d: 'regularización en la rama', col: Y },
    { k: 'target_modules', d: '["q_proj", "v_proj"]', col: GL },
  ]
  cfg.forEach((item, i) => {
    const cy = 226 + i * 82
    rrect(c, 102, cy, 392, 68, 12, DK, item.col, 1.5)
    tx(c, item.k, 122, cy + 30, item.col, 15.5, 1, 700)
    tx(c, item.d, 122, cy + 54, PP, 13.5, i === 3 ? 1 : 0, 400)
  })

  // RIGHT: Physical 2.5D Matrix Fusion Press (W + escala·(A·B) -> ONE W_final!)
  rrect(c, 558, 166, 646, 418, 18, CARD, pFuse > 0.7 ? GL : S, 1.8)
  tx(c, 'FUSIÓN AL TERMINAR EL ENTRENAMIENTO', 588, 200, pFuse > 0.7 ? GL : SL, 12)

  // Left slab W slides inward; Right slab escala·(A·B) slides inward -> merges into W_final!
  const wx = lerp(608, 764, pFuse)
  const abx = lerp(936, 764, pFuse)

  if (pFuse < 0.94) {
    fade(c, 1 - pFuse * 0.8, () => {
      rrect(c, wx, 244, 196, 156, 14, BG_B, B, 2)
      tx(c, 'W', wx + 98, 326, WH, 38, 1, 700, 'center')
      tx(c, 'base original', wx + 98, 362, BL, 12.5, 0, 400, 'center')

      rrect(c, abx, 244, 214, 156, 14, BG_S, S, 2)
      tx(c, 'α · (A · B)', abx + 107, 324, WH, 24, 1, 700, 'center')
      tx(c, 'corrección aprendida', abx + 107, 362, SL, 12.5, 0, 400, 'center')

      tx(c, '+', 878, 330, WH, 32, 1, 700, 'center')
    })
  }

  // Unified fused slab W_final (opaque core + emerald glow, clean entry/exit beams outside card!)
  fade(c, eo(pr(pFuse, 0.55, 1)), () => {
    arrow(c, 582, 316, 686, 316, 1, GL, 3)
    arrow(c, 1074, 316, 1184, 316, 1, GL, 3)
    rrect(c, 694, 232, 372, 168, 16, DK, GL, 2.6)
    rrect(c, 694, 232, 372, 168, 16, BG_G)
    tx(c, 'W_final = W + escala · (A · B)', 880, 290, WH, 19, 1, 700, 'center')
    tx(c, 'UNA SOLA MATRIZ EN PRODUCCIÓN', 880, 328, GL, 13.5, 1, 700, 'center')
    pill(c, 880, 352, '✓ 0 LATENCIA EXTRA (≠ ADAPTERS)', WH, DK, G, 12)
  })

  // Compact DoRA inset card at bottom right
  fade(c, pDoRA, () => {
    rrect(c, 590, 434, 582, 130, 14, DK, Y, 1.5)
    tx(c, 'VARIANTE MENCIONADA · DoRA', 616, 464, Y, 12)
    tx(c, 'Separa magnitud (longitud) y dirección (ángulo) al adaptar los pesos', 616, 496, PP, 15, 0, 400)
    // Little vector illustration with crisp bottom margin
    arrow(c, 618, 536, 744, 536, 1, GL, 2.6)
    tx(c, 'magnitud', 762, 540, GL, 12)
    arrow(c, 874, 540, 962, 514, 1, SL, 2.6)
    tx(c, 'dirección', 978, 540, SL, 12)
  })

  pill(c, 640, 622, 'FUSIÓN LITERAL EN PRODUCCIÓN · DESAPARECE LA RAMA EXTRA DE LORA', GL, BG_G, G, 12)
}

// ============================================================================
// C16 — Cuantización y NF4: campana normal de 16 niveles + 7B (14 GB → 3,5 GB)
// ============================================================================
function drawC16(e: Curso4Env) {
  const { c, cp } = e
  beatHead(c, 'Cuantización y NF4:', '7B baja de 14 GB a 3,5 GB en pesos')

  const pComp = eio(pr(cp, 0.34, 0.64))
  const pNF4 = eo(pr(cp, 0.58, 0.84))

  // TOP: Real analytical Gaussian Bell Curve with 16 non-uniform NF4 quantization ticks!
  rrect(c, 80, 158, 1120, 278, 18, DK, BD, 1.5)
  tx(c, 'NF4 (NORMALFLOAT 4-BIT) · 16 NIVELES ADAPTADOS A LA CAMPANA NORMAL DE LOS PESOS', 108, 190, BL, 11.5)

  const bx0 = 156
  const bx1 = 910
  const bBase = 386
  const bPeak = 216
  const toX = (z: number) => lerp(bx0, bx1, (z + 3) / 6)
  const gauss = (z: number) => Math.exp(-0.5 * z * z)

  // Baseline axis
  line(c, bx0, bBase, bx1, bBase, BD, 1.5)
  tx(c, '0', toX(0), bBase + 22, WH, 12, 1, 700, 'center')
  tx(c, '−σ', toX(-1.5), bBase + 22, FAIN, 11, 1, 700, 'center')
  tx(c, '+σ', toX(1.5), bBase + 22, FAIN, 11, 1, 700, 'center')

  // Bell curve fill & stroke
  c.save()
  c.beginPath()
  c.moveTo(bx0, bBase)
  for (let i = 0; i <= 100; i += 1) {
    const z = -3 + (i / 100) * 6
    c.lineTo(toX(z), lerp(bBase, bPeak, gauss(z)))
  }
  c.lineTo(bx1, bBase)
  c.closePath()
  c.fillStyle = 'rgba(96,165,250,0.12)'
  c.fill()
  c.strokeStyle = BL
  c.lineWidth = 2.8
  c.stroke()
  c.restore()

  // 16 non-uniform NF4 levels (denser near 0, sparser in tails!)
  const nf4Z = [-2.55, -1.85, -1.42, -1.08, -0.8, -0.54, -0.3, -0.08, 0.1, 0.32, 0.56, 0.82, 1.12, 1.46, 1.9, 2.55]
  fade(c, pNF4, () => {
    nf4Z.forEach((z, idx) => {
      const lx = toX(z)
      const ly = lerp(bBase, bPeak, gauss(z))
      line(c, lx, bBase, lx, ly, idx >= 5 && idx <= 10 ? S : 'rgba(255,133,89,0.55)', 2)
      dot(c, lx, ly, 4, idx >= 5 && idx <= 10 ? WH : SL, 6)
    })
    tx(c, 'Más resolución cerca de 0 (donde viven casi todos los pesos)', toX(0), bBase + 40, SL, 12.5, 0, 500, 'center')
  })

  // Right callout inside top panel: Double Quantization
  fade(c, eo(pr(cp, 0.74, 0.92)), () => {
    rrect(c, 944, 218, 228, 178, 14, BG_G, GL, 1.8)
    tx(c, 'DOBLE CUANTIZACIÓN', 1058, 250, GL, 11.5, 1, 700, 'center')
    tx(c, 'Comprime también las', 1058, 288, WH, 14.5, 0, 500, 'center')
    tx(c, 'constantes de escala', 1058, 312, WH, 14.5, 0, 500, 'center')
    tx(c, 'de cada bloque para', 1058, 336, DIM, 13.5, 0, 400, 'center')
    tx(c, 'rascar aún más VRAM.', 1058, 360, DIM, 13.5, 0, 400, 'center')
  })

  // BOTTOM: 7B weight storage compression bar (14 GB -> 3,5 GB = 4x, SOLO PESOS!)
  rrect(c, 80, 456, 1120, 142, 16, CARD, BD, 1.4)
  tx(c, 'MODELO 7B (7.000 M PARÁMETROS) · SOLO ALMACENAMIENTO DE PESOS', 108, 486, DIM, 11.5)

  // 16-bit full bar
  rrect(c, 108, 504, 820, 32, 8, BG_B, B, 1.6)
  tx(c, '16 bits (fp16 / bf16)  ·  7B × 2 B', 124, 525, WH, 13, 1, 700)
  tx(c, '≈ 14 GB', 948, 526, BL, 18, 1, 700)

  // 4-bit compressed quarter bar (animates from 820 -> 205!)
  const w4 = lerp(820, 205, pComp)
  rrect(c, 108, 550, w4, 32, 8, BG_G, GL, 2)
  tx(c, '4 bits (NF4)', 124, 571, WH, 13, 1, 700)
  tx(c, '≈ 3,5 GB   (4× MENOS · SOLO PESOS)', 336, 572, GL, 16, 1, 700)

  pill(c, 640, 622, 'CUANTIZAR = REDONDEAR DECIMALES · 16 NIVELES NF4 + DOBLE CUANTIZACIÓN', GL, BG_G, G, 11.8)
}

// ============================================================================
// C17 — Mito desmontado: QLoRA guarda en 4 bits, opera en bfloat16 + Paged Optimizers
// ============================================================================
function drawC17(e: Curso4Env) {
  const { c, cp, t } = e
  beatHead(c, 'QLoRA por dentro:', '4 bits al guardar, 16 bits al operar')

  const pCompute = eo(pr(cp, 0.28, 0.56))
  const pPaged = eo(pr(cp, 0.64, 0.88))

  // STATION 1 (Left): Compact 4-bit NF4 Storage Vault
  rrect(c, 72, 184, 266, 388, 18, BG_B, B, 2)
  drawLock(c, 312, 214, BL)
  tx(c, 'ALMACÉN EN VRAM', 205, 218, BL, 12, 1, 700, 'center')
  rrect(c, 98, 256, 214, 134, 14, DK, B, 1.8)
  tx(c, 'BASE CONGELADA', 205, 298, WH, 15.5, 1, 700, 'center')
  tx(c, 'NF4 · 4 BITS', 205, 332, GL, 21, 1, 700, 'center')
  tx(c, '≈ 4× menos VRAM', 205, 364, BL, 12.5, 1, 700, 'center')
  rrect(c, 98, 424, 214, 116, 12, BG_R, RL, 1.5)
  tx(c, '✗ MITO DESMONTADO', 205, 458, RL, 11.5, 1, 700, 'center')
  tx(c, 'NO entrena ni', 205, 490, WH, 15, 0, 500, 'center')
  tx(c, 'multiplica en 4 bits', 205, 514, WH, 15, 0, 500, 'center')

  // STATION 2 (Center): On-the-fly bfloat16 Compute Chamber + 16-bit LoRA A·B
  fade(c, pCompute, () => {
    arrow(c, 344, 326, 436, 326, pCompute, GL, 3)
    tx(c, 'descuantiza', 390, 298, GL, 11, 1, 700, 'center')
    tx(c, 'al vuelo', 390, 314, GL, 11, 1, 700, 'center')

    rrect(c, 442, 184, 372, 388, 18, CARD, GL, 2.2)
    tx(c, 'CÁMARA DE CÁLCULO · 16 BITS', 628, 218, GL, 12.5, 1, 700, 'center')

    // Expanded bfloat16 temporary block
    rrect(c, 472, 246, 312, 114, 14, BG_G, GL, 2)
    tx(c, 'bfloat16 (16 bits)', 628, 294, WH, 22, 1, 700, 'center')
    tx(c, 'Operaciones matriciales en alta precisión', 628, 330, GL, 13.5, 0, 400, 'center')

    // 16-bit Trainable LoRA A·B below
    rrect(c, 472, 412, 312, 126, 14, BG_S, S, 2.2)
    tx(c, 'LORA (A y B) · 16 BITS', 628, 448, WH, 17, 1, 700, 'center')
    tx(c, 'Entrenables + gradientes en 16 bits', 628, 480, SL, 14, 0, 500, 'center')
    tx(c, '← gradientes solo vuelven aquí', 628, 512, Y, 12.5, 1, 700, 'center')

    // Vertical link between bfloat16 compute & LoRA
    quadRibbon(c, 628, 362, 658, 386, 628, 410, pCompute, Y, 3, 0, t * 0.8)
  })

  // STATION 3 (Right): Paged Optimizers -> CPU RAM safety valve!
  fade(c, pPaged, () => {
    rrect(c, 850, 184, 356, 388, 18, CARD, Y, 1.8)
    tx(c, 'PAGED OPTIMIZERS', 1028, 218, Y, 12.5, 1, 700, 'center')
    tx(c, 'Válvula contra CUDA Out Of Memory', 1028, 244, DIM, 13.5, 0, 400, 'center')

    // GPU Optimizer peak box
    rrect(c, 882, 272, 292, 92, 12, BG_R, RL, 1.6)
    tx(c, 'PICO EN GPU (secuencia larga)', 1028, 302, RL, 11.5, 1, 700, 'center')
    tx(c, 'Estado del optimizador', 1028, 336, WH, 16, 0, 500, 'center')

    // Animated pages flowing down to CPU RAM
    quadRibbon(c, 1028, 368, 1054, 412, 1028, 452, pPaged, Y, 3.4, 0, t * 0.75)
    tx(c, 'páginas temporales', 1114, 414, Y, 11, 1, 700, 'center')

    // CPU RAM safety bank
    rrect(c, 882, 456, 292, 90, 12, BG_G, GL, 1.8)
    tx(c, 'RAM DE LA CPU', 1028, 492, WH, 17, 1, 700, 'center')
    tx(c, 'Libera VRAM y evita caída OOM', 1028, 522, GL, 13, 0, 500, 'center')
  })

  pill(c, 640, 622, 'QLORA = BASE CONGELADA NF4 (4-BIT) + CÓMPUTO BFLOAT16 + LORA (16-BIT) + PAGED OPTIMIZERS', WH, DK, GL, 11.2)
}

// ============================================================================
// C18 — Lab real 06: QLoRA en DistilBERT + IMDB (q_lin, k_lin, v_lin · SEQ_CLS)
// ============================================================================
function drawC18(e: Curso4Env) {
  const { c, cp } = e
  beatHead(c, 'Lab real QLoRA:', 'DistilBERT en 4 bits clasificando IMDB')

  const pBnb = eo(pr(cp, 0.14, 0.42))
  const pDistil = eo(pr(cp, 0.42, 0.72))
  const pOut = eo(pr(cp, 0.72, 0.9))

  // LEFT: BitsAndBytesConfig + Architecture naming contrast
  fade(c, pBnb, () => {
    rrect(c, 76, 166, 470, 260, 18, CARD, BL, 1.8)
    tx(c, 'BITSANDBYTESCONFIG (HF)', 104, 198, BL, 12)
    const lines = [
      'load_in_4bit = True',
      'bnb_4bit_quant_type = "nf4"',
      'bnb_4bit_use_double_quant = True',
      'bnb_4bit_compute_dtype = bfloat16',
    ]
    lines.forEach((ln, i) => {
      rrect(c, 102, 218 + i * 48, 418, 38, 8, DK, i === 3 ? GL : BD, i === 3 ? 1.6 : 1.1)
      tx(c, ln, 118, 242 + i * 48, i === 3 ? GL : WH, 13.5, 1, 700)
    })

    // Crucial naming difference card below
    rrect(c, 76, 448, 470, 138, 16, BG_Y, Y, 1.6)
    tx(c, 'OJO · target_modules DEPENDE DEL MODELO', 104, 480, Y, 11.5)
    tx(c, 'LLM causal (CAUSAL_LM):  ["q_proj", "v_proj"]', 104, 518, DIM, 13)
    tx(c, 'DistilBERT (SEQ_CLS):    ["q_lin", "k_lin", "v_lin"]', 104, 552, WH, 13)
  })

  // RIGHT: DistilBERT 4-bit + LoRA cartridge classifying movie review!
  fade(c, pDistil, () => {
    arrow(c, 550, 316, 594, 316, pDistil, GL, 2.8)
    rrect(c, 600, 166, 604, 420, 18, CARD, S, 2)
    tx(c, 'DISTILBERT-BASE-UNCASED · NF4 + LORA', 630, 200, SL, 12.5)
    pill(c, 1094, 182, 'TaskType.SEQ_CLS', GL, BG_G, G, 11.5)

    // Input movie review
    rrect(c, 630, 230, 544, 52, 10, DK, BL, 1.4)
    tx(c, 'Entrada IMDB: «Me encantó la película»', 902, 262, WH, 17, 0, 500, 'center')

    arrow(c, 902, 286, 902, 320, pDistil, BL, 2.4)

    // 3 Attention projection sockets with orange LoRA branches attached cleanly inside
    const socks = ['q_lin', 'k_lin', 'v_lin']
    socks.forEach((sk, i) => {
      const sx = 636 + i * 184
      rrect(c, sx, 324, 164, 126, 12, BG_B, B, 1.8)
      tx(c, sk, sx + 82, 358, WH, 19, 1, 700, 'center')
      tx(c, 'NF4 4-bit', sx + 82, 384, BL, 11.5, 1, 700, 'center')
      rrect(c, sx + 18, 404, 128, 30, 7, BG_S, S, 1.6)
      tx(c, '+ LoRA (r=16)', sx + 82, 424, SL, 11, 1, 700, 'center')
    })

    // Output 2 IMDB classes
    fade(c, pOut, () => {
      arrow(c, 902, 454, 902, 490, pOut, GL, 2.8)
      rrect(c, 630, 496, 256, 66, 12, BG_G, GL, 2.2)
      tx(c, '✓ POSITIVA (num_labels=2)', 758, 536, WH, 14.5, 1, 700, 'center')
      rrect(c, 918, 496, 256, 66, 12, DK, BD, 1.2)
      tx(c, 'NEGATIVA', 1046, 536, DIM, 15, 1, 700, 'center')
    })
  })

  pill(c, 640, 622, 'QLORA TAMBIÉN SIRVE PARA CLASIFICADORES · NO SOLO PARA GRANDES LLMS GENERATIVOS', GL, BG_G, G, 11.5)
}

// ============================================================================
// C19 — Consola industrial de 5 decisiones según tu restricción
// ============================================================================
function drawC19(e: Curso4Env) {
  const { c, cp } = e
  beatHead(c, 'Consola de decisión:', 'qué técnica elegir según tu restricción')

  const routes = [
    { cond: 'Validar rápido una clasificación sencilla', tech: 'Solo cabeza congelada', col: BL, bg: BG_B, t0: 0.14 },
    { cond: 'Modelo pequeño + mucha GPU + tarea distinta', tech: 'Full Fine-Tuning', col: Y, bg: BG_Y, t0: 0.3 },
    { cond: 'Modelo mediano/grande + GPU decente + 0 latencia', tech: 'LoRA (estándar)', col: GL, bg: BG_G, t0: 0.46 },
    { cond: 'Modelo grande y la base no cabe en VRAM', tech: 'QLoRA (NF4 + bf16)', col: S, bg: BG_S, t0: 0.62 },
    { cond: 'Decenas de tareas sobre un único modelo base', tech: 'Soft Prompts / Adapters / Multi-LoRA', col: BL, bg: BG_B, t0: 0.76 },
  ]

  // Active detent index synced to cp
  let activeIdx = 2
  for (let i = 0; i < routes.length; i += 1) {
    if (cp >= routes[i].t0) activeIdx = i
  }

  // LEFT: Braun 5-position Rotary Constraint Selector Dial
  const dcx = 228
  const dcy = 382
  const dr = 128
  rrect(c, 76, 174, 304, 412, 18, CARD, BD, 1.5)
  tx(c, 'SELECTOR DE RESTRICCIÓN', dcx, 208, DIM, 11.5, 1, 700, 'center')

  c.save()
  c.beginPath()
  c.arc(dcx, dcy, dr, 0, Math.PI * 2)
  c.fillStyle = DK
  c.fill()
  c.strokeStyle = BD
  c.lineWidth = 2.4
  c.stroke()
  // 5 radial detent marks on right side of dial
  for (let i = 0; i < 5; i += 1) {
    const a = -0.82 + i * 0.41
    const mx = dcx + Math.cos(a) * (dr - 14)
    const my = dcy + Math.sin(a) * (dr - 14)
    dot(c, mx, my, i === activeIdx ? 7 : 4.5, i === activeIdx ? routes[i].col : FAIN, i === activeIdx ? 12 : 0)
  }
  const needleA = -0.82 + activeIdx * 0.41
  line(c, dcx, dcy, dcx + Math.cos(needleA) * (dr - 28), dcy + Math.sin(needleA) * (dr - 28), routes[activeIdx].col, 4)
  dot(c, dcx, dcy, 16, routes[activeIdx].col, 14)
  dot(c, dcx, dcy, 6, DK)
  c.restore()

  tx(c, `RUTA 0${activeIdx + 1} / 05`, dcx, 548, routes[activeIdx].col, 14, 1, 700, 'center')

  // RIGHT: 5 clean horizontal constraint -> technique rails
  routes.forEach((rt, i) => {
    const ry = 174 + i * 84
    const lit = cp >= rt.t0
    const isCur = i === activeIdx
    const isLoRA = i === 2
    fade(c, lit ? 1 : 0.32, () => {
      rrect(c, 412, ry, 792, 72, 14, isCur || isLoRA ? rt.bg : CARD, isCur || isLoRA ? rt.col : BD, isCur ? 2.4 : 1.4)
      tx(c, `0${i + 1}`, 434, ry + 42, rt.col, 14, 1, 700)
      tx(c, rt.cond, 468, ry + 42, WH, 15.5, 0, isCur ? 600 : 400)
      arrow(c, 822, ry + 36, 858, ry + 36, lit ? 1 : 0.3, rt.col, 2.2)
      tx(c, rt.tech, 872, ry + 42, rt.col, i === 4 ? 13.5 : 14.5, 1, 700)
    })
  })

  pill(c, 640, 622, 'ELIGE POR RESTRICCIÓN DE VRAM, LATENCIA Y NÚMERO DE TAREAS — NO POR MODA', GL, BG_G, G, 11.8)
}

// ============================================================================
// C20 — Auditoría anti-fallos reales + Maletín Base+LoRA+fc2 → Cierre periodista + Curso 05
// ============================================================================
function drawC20(e: Curso4Env) {
  const { c, cp, amp } = e
  const pFinal = eo(pr(cp, 0.56, 0.68))
  const pAuditOut = 1 - eo(pr(cp, 0.52, 0.6))

  if (pFinal < 0.45) {
    beatHead(c, 'Auditoría antes de celebrar:', 'controles y piezas a guardar')
  } else {
    beatHead(c, 'La prueba real:', 'datos nuevos y puente a Curso 05')
  }

  // PHASE A (cp 0..0.58): Real notebook checklist + 3-slot recovery briefcase
  fade(c, pAuditOut, () => {
    // Left: 4 real notebook checks
    rrect(c, 76, 166, 610, 418, 18, CARD, GL, 1.8)
    tx(c, 'CHECKLIST ANTI-TRAMPAS DE LOS NOTEBOOKS', 106, 200, GL, 12.5)
    const checks = [
      { k: '1 · Auditar requires_grad=True', d: 'En el lab PyTorch, GloVe seguía congelado en el supuesto Full FT.' },
      { k: '2 · Revisar batch_first=True', d: 'Evita que nn.TransformerEncoderLayer cruce frases distintas.' },
      { k: '3 · Máscara de padding × 2', d: 'Ignorar <pad> tanto en atención como al promediar tokens.' },
      { k: '4 · Confirmar trainer.train()', d: 'No confundir pesos precargados con un entrenamiento real.' },
    ]
    checks.forEach((ch, i) => {
      const cy = 224 + i * 86
      const a = eo(pr(cp, 0.06 + i * 0.08, 0.16 + i * 0.08))
      fade(c, Math.max(0.25, a), () => {
        rrect(c, 102, cy, 558, 72, 12, DK, GL, 1.4)
        tx(c, ch.k, 124, cy + 30, GL, 14.5, 1, 700)
        tx(c, ch.d, 124, cy + 56, PP, 13.5, 0, 400)
      })
    })

    // Right: 3-piece Recovery Briefcase (Base + LoRA + fc2)
    rrect(c, 724, 166, 480, 418, 18, CARD, S, 1.8)
    tx(c, 'QUÉ GUARDAR SI CAMBIASTE LA CABEZA', 754, 200, SL, 12)
    const pieces = [
      { n: '1 · Modelo Base', s: 'pesos congelados / preentrenados', col: B, bg: BG_B },
      { n: '2 · Matrices LoRA (A y B)', s: 'adaptación de bajo rango', col: S, bg: BG_S },
      { n: '3 · Cabeza nueva (fc2)', s: 'si la olvidas, pierdes el clasificador', col: G, bg: BG_G },
    ]
    pieces.forEach((pc, i) => {
      const py = 236 + i * 106
      rrect(c, 754, py, 420, 86, 14, pc.bg, pc.col, 2)
      tx(c, pc.n, 778, py + 36, WH, 17, 1, 700)
      tx(c, pc.s, 778, py + 64, pc.col, 13.5, 0, 500)
    })
  })

  // PHASE B (cp 0.56..1.0): Grand Journalist Bookend (unseen review + overfitting warning + Curso 05 bridge!)
  fade(c, pFinal, () => {
    // Left: Overfitting warning + Journalist testing a BRAND-NEW unseen review
    rrect(c, 76, 168, 566, 416, 18, CARD, GL, 2)
    tx(c, 'PRUEBA EN DATOS NUEVOS (0 DATA LEAKAGE)', 106, 202, GL, 12)

    rrect(c, 106, 224, 506, 84, 12, BG_Y, Y, 1.6)
    tx(c, '⚠ PEFT (< 1 %) NO ELIMINA EL OVERFITTING NI EL OLVIDO', 128, 256, Y, 11.5)
    tx(c, 'Datos repetitivos o demasiadas épocas sobreajustan igual.', 128, 286, PP, 14.5, 0, 400)

    // 3 isolated train / val / test trays
    const trays = [
      { k: 'TRAIN', col: BL, x: 106 },
      { k: 'VAL', col: Y, x: 280 },
      { k: 'TEST (nuevo)', col: GL, x: 454 },
    ]
    trays.forEach(tr => {
      rrect(c, tr.x, 330, 158, 44, 10, DK, tr.col, 1.6)
      tx(c, tr.k, tr.x + 79, 357, tr.col, 12.5, 1, 700, 'center')
    })

    // Unseen review card for our journalist!
    rrect(c, 106, 404, 506, 152, 14, BG_G, GL, 2)
    tx(c, 'CRÍTICA INÉDITA PARA NUESTRO PERIODISTA', 130, 436, GL, 11.5)
    tx(c, '«La película me decepcionó»', 130, 478, WH, 22, 0, 500)
    pill(c, 222, 504, '→ NEGATIVA (VERIFICADA)', WH, DK, G, 12)

    // Right: Orthogonal Axes Bridge into Curso 05 (SFT + LoRA + Preferences)
    rrect(c, 680, 168, 524, 416, 18, CARD, S, 2)
    tx(c, 'SIGUIENTE PARADA · CURSO 05', 710, 202, SL, 12.5)
    tx(c, 'SFT + LoRA y', 710, 256, WH, 32, 0, 600)
    tx(c, 'Reward Modeling', 710, 296, S, 32, 0, 600)

    // Mini orthogonal badge
    rrect(c, 710, 332, 464, 108, 14, BG_S, S, 1.8)
    dot(c, 736, 386, 6.5 + amp * 1.8, SL, 12)
    tx(c, 'EJE TAREA: Instruction Tuning (SFT) + Juez', 762, 374, WH, 15.5, 0, 500)
    tx(c, 'EJE PESOS: LoRA eficiente sobre OPT-350M', 762, 406, SL, 14.5, 0, 400)

    rrect(c, 710, 464, 464, 92, 14, DK, BL, 1.5)
    tx(c, 'De clasificar reseñas → a enseñar a', 736, 500, PP, 16.5, 0, 400)
    tx(c, 'OBEDECER plantillas y JUZGAR preferencias', 736, 530, GL, 16.5, 0, 600)

    pill(c, 640, 622, '¿QUÉ QUIERO ENSEÑAR?  ·  ¿QUÉ PESOS DEJO MOVER?  ·  ¿CÓMO LO COMPRUEBO?', WH, DK, GL, 11.8)
  })
}

const CUE_RENDERERS: ReadonlyArray<(e: Curso4Env) => void> = [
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

export function renderCurso4(e: Curso4Env) {
  const fn = CUE_RENDERERS[e.ci] ?? drawC01
  fn(e)
}
