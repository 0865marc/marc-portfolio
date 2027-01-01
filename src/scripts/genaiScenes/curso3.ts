// Bespoke high-craft Canvas 2.5D renderer for /genai/curso-3/
// 6 scenes · 20 single-focus cues synchronized to measured ElevenLabs RMS pauses.

export type Curso3Env = {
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
      const u = ((sparkPhase + s * 0.5) % 1) * k
      const m = 1 - u
      const sx = m * m * x0 + 2 * m * u * cx + u * u * x1
      const sy = m * m * y0 + 2 * m * u * cy + u * u * y1
      dot(c, sx, sy, Math.max(3, lw * 0.65), WH, 12)
    }
  }
  c.restore()
}

// 2.5D Isometric projection helper: (gx, gy, gz) -> (x, y)
function isoPt(ox: number, oy: number, gx: number, gy: number, gz: number, sx = 34, sy = 18, sz = 24): [number, number] {
  return [ox + (gx - gy) * sx, oy + (gx + gy) * sy - gz * sz]
}

// Draw extruded 2.5D isometric tile/slab
function isoSlab(
  c: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  gx: number,
  gy: number,
  gw: number,
  gd: number,
  gz: number,
  gh: number,
  topCol: string,
  leftCol: string,
  rightCol: string,
  strokeCol?: string,
  sx = 34,
  sy = 18,
  sz = 24,
) {
  const p = (x: number, y: number, z: number) => isoPt(ox, oy, x, y, z, sx, sy, sz)
  const t0 = p(gx, gy, gz + gh)
  const t1 = p(gx + gw, gy, gz + gh)
  const t2 = p(gx + gw, gy + gd, gz + gh)
  const t3 = p(gx, gy + gd, gz + gh)
  const b1 = p(gx + gw, gy, gz)
  const b2 = p(gx + gw, gy + gd, gz)
  const b3 = p(gx, gy + gd, gz)

  // Left visible face (gy + gd)
  c.beginPath()
  c.moveTo(t3[0], t3[1])
  c.lineTo(t2[0], t2[1])
  c.lineTo(b2[0], b2[1])
  c.lineTo(b3[0], b3[1])
  c.closePath()
  c.fillStyle = leftCol
  c.fill()

  // Right visible face (gx + gw)
  c.beginPath()
  c.moveTo(t1[0], t1[1])
  c.lineTo(t2[0], t2[1])
  c.lineTo(b2[0], b2[1])
  c.lineTo(b1[0], b1[1])
  c.closePath()
  c.fillStyle = rightCol
  c.fill()

  // Top face
  c.beginPath()
  c.moveTo(t0[0], t0[1])
  c.lineTo(t1[0], t1[1])
  c.lineTo(t2[0], t2[1])
  c.lineTo(t3[0], t3[1])
  c.closePath()
  c.fillStyle = topCol
  c.fill()
  if (strokeCol) {
    c.strokeStyle = strokeCol
    c.lineWidth = 1.2
    c.stroke()
  }
}

// Draw flat 2.5D diamond cell on an isometric floor
function isoCell(
  c: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  gx: number,
  gy: number,
  gz: number,
  size: number,
  fill: string,
  stroke: string,
  sx = 34,
  sy = 18,
  sz = 24,
) {
  const gap = 0.06
  const p = (x: number, y: number) => isoPt(ox, oy, x, y, gz, sx, sy, sz)
  const a = p(gx + gap, gy + gap)
  const b = p(gx + size - gap, gy + gap)
  const d = p(gx + size - gap, gy + size - gap)
  const e = p(gx + gap, gy + size - gap)
  c.beginPath()
  c.moveTo(a[0], a[1])
  c.lineTo(b[0], b[1])
  c.lineTo(d[0], d[1])
  c.lineTo(e[0], e[1])
  c.closePath()
  c.fillStyle = fill
  c.fill()
  c.strokeStyle = stroke
  c.lineWidth = 1.2
  c.stroke()
  return [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2] as [number, number]
}

// Draw crisp Braun-style park bench silhouette
function drawParkBench(c: CanvasRenderingContext2D, cx: number, cy: number, col: string) {
  c.save()
  c.strokeStyle = col
  c.fillStyle = 'rgba(16,185,129,0.14)'
  c.lineWidth = 2.2
  c.lineCap = 'round'
  // Backrest slats
  rrect(c, cx - 30, cy - 22, 60, 8, 3, 'rgba(16,185,129,0.2)', col, 1.6)
  rrect(c, cx - 30, cy - 11, 60, 8, 3, 'rgba(16,185,129,0.2)', col, 1.6)
  // Seat
  rrect(c, cx - 34, cy + 2, 68, 8, 3, 'rgba(16,185,129,0.28)', col, 1.8)
  // Legs
  line(c, cx - 26, cy + 10, cx - 26, cy + 24, col, 2.4)
  line(c, cx + 26, cy + 10, cx + 26, cy + 24, col, 2.4)
  line(c, cx - 24, cy - 22, cx - 24, cy + 2, col, 2)
  line(c, cx + 24, cy - 22, cx + 24, cy + 2, col, 2)
  c.restore()
}

// Draw crisp Braun-style bank building silhouette
function drawBankBuilding(c: CanvasRenderingContext2D, cx: number, cy: number, col: string) {
  c.save()
  c.strokeStyle = col
  c.fillStyle = 'rgba(255,90,31,0.18)'
  c.lineWidth = 2
  // Pediment roof triangle
  c.beginPath()
  c.moveTo(cx - 34, cy - 12)
  c.lineTo(cx, cy - 30)
  c.lineTo(cx + 34, cy - 12)
  c.closePath()
  c.fill()
  c.stroke()
  // Columns
  for (let i = -1; i <= 1; i += 1) {
    rrect(c, cx + i * 18 - 4, cy - 10, 8, 26, 2, 'rgba(255,90,31,0.22)', col, 1.5)
  }
  // Base steps
  rrect(c, cx - 36, cy + 16, 72, 7, 2, 'rgba(255,90,31,0.28)', col, 1.6)
  c.restore()
}

// Draw lock icon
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

// Perspective coordinate floor plane for vector space scenes
function drawCoordFloor(c: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number) {
  c.save()
  const topW = w * 0.62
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
  grad.addColorStop(1, 'rgba(96,165,250,0.08)')
  c.fillStyle = grad
  c.fill()
  c.strokeStyle = 'rgba(243,242,238,0.12)'
  c.lineWidth = 1.2
  c.stroke()
  // Perspective grid lines
  for (let i = 1; i < 6; i += 1) {
    const f = i / 6
    const gy = lerp(y0, y1, f * f * 0.4 + f * 0.6)
    const lx = lerp(x0, bx0, (gy - y0) / (y1 - y0))
    const rx = lerp(x1, bx1, (gy - y0) / (y1 - y0))
    line(c, lx, gy, rx, gy, 'rgba(243,242,238,0.06)', 1)
  }
  for (let i = 1; i < 8; i += 1) {
    const f = i / 8
    line(c, lerp(x0, x1, f), y0, lerp(bx0, bx1, f), y1, 'rgba(243,242,238,0.06)', 1)
  }
  c.restore()
}

// ============================================================================
// C01 — De «banco» fijo (Curso 02) a vectores contextuales en paralelo
// ============================================================================
function drawC01(e: Curso3Env) {
  const { c, cp, amp } = e
  beatHead(c, 'De vector fijo a', 'vectores contextuales')

  const pSplit = eio(pr(cp, 0.48, 0.78))
  const pLabels = eo(pr(cp, 0.66, 0.88))
  const ox = 640
  const oy = 520

  // 2.5D coordinate floor
  drawCoordFloor(c, 640, 445, 960, 290)
  dot(c, ox, oy, 6, FAIN)
  tx(c, 'ESPACIO VECTORIAL', 640, 566, FAIN, 11, 1, 700, 'center')

  // Phase A hint: RNN sequential memory fading (exits cleanly before split completes)
  fade(c, 1 - eo(pr(cp, 0.42, 0.54)), () => {
    rrect(c, 92, 158, 356, 76, 12, CARD, BD, 1.2)
    tx(c, 'MURO 1 · RNN SECUENCIAL', 112, 182, RL, 11)
    const words = ['El', 'banco', 'del', 'parque', '…']
    words.forEach((w, i) => {
      const a = 0.22 + i * 0.19
      tx(c, w, 114 + i * 64, 214, `rgba(243,242,238,${a.toFixed(2)})`, 14, 0, 500)
    })
    rrect(c, 832, 158, 356, 76, 12, CARD, BD, 1.2)
    tx(c, 'MURO 2 · WORD2VEC / GLOVE', 852, 182, SL, 11)
    tx(c, '1 único vector congelado para «banco»', 852, 214, PP, 14, 0, 400)
  })

  // Diverging 2.5D vectors from (ox, oy)
  const lx = lerp(ox, 330, pSplit)
  const ly = lerp(285, 310, pSplit)
  const rx = lerp(ox, 950, pSplit)
  const ry = lerp(285, 310, pSplit)

  // Contact shadow lines on floor
  line(c, ox, oy, lx, oy - 30 * pSplit, 'rgba(16,185,129,0.22)', 2, 1)
  line(c, ox, oy, rx, oy - 30 * pSplit, 'rgba(255,90,31,0.22)', 2, 1)

  // Before split: locked single arrow
  if (pSplit < 0.98) {
    fade(c, 1 - pSplit, () => {
      arrow(c, ox, oy, ox, 285, 1, S, 5)
      dot(c, ox, 285, 12 + amp * 3, S, 18)
      drawLock(c, ox, 240, SL)
      pill(c, ox, 192, '«banco» · 1 VECTOR FIJO', SL, BG_S, S, 12)
    })
  }

  // Split vectors
  if (pSplit > 0.02) {
    fade(c, cl(pSplit * 1.4), () => {
      // Left vector: parque
      arrow(c, ox, oy, lx, ly, 1, G, 4.5)
      dot(c, lx, ly, 10 + amp * 2.5, GL, 18)
      rrect(c, 102, 178, 392, 118, 16, BG_G, GL, 1.8)
      drawParkBench(c, 166, 236, GL)
      tx(c, 'CONTEXTO: PARQUE', 222, 212, GL, 11.5)
      tx(c, '«Me senté en el banco', 222, 242, WH, 18, 0, 500)
      tx(c, 'del parque»', 222, 268, GL, 18, 0, 500)

      // Right vector: hipoteca
      arrow(c, ox, oy, rx, ry, 1, S, 4.5)
      dot(c, rx, ry, 10 + amp * 2.5, SL, 18)
      rrect(c, 786, 178, 392, 118, 16, BG_S, S, 1.8)
      drawBankBuilding(c, 850, 238, SL)
      tx(c, 'CONTEXTO: HIPOTECA', 906, 212, SL, 11.5)
      tx(c, '«Pedí una hipoteca', 906, 242, WH, 18, 0, 500)
      tx(c, 'al banco»', 906, 268, SL, 18, 0, 500)
    })
  }

  // Dashed contextual separation span
  fade(c, pLabels, () => {
    line(c, lx + 24, ly, rx - 24, ry, 'rgba(243,242,238,0.45)', 1.8, 1)
    pill(c, 640, 296, '≠ DISTINTAS COORDENADAS', WH, DK, BD, 11.5)
    pill(c, 640, 622, 'TRANSFORMER · LEE EN PARALELO Y CONSTRUYE SIGNIFICADO CONTEXTUAL', GL, BG_G, G, 12)
  })
}

// ============================================================================
// C02 — Leer en paralelo pierde el orden («perro» vs «gato»)
// ============================================================================
function drawC02(e: Curso3Env) {
  const { c, cp } = e
  beatHead(c, 'Leer en paralelo', 'borra el orden')

  const pIn = eo(pr(cp, 0.02, 0.2))
  const pSwap = eio(pr(cp, 0.34, 0.6))
  const pBag = eo(pr(cp, 0.66, 0.86))

  const baseWords = ['El', 'perro', 'persigue', 'al', 'gato']
  const xs = [200, 410, 640, 860, 1070]
  const yTrack = 278

  // Floor seat markers (fade when bag-of-words problem appears)
  fade(c, pIn * (1 - pBag * 0.72), () => {
    line(c, 124, yTrack + 48, 1156, yTrack + 48, BD, 1.5)
    xs.forEach((x, i) => {
      tx(c, `pos ${i}`, x, yTrack + 72, FAIN, 11.5, 1, 700, 'center')
    })
  })

  // 5 3D word tiles — perro (idx 1) and gato (idx 4) physically arc in 2.5D depth
  fade(c, pIn, () => {
    baseWords.forEach((word, i) => {
      let wx = xs[i]
      let wy = yTrack
      let col = BD
      let fill = CARD
      let txtCol = PP
      if (i === 1) {
        // perro arcs forward (down) to slot 4
        wx = lerp(xs[1], xs[4], pSwap)
        wy = yTrack + Math.sin(pSwap * Math.PI) * 58
        col = S
        fill = BG_S
        txtCol = WH
      } else if (i === 4) {
        // gato arcs back (up) to slot 1
        wx = lerp(xs[4], xs[1], pSwap)
        wy = yTrack - Math.sin(pSwap * Math.PI) * 64
        col = B
        fill = BG_B
        txtCol = WH
      }
      const w = i === 2 ? 176 : i === 0 || i === 3 ? 112 : 148
      // Subtle 2.5D extrusion shadow
      rrect(c, wx - w / 2 + 5, wy - 28 + 7, w, 58, 12, 'rgba(0,0,0,0.45)')
      rrect(c, wx - w / 2, wy - 28, w, 58, 12, fill, col, i === 1 || i === 4 ? 2.2 : 1.4)
      tx(c, word, wx, wy + 8, txtCol, 24, 0, 500, 'center')
    })
  })

  // Story readout strip comparing the two stories
  fade(c, eo(pr(cp, 0.12, 0.28)), () => {
    const storyLeft = pSwap < 0.5
    rrect(c, 130, 162, 460, 44, 10, storyLeft ? BG_S : CARD, storyLeft ? S : BD, storyLeft ? 1.8 : 1.2)
    tx(c, '1) «El perro persigue al gato»', 360, 190, storyLeft ? WH : DIM, 16, 0, 500, 'center')
    rrect(c, 690, 162, 460, 44, 10, !storyLeft ? BG_B : CARD, !storyLeft ? B : BD, !storyLeft ? 1.8 : 1.2)
    tx(c, '2) «El gato persigue al perro»', 920, 190, !storyLeft ? WH : DIM, 16, 0, 500, 'center')
    tx(c, '≠', 640, 192, S, 24, 1, 700, 'center')
  })

  // Bottom: Bag-of-words collapse without positional signal
  fade(c, pBag, () => {
    arrow(c, 360, 356, 510, 434, pBag, SL, 2, 1)
    arrow(c, 920, 356, 770, 434, pBag, BL, 2, 1)
    rrect(c, 224, 440, 832, 146, 18, BG_R, RL, 1.8, 1)
    tx(c, 'SIN SEÑAL DE ORDEN · LA ATENCIÓN VE LA MISMA BOLSA DE PALABRAS', 640, 474, RL, 12, 1, 700, 'center')
    const bag = ['{', 'El,', 'perro,', 'persigue,', 'al,', 'gato', '}']
    tx(c, bag.join('  '), 640, 524, WH, 24, 1, 700, 'center')
    tx(c, '¿Quién persigue a quién? Imposible saberlo sin numerar cada asiento.', 640, 560, DIM, 15, 0, 400, 'center')
    pill(c, 640, 622, 'NECESITAMOS INYECTAR LA POSICIÓN EN CADA TOKEN', SL, BG_S, S, 12)
  })
}

// ============================================================================
// C03 — Relojes y Positional Encoding (sinusoidal / aprendido + 512 ↛ 10.000)
// ============================================================================
function drawC03(e: Curso3Env) {
  const { c, cp, t } = e
  beatHead(c, 'Positional Encoding:', 'relojes en cada asiento')

  const pWaves = eo(pr(cp, 0.06, 0.34))
  const pSum = eo(pr(cp, 0.36, 0.56))
  const pMyth = eo(pr(cp, 0.68, 0.88))

  // Left: 3 analog clock dials spinning at 3 speeds
  const freqs = [
    { name: 'RÁPIDO', col: S, speed: 3.4, freq: 2.3, y: 204 },
    { name: 'MEDIO', col: B, speed: 1.5, freq: 1.15, y: 288 },
    { name: 'LENTO', col: G, speed: 0.6, freq: 0.55, y: 372 },
  ]
  const waveX0 = 236
  const waveX1 = 1152

  freqs.forEach((f, idx) => {
    const cx = 128
    const cy = f.y
    const rad = 28
    // Clock dial
    c.save()
    c.fillStyle = CARD
    c.strokeStyle = f.col
    c.lineWidth = 2
    c.beginPath()
    c.arc(cx, cy, rad, 0, Math.PI * 2)
    c.fill()
    c.stroke()
    const ang = -Math.PI / 2 + t * f.speed + idx * 0.9
    line(c, cx, cy, cx + Math.cos(ang) * (rad - 6), cy + Math.sin(ang) * (rad - 6), WH, 2.4)
    dot(c, cx, cy, 3.5, f.col, 8)
    c.restore()
    tx(c, f.name, cx, cy + 42, f.col, 10, 1, 700, 'center')

    // Live 3D sinusoidal wave projecting horizontally from clock
    fade(c, pWaves, () => {
      c.save()
      c.strokeStyle = f.col
      c.lineWidth = 2.6
      c.beginPath()
      const maxX = lerp(waveX0, waveX1, pWaves)
      for (let x = waveX0; x <= maxX; x += 4) {
        const u = (x - waveX0) / 140
        const y = cy + Math.sin(u * f.freq + t * 0.55 + idx) * 24
        if (x === waveX0) c.moveTo(x, y)
        else c.lineTo(x, y)
      }
      c.stroke()
      c.restore()
    })
  })

  // 5 vertical sampling slices producing unique position fingerprints under each token
  const tokens = ['El', 'perro', 'persigue', 'al', 'gato']
  const tXs = [320, 505, 695, 885, 1070]
  fade(c, pSum, () => {
    tXs.forEach((x, i) => {
      line(c, x, 174, x, 424, 'rgba(243,242,238,0.22)', 1.3, 1)
      freqs.forEach((f, idx) => {
        const u = (x - waveX0) / 140
        const wy = f.y + Math.sin(u * f.freq + t * 0.55 + idx) * 24
        dot(c, x, wy, 5.5, WH, 10)
        dot(c, x, wy, 3.2, f.col)
      })
      rrect(c, x - 62, 434, 124, 52, 10, CARD, i === 1 ? S : BD, i === 1 ? 1.8 : 1.2)
      tx(c, `${tokens[i]}  +  p${i}`, x, 458, WH, 14.5, 1, 700, 'center')
      tx(c, `huella #${i}`, x, 476, i === 1 ? SL : GL, 10.5, 1, 700, 'center')
    })
  })

  // Formula & dual-option strip + bottom 512 -> 10.000 myth ruler
  fade(c, pSum, () => {
    pill(c, 370, 508, 'Entrada = Embedding + PositionalEncoding', WH, DK, BL, 12)
    pill(c, 920, 508, 'Sinusoidal fija (0 params)  |  Tabla nn.Embedding', GL, BG_G, G, 12)
  })

  fade(c, pMyth, () => {
    // Horizon ruler 0 .. 512 (solid green) -> 10.000 (dashed red)
    const ry = 592
    rrect(c, 92, ry - 26, 1096, 68, 14, CARD, BD, 1.3)
    line(c, 134, ry + 8, 636, ry + 8, G, 5)
    line(c, 668, ry + 8, 1140, ry + 8, R, 3.5, 1)
    dot(c, 134, ry + 8, 5, GL)
    dot(c, 636, ry + 8, 6, GL, 10)
    dot(c, 1140, ry + 8, 6, RL, 10)
    tx(c, '0', 134, ry - 6, GL, 11.5, 1, 700, 'center')
    tx(c, '512 tokens (entrenado)', 636, ry - 6, GL, 12, 1, 700, 'center')
    tx(c, '10.000 (calculable ≠ practicado)', 924, ry - 6, RL, 12, 1, 700, 'center')
    tx(c, 'La fórmula sinusoidal NO regala longitud infinita fuera del rango entrenado', 640, ry + 30, DIM, 12.5, 0, 400, 'center')
  })
}

// ============================================================================
// C04 — Biblioteca Q·K·V en «La película no es buena»
// ============================================================================
function drawC04(e: Curso3Env) {
  const { c, cp, t, amp } = e
  beatHead(c, 'Atención Q·K·V:', 'como buscar en una biblioteca')

  const pFull = eo(pr(cp, 0.14, 0.34))
  const pNo = eo(pr(cp, 0.32, 0.48))
  const pQ = eo(pr(cp, 0.52, 0.68))
  const pK = eo(pr(cp, 0.66, 0.8))
  const pV = eo(pr(cp, 0.75, 0.9))

  const words = ['La', 'película', 'no', 'es', 'buena']
  const keys = ['artículo', 'sustantivo', 'NEGACIÓN', 'verbo', 'adjetivo']
  const bXs = [180, 390, 620, 830, 1050]
  const shelfY = 472

  // 2.5D Wooden/Graphite Library Shelf
  fade(c, pFull, () => {
    rrect(c, 92, shelfY, 1096, 16, 4, 'rgba(243,242,238,0.1)', BD, 1.2)
  })

  // 5 2.5D vertical books on the shelf
  words.forEach((word, i) => {
    const x = bXs[i]
    const isBuena = i === 4
    const isNo = i === 2
    const vis = isBuena ? 1 : pFull
    fade(c, vis, () => {
      const bw = i === 1 ? 156 : 138
      const bh = isBuena ? 148 : isNo ? 148 : 132
      const by = shelfY - bh
      const border = isBuena ? G : isNo && pNo > 0.2 ? S : BD
      const fill = isBuena ? BG_G : isNo && pNo > 0.2 ? BG_S : CARD

      // 3D book side depth
      c.beginPath()
      c.moveTo(x + bw / 2, by)
      c.lineTo(x + bw / 2 + 16, by - 10)
      c.lineTo(x + bw / 2 + 16, shelfY - 10)
      c.lineTo(x + bw / 2, shelfY)
      c.closePath()
      c.fillStyle = isBuena ? 'rgba(16,185,129,0.25)' : isNo && pNo > 0.2 ? 'rgba(255,90,31,0.28)' : 'rgba(255,255,255,0.06)'
      c.fill()
      // Top pages edge
      c.beginPath()
      c.moveTo(x - bw / 2, by)
      c.lineTo(x - bw / 2 + 16, by - 10)
      c.lineTo(x + bw / 2 + 16, by - 10)
      c.lineTo(x + bw / 2, by)
      c.closePath()
      c.fillStyle = 'rgba(243,242,238,0.12)'
      c.fill()

      // Book spine front
      rrect(c, x - bw / 2, by, bw, bh, 10, fill, border, isBuena || isNo ? 2.2 : 1.3)
      tx(c, word, x, by + 68, WH, 25, 0, 500, 'center')

      // K · Key label on spine top
      fade(c, pK, () => {
        rrect(c, x - bw / 2 + 10, by + 12, bw - 20, 24, 6, isNo ? BG_S : BG_B, isNo ? SL : BL, 1.2)
        tx(c, `K: ${keys[i]}`, x, by + 28, isNo ? SL : BL, 10, 1, 700, 'center')
      })

      // V · Value core glowing at bottom of book
      fade(c, pV, () => {
        rrect(c, x - bw / 2 + 12, by + bh - 42, bw - 24, 28, 7, isNo ? BG_G : CARD, isNo ? GL : FAIN, isNo ? 1.6 : 1)
        tx(c, isNo ? 'V: invierte' : 'V: sentido', x, by + bh - 23, isNo ? GL : DIM, 10.5, 1, 700, 'center')
      })
    })
  })

  // Q · Query probe launching from «buena» scanning K labels and locking onto «no»
  fade(c, pQ, () => {
    pill(c, 1050, 212, 'Q · QUERY («¿quién me modifica?»)', SL, BG_S, S, 11.5)
    // Weak scan arcs to others
    ;[0, 1, 3].forEach(idx => {
      quadRibbon(c, 1050, 316, (1050 + bXs[idx]) / 2, 180 + idx * 16, bXs[idx], 332, pQ, 'rgba(96,165,250,0.28)', 1.6, 1)
    })
    // Strong primary lock arc from buena -> no
    quadRibbon(c, 1030, 314, 825, 168, 626, 314, pQ, S, 4.2 + amp * 1.4, 0, t * 0.65)
    dot(c, 626, 314, 7 + amp * 2, SL, 16)
  })

  // Clean 3-part legend cards below shelf
  fade(c, pQ, () => {
    const cards = [
      { k: 'Q · QUERY', d: 'Lo que busca cada palabra', col: SL, bg: BG_S, a: pQ },
      { k: 'K · KEY', d: 'Etiqueta que ofrece cada libro', col: BL, bg: BG_B, a: pK },
      { k: 'V · VALUE', d: 'Contenido real que se mezcla', col: GL, bg: BG_G, a: pV },
    ]
    cards.forEach((it, i) => {
      fade(c, it.a, () => {
        const cx = 104 + i * 372
        rrect(c, cx, 520, 344, 78, 14, it.bg, it.col, 1.5)
        tx(c, it.k, cx + 20, 550, it.col, 13)
        tx(c, it.d, cx + 20, 578, PP, 16, 0, 400)
      })
    })
  })
}

// ============================================================================
// C05 — Saturación 40 vs 2 y el divisor √d_k (osciloscopio analítico real)
// ============================================================================
function drawC05(e: Curso3Env) {
  const { c, cp, amp } = e
  beatHead(c, 'Sin ÷ √d_k,', 'softmax se satura y muere el gradiente')

  const pRaw = eo(pr(cp, 0.08, 0.36))
  const pSat = eo(pr(cp, 0.34, 0.56))
  const pScale = eio(pr(cp, 0.64, 0.88))

  // Panoramic oscilloscope frame
  const ox = 80
  const oy = 166
  const ow = 1120
  const oh = 412
  rrect(c, ox, oy, ow, oh, 18, DK, BD, 1.6)

  // Grid & axes (shifted cleanly right of the raw-scores card so zero overlap)
  const gx0 = 336
  const gx1 = 1144
  const gyTop = 216
  const gyBot = 516
  const gxMid = (gx0 + gx1) / 2

  for (let i = 0; i <= 4; i += 1) {
    const y = lerp(gyBot, gyTop, i / 4)
    line(c, gx0, y, gx1, y, 'rgba(243,242,238,0.07)', 1)
    tx(c, `${i * 25} %`, gx0 - 14, y + 4, FAIN, 11, 1, 700, 'right')
  }
  line(c, gxMid, gyTop - 8, gxMid, gyBot + 8, 'rgba(243,242,238,0.14)', 1.2, 1)
  tx(c, '0', gxMid, gyBot + 24, FAIN, 11, 1, 700, 'center')
  tx(c, 'DIFERENCIA DE PUNTUACIÓN  Δ = s₁ − s₂', gxMid, gyBot + 44, DIM, 11.5, 1, 700, 'center')
  tx(c, 'SOFTMAX', gx0 - 14, gyTop - 18, BL, 11, 1, 700, 'right')

  // True mathematical sigmoid curve: map z in [-8, 8] -> [gx0, gx1]
  const sig = (z: number) => 1 / (1 + Math.exp(-z))
  const toX = (z: number) => lerp(gx0, gx1, (z + 8) / 16)
  const toY = (yVal: number) => lerp(gyBot, gyTop, yVal)

  // Danger saturation zone highlight
  rrect(c, toX(4.4), gyTop - 16, toX(8) - toX(4.4), 34, 8, 'rgba(239,68,68,0.12)', 'rgba(239,68,68,0.35)', 1, 1)
  tx(c, 'ZONA SATURADA (gradiente ≈ 0)', (toX(4.4) + toX(8)) / 2, gyTop + 5, RL, 10.5, 1, 700, 'center')

  // Healthy steep zone highlight
  fade(c, pScale, () => {
    rrect(c, toX(-2.2), gyTop + 34, toX(2.2) - toX(-2.2), gyBot - gyTop - 52, 8, 'rgba(16,185,129,0.08)', 'rgba(16,185,129,0.32)', 1, 1)
    tx(c, 'ZONA VIVA (pendiente alta)', gxMid, gyBot - 10, GL, 10.5, 1, 700, 'center')
  })

  // Sigmoid polyline
  c.save()
  c.strokeStyle = BL
  c.lineWidth = 3.2
  c.beginPath()
  for (let i = 0; i <= 120; i += 1) {
    const z = -8 + (i / 120) * 16
    const x = toX(z)
    const y = toY(sig(z))
    if (i === 0) c.moveTo(x, y)
    else c.lineTo(x, y)
  }
  c.stroke()
  c.restore()

  // Left score badge completely clear of plot axes: 40 vs 2
  fade(c, pRaw, () => {
    rrect(c, 104, 212, 166, 174, 14, CARD, RL, 1.5)
    tx(c, 'Q · Kᵀ SIN ESCALAR', 187, 238, RL, 10.5, 1, 700, 'center')
    rrect(c, 134, 260, 38, 86, 6, BG_R, RL, 1.6)
    tx(c, '40', 153, 308, WH, 16, 1, 700, 'center')
    rrect(c, 202, 326, 38, 20, 4, BG_B, BL, 1.4)
    tx(c, '2', 221, 318, BL, 15, 1, 700, 'center')
    tx(c, 'diferencia enorme', 187, 372, DIM, 11.5, 0, 400, 'center')
  })

  // Saturated point on plateau (z = 7.2 representing 40 vs 2 off-scale)
  const zSat = 7.2
  const sxSat = toX(zSat)
  const sySat = toY(sig(zSat))
  fade(c, pSat, () => {
    // Flat horizontal red tangent
    line(c, sxSat - 54, sySat, sxSat + 36, sySat, R, 3.2)
    dot(c, sxSat, sySat, 8.5, R, 16)
    pill(c, sxSat - 94, sySat + 24, '> 99,999 % · GRADIENTE PLANO', RL, BG_R, R, 11)
  })

  // Animated scaled operating point sliding down to steep slope via ÷ √d_k
  fade(c, pScale, () => {
    const zCur = lerp(zSat, 0.95, pScale)
    const cx = toX(zCur)
    const cy = toY(sig(zCur))
    // Analytical slope in screen coords
    const sVal = sig(zCur)
    const dydz = sVal * (1 - sVal)
    const dx = 72
    const scaleY = (gyTop - gyBot) / ((gx1 - gx0) / 16)
    const dy = dydz * scaleY * dx
    const len = Math.hypot(dx, dy)
    const ux = (dx / len) * 66
    const uy = (dy / len) * 66

    // Lens badge placed cleanly LEFT of emerald point (zero collision with red plateau pill!)
    pill(c, cx - 104, cy - 38, '÷ √d_k', WH, BG_G, GL, 13)
    // Vibrant emerald tangent
    line(c, cx - ux, cy - uy, cx + ux, cy + uy, GL, 3.6)
    dot(c, cx, cy, 9 + amp * 2.5, G, 18)
    dot(c, cx, cy, 4, WH)
    tx(c, 'Pendiente viva →', cx + 92, cy + 32, GL, 14, 0, 500)
    tx(c, 'gradientes saludables', cx + 92, cy + 52, DIM, 13, 0, 400)
  })

  // Bottom equation pill
  fade(c, pScale, () => {
    pill(c, 640, 614, 'scores = (Q · Kᵀ) / √d_k  →  EVITA SATURAR SOFTMAX', GL, BG_G, G, 12.5)
  })
}

// ============================================================================
// C06 — dim=-1 (nunca dim=0) y mezcla ponderada de Values (65/25/10 ej.)
// ============================================================================
function drawC06(e: Curso3Env) {
  const { c, cp, t, amp } = e
  beatHead(c, 'Normalizar por fila', 'y mezclar los Values')

  const pDimCheck = 1 - eo(pr(cp, 0.34, 0.44))
  const pBugOut = 1 - eo(pr(cp, 0.17, 0.22))
  const pFix = eo(pr(cp, 0.23, 0.31))
  const pBlend = eo(pr(cp, 0.4, 0.56))
  const pFlow = eo(pr(cp, 0.54, 0.84))

  // PHASE A (cp 0..0.44): Catch dim=0 bug vs dim=-1 row normalization cleanly
  fade(c, pDimCheck, () => {
    const mx = 368
    const my = 200
    const cell = 74
    const toks = ['La', 'película', 'no', 'es', 'buena']
    rrect(c, mx - 88, my - 36, 488, 434, 18, CARD, BD, 1.4)
    tx(c, 'MATRIZ DE PUNTUACIONES (Q × K)', mx + 156, my - 10, DIM, 12, 1, 700, 'center')
    toks.forEach((w, r) => {
      tx(c, w, mx - 14, my + r * cell + 44, r === 4 ? GL : DIM, 12, 1, 700, 'right')
      toks.forEach((_, col) => {
        const isBugCol = col === 2 && pFix < 0.2
        const isFixRow = r === 4 && pFix >= 0.2
        rrect(
          c,
          mx + col * cell + 6,
          my + r * cell + 10,
          cell - 12,
          cell - 12,
          8,
          isFixRow ? BG_G : isBugCol ? BG_R : 'rgba(255,255,255,0.03)',
          isFixRow ? GL : isBugCol ? RL : BD,
          isFixRow || isBugCol ? 2 : 1,
        )
      })
    })
    // Red dim=0 error exits cleanly before green dim=-1 enters (zero ghosting & zero border overlap!)
    fade(c, pBugOut, () => {
      rrect(c, mx + 2 * cell + 2, my + 4, cell - 4, 5 * cell - 2, 10, 'none', R, 3)
      pill(c, 1018, 320, '✗ dim=0 mezcla preguntas', RL, BG_R, R, 12.5)
    })
    fade(c, pFix, () => {
      rrect(c, mx + 2, my + 4 * cell + 6, 5 * cell - 4, cell - 4, 10, 'none', GL, 3)
      pill(c, 1018, 504, '✓ dim=-1 · Σ fila = 1', GL, BG_G, G, 12.5)
    })
  })

  // PHASE B (cp 0.40..1.0): Full-stage Value ribbons converging into «buena»
  fade(c, pBlend, () => {
    const words = ['La', 'película', 'no', 'es', 'buena']
    const pcts = ['3 %', '4 %', '65 %', '3 %', '25 %']
    const xs = [170, 380, 610, 830, 1060]
    const yTok = 232

    // Top row normalization badge
    pill(c, 224, 152, '✓ softmax(..., dim=-1) → Σ = 100 %', GL, BG_G, G, 11.5)
    pill(c, 1054, 152, 'EJEMPLO ILUSTRATIVO', BL, BG_B, B, 11.5)

    // 5 Token cards + weight bars
    words.forEach((w, i) => {
      const isNo = i === 2
      const isBuena = i === 4
      const bw = i === 1 ? 156 : 136
      rrect(c, xs[i] - bw / 2, yTok, bw, 76, 12, isNo ? BG_S : isBuena ? BG_G : CARD, isNo ? S : isBuena ? GL : BD, isNo || isBuena ? 2.2 : 1.3)
      tx(c, w, xs[i], yTok + 34, WH, 22, 0, 500, 'center')
      tx(c, pcts[i], xs[i], yTok + 60, isNo ? SL : isBuena ? GL : BL, 13.5, 1, 700, 'center')
    })

    // Target contextual vector at bottom center
    const txOut = 640
    const tyOut = 502

    // Tapered luminous ribbons carrying Value content proportional to weights
    const weights = [0.03, 0.04, 0.65, 0.03, 0.25]
    xs.forEach((x, i) => {
      const w = weights[i]
      const col = i === 2 ? S : i === 4 ? G : B
      const lw = i === 2 ? 12 : i === 4 ? 6.5 : 2.2
      const cx = lerp(x, txOut, 0.5)
      const cy = i === 2 ? 404 : 428
      quadRibbon(c, x, yTok + 78, cx, cy, txOut + (i - 2) * 32, tyOut - 42, pFlow, col, lw, w < 0.1 ? 1 : 0, w >= 0.2 ? t * 0.7 : undefined)
    })

    // Label on dominant ribbons (cleanly separated from orange ribbon & output box)
    fade(c, pFlow, () => {
      pill(c, 506, 356, '65 % · V(«no»)', SL, DK, S, 12)
      pill(c, 928, 384, '25 % · propia', GL, DK, G, 11.5)
      tx(c, '10 % repartido', 284, 412, BL, 11.5, 1, 700, 'center')

      // Resulting contextual vector prism
      rrect(c, 356, tyOut - 40, 568, 86, 16, BG_S, S, 2.4)
      dot(c, 390, tyOut + 3, 8 + amp * 2.5, SL, 16)
      tx(c, 'NUEVO VECTOR CONTEXTUAL DE «buena»', 416, tyOut - 8, SL, 11.5)
      tx(c, '«buena» + 65 % «no»  →  SENTIDO INVERTIDO', 416, tyOut + 24, WH, 20, 0, 500)
    })

    pill(c, 640, 622, 'Attention(Q, K, V) = softmax(Q·Kᵀ / √d_k, dim=-1) · V', WH, DK, BL, 12.5)
  })
}

// ============================================================================
// C07 — Self-Attention y el coste cuadrático O(S²) (malla isométrica S×S → 4×)
// ============================================================================
function drawC07(e: Curso3Env) {
  const { c, cp, t } = e
  beatHead(c, 'Self-Attention:', 'duplicar la frase cuesta 4× más')

  const pBase = eo(pr(cp, 0.06, 0.34))
  const pGrow = eio(pr(cp, 0.44, 0.8))

  // Camera smoothly pulls back as grid doubles from 4x4 -> 8x8
  const ox = lerp(520, 445, pGrow)
  const oy = lerp(260, 190, pGrow)
  const sx = lerp(42, 31, pGrow)
  const sy = lerp(21, 15.5, pGrow)
  const nBase = 4

  // Draw base S x S isometric grid (orange)
  fade(c, pBase, () => {
    for (let r = 0; r < nBase; r += 1) {
      for (let col = 0; col < nBase; col += 1) {
        const pulse = 0.14 + 0.12 * Math.sin(t * 2.5 + r * 0.7 + col * 0.5)
        isoCell(c, ox, oy, col, r, 0, 1, `rgba(255,90,31,${pulse.toFixed(2)})`, 'rgba(255,133,89,0.6)', sx, sy, 20)
      }
    }
  })

  // Unfold the 3 additional quadrants (2S x 2S)
  if (pGrow > 0.02) {
    fade(c, pGrow, () => {
      for (let r = 0; r < nBase * 2; r += 1) {
        for (let col = 0; col < nBase * 2; col += 1) {
          if (r < nBase && col < nBase) continue
          const dist = Math.max(r, col) - nBase
          const cellA = eo(pr(pGrow, dist * 0.16, 0.35 + dist * 0.16))
          if (cellA <= 0.02) continue
          isoCell(
            c,
            ox,
            oy,
            col,
            r,
            -(1 - cellA) * 0.8,
            1,
            `rgba(96,165,250,${(0.13 * cellA).toFixed(2)})`,
            `rgba(147,197,253,${(0.42 * cellA).toFixed(2)})`,
            sx,
            sy,
            20,
          )
        }
      }
    })
  }

  // Quadrant labels directly on isometric centers
  const q1 = isoPt(ox, oy, 2, 2, 0.2, sx, sy, 20)
  tx(c, '1×', q1[0], q1[1] + 5, WH, 18, 1, 700, 'center')
  fade(c, eo(pr(cp, 0.62, 0.84)), () => {
    const q2 = isoPt(ox, oy, 6, 2, 0.2, sx, sy, 20)
    const q3 = isoPt(ox, oy, 2, 6, 0.2, sx, sy, 20)
    const q4 = isoPt(ox, oy, 6, 6, 0.2, sx, sy, 20)
    tx(c, '2×', q2[0], q2[1] + 5, BL, 17, 1, 700, 'center')
    tx(c, '3×', q3[0], q3[1] + 5, BL, 17, 1, 700, 'center')
    tx(c, '4×', q4[0], q4[1] + 5, GL, 18, 1, 700, 'center')
  })

  // Axis annotations
  const nVis = pGrow > 0.35 ? 8 : 4
  const axisLabel = pGrow > 0.35 ? '2S' : 'S'
  const kEnd = isoPt(ox, oy, nVis / 2, -0.7, 0, sx, sy, 20)
  const qEnd = isoPt(ox, oy, -0.8, nVis / 2, 0, sx, sy, 20)
  tx(c, `${axisLabel} KEYS →`, kEnd[0], kEnd[1], BL, 13, 1, 700, 'center')
  tx(c, `${axisLabel} QUERIES`, qEnd[0] - 18, qEnd[1], SL, 13, 1, 700, 'right')

  // Right industrial datasheet callout
  rrect(c, 774, 186, 424, 386, 18, CARD, BD, 1.5)
  tx(c, 'COSTE EN MEMORIA Y CÁLCULO', 804, 224, SL, 12)
  tx(c, 'O(S²)', 986, 306, WH, 64, 1, 700, 'center')
  line(c, 804, 336, 1168, 336, BD, 1.2)
  tx(c, 'Longitud S', 808, 376, DIM, 16, 0, 400)
  tx(c, 'S × S casillas', 1164, 376, SL, 16, 1, 700, 'right')
  fade(c, eo(pr(cp, 0.5, 0.72)), () => {
    tx(c, 'Doble longitud (2S)', 808, 422, WH, 16, 0, 500)
    tx(c, '(2S)² = 4·S²', 1164, 422, GL, 18, 1, 700, 'right')
    rrect(c, 804, 456, 364, 86, 12, BG_S, S, 1.5)
    tx(c, 'Cada token se compara con TODOS los', 822, 490, PP, 15, 0, 400)
    tx(c, 'demás: multiplicar texto ×2 cuesta ×4.', 822, 518, SL, 15, 0, 500)
  })

  pill(c, 640, 622, 'SELF-ATTENTION · Q, K, V SALEN DE LA MISMA FRASE · MATRIZ S × S', BL, BG_B, B, 12)
}

// ============================================================================
// C08 — Multi-Head Attention: 4 lentes 2.5D en paralelo + Concat
// ============================================================================
function drawC08(e: Curso3Env) {
  const { c, cp, t } = e
  beatHead(c, 'Multi-Head Attention:', 'varios pares de gafas a la vez')

  const pHeads = eo(pr(cp, 0.14, 0.48))
  const pArcs = eo(pr(cp, 0.42, 0.7))
  const pConcat = eo(pr(cp, 0.72, 0.92))

  // Left: Input sequence block
  rrect(c, 74, 232, 168, 294, 16, CARD, BL, 1.6)
  tx(c, 'ENTRADA', 158, 264, BL, 11.5, 1, 700, 'center')
  const words = ['La', 'película', 'no', 'es', 'buena']
  words.forEach((w, i) => {
    rrect(c, 96, 282 + i * 44, 124, 34, 8, DK, BD, 1.2)
    tx(c, w, 158, 304 + i * 44, WH, 15, 0, 500, 'center')
  })

  // Center: 4 slanted 2.5D translucent glass sheets fanned in depth
  const heads = [
    { name: 'HEAD 1', col: S, bg: 'rgba(255,90,31,0.11)', pairs: [[4, 2], [2, 3]] },
    { name: 'HEAD 2', col: B, bg: 'rgba(96,165,250,0.11)', pairs: [[1, 4], [0, 1]] },
    { name: 'HEAD 3', col: G, bg: 'rgba(16,185,129,0.11)', pairs: [[3, 1], [4, 1]] },
    { name: 'HEAD 4', col: Y, bg: 'rgba(245,158,11,0.11)', pairs: [[2, 1], [3, 4]] },
  ]

  // Clean top distribution bus from ENTRADA to all 4 heads (zero lines crossing glass!)
  fade(c, pHeads, () => {
    line(c, 158, 232, 158, 174, BL, 1.8)
    line(c, 158, 174, 800, 174, BL, 1.8)
  })

  // Clean bottom collector bus from all 4 heads into CONCATENAR
  fade(c, pConcat, () => {
    line(c, 368, 566, 1091, 566, GL, 2)
    arrow(c, 1091, 566, 1091, 530, pConcat, GL, 2.4)
  })

  heads.forEach((h, idx) => {
    const a = eo(pr(pHeads, idx * 0.14, 0.45 + idx * 0.14))
    fade(c, a, () => {
      const hx = 304 + idx * 144
      const hy = 218 + idx * 12
      const hw = 128
      const hh = 266
      // Vertical drop from top bus cleanly into top of this lens
      arrow(c, hx + hw / 2, 174, hx + hw / 2, hy + 4, a, h.col, 1.8)

      // Slanted 2.5D parallelogram glass lens
      c.save()
      c.beginPath()
      c.moveTo(hx, hy + 14)
      c.lineTo(hx + hw, hy)
      c.lineTo(hx + hw, hy + hh)
      c.lineTo(hx, hy + hh + 14)
      c.closePath()
      c.fillStyle = h.bg
      c.fill()
      c.strokeStyle = h.col
      c.lineWidth = 2
      c.stroke()
      c.restore()

      tx(c, h.name, hx + hw / 2, hy + 30, h.col, 12, 1, 700, 'center')
      tx(c, 'd_model / h', hx + hw / 2, hy + 48, DIM, 10, 1, 700, 'center')

      // All 5 token dots inside EVERY head (proving every head sees all positions!)
      words.forEach((w, wi) => {
        const dy = hy + 76 + wi * 38
        dot(c, hx + 26, dy, 4.5, PP)
        tx(c, w, hx + 40, dy + 4, PP, 11, 1, 700)
      })

      // Distinct learned attention arcs inside each lens
      fade(c, pArcs, () => {
        h.pairs.forEach(([from, to]) => {
          const y0 = hy + 76 + from * 38
          const y1 = hy + 76 + to * 38
          quadRibbon(c, hx + 26, y0, hx - 10, (y0 + y1) / 2, hx + 26, y1, pArcs, h.col, 2.4, 0, t * 0.5 + idx * 0.25)
        })
      })

      // Vertical drop from lens bottom cleanly onto bottom collector rail
      fade(c, pConcat, () => {
        line(c, hx + hw / 2, hy + hh + 8, hx + hw / 2, 566, h.col, 2)
        dot(c, hx + hw / 2, 566, 4, h.col)
      })
    })
  })

  // Right: Concatenation bar
  fade(c, pConcat, () => {
    rrect(c, 988, 232, 206, 294, 16, CARD, GL, 2)
    tx(c, 'CONCATENAR', 1091, 266, GL, 13, 1, 700, 'center')
    heads.forEach((h, i) => {
      rrect(c, 1012, 286 + i * 48, 158, 36, 8, h.bg, h.col, 1.6)
      tx(c, `subespacio ${i + 1}`, 1091, 309 + i * 48, WH, 12, 1, 700, 'center')
    })
    tx(c, '→ Proyección W_O', 1091, 502, DIM, 11.5, 1, 700, 'center')
  })

  pill(c, 640, 622, 'CADA CABEZA VE TODA LA FRASE · PATRONES APRENDIDOS SOLOS (SIN REGLAS A MANO)', GL, BG_G, G, 11.8)
}

// ============================================================================
// C09 — Anatomía del Bloque Transformer [B, S, D] y Torre × 12..96
// ============================================================================
function drawC09(e: Curso3Env) {
  const { c, cp, t } = e
  beatHead(c, 'El bloque apilable:', 'autopistas residuales y torre × N')

  const pRes = eo(pr(cp, 0.24, 0.5))
  const pTower = eo(pr(cp, 0.62, 0.88))

  // LEFT/CENTER: Exploded single Transformer block (x=76..772)
  rrect(c, 74, 166, 706, 424, 18, CARD, BD, 1.4)
  tx(c, 'UN BLOQUE TRANSFORMER (DESPIECE)', 100, 196, BL, 12)

  // Entry [B, S, D]
  rrect(c, 98, 356, 104, 58, 10, BG_B, BL, 1.8)
  tx(c, '[B, S, D]', 150, 390, WH, 14, 1, 700, 'center')
  arrow(c, 202, 385, 236, 385, 1, BL, 2.2)

  // Sublayer 1: Multi-Head Attention + Dropout diodes
  rrect(c, 240, 336, 144, 98, 12, BG_S, S, 2)
  tx(c, 'Multi-Head', 312, 374, WH, 15, 0, 500, 'center')
  tx(c, 'Attention', 312, 396, SL, 14, 0, 500, 'center')
  // Blinking Dropout diodes
  for (let i = 0; i < 4; i += 1) {
    const on = Math.sin(t * 5 + i * 1.9) > -0.2
    dot(c, 274 + i * 24, 418, 3.5, on ? SL : FAIN)
  }
  tx(c, 'Dropout', 312, 452, DIM, 10.5, 1, 700, 'center')

  arrow(c, 384, 385, 414, 385, 1, SL, 2.2)

  // Add + LayerNorm 1
  rrect(c, 418, 344, 72, 82, 12, DK, GL, 1.8)
  tx(c, '+', 454, 378, GL, 24, 1, 700, 'center')
  tx(c, 'LN', 454, 408, PP, 13, 1, 700, 'center')

  arrow(c, 490, 385, 518, 385, 1, GL, 2.2)

  // Sublayer 2: FFN per-token parallel columns
  rrect(c, 522, 336, 124, 98, 12, BG_B, B, 2)
  tx(c, 'FFN', 584, 364, WH, 15, 1, 700, 'center')
  for (let i = 0; i < 5; i += 1) {
    rrect(c, 538 + i * 19, 376, 12, 44, 3, 'rgba(147,197,253,0.32)', BL, 1)
  }
  tx(c, 'por token', 584, 452, BL, 10.5, 1, 700, 'center')

  arrow(c, 646, 385, 672, 385, 1, BL, 2.2)

  // Add + LayerNorm 2 + Exit [B, S, D]
  rrect(c, 676, 344, 72, 82, 12, DK, GL, 1.8)
  tx(c, '+', 712, 378, GL, 24, 1, 700, 'center')
  tx(c, 'LN', 712, 408, PP, 13, 1, 700, 'center')

  // Two luminous emerald RESIDUAL BYPASS HIGHWAYS x + f(x)
  fade(c, pRes, () => {
    quadRibbon(c, 198, 356, 312, 224, 454, 340, pRes, GL, 3.6, 0, -t * 0.55)
    quadRibbon(c, 474, 340, 584, 224, 712, 340, pRes, GL, 3.6, 0, -t * 0.55)
    pill(c, 316, 232, 'RESIDUAL  x + f(x)', GL, DK, G, 11.5)
    pill(c, 586, 232, 'RESIDUAL  (+)', GL, DK, G, 11.5)
    tx(c, '← Autopista directa para señal y gradientes', 426, 548, GL, 14, 0, 500, 'center')
  })

  // RIGHT: 3D Isometric Stacked Tower × 12..96 (x=820..1194)
  fade(c, pTower, () => {
    rrect(c, 816, 166, 388, 424, 18, CARD, GL, 1.6)
    tx(c, 'TORRE APILADA × N', 1010, 196, GL, 12.5, 1, 700, 'center')

    const nSlabs = 7
    const ox = 968
    const oy = 496
    for (let i = 0; i < nSlabs; i += 1) {
      const a = eo(pr(pTower, i * 0.08, 0.36 + i * 0.08))
      if (a <= 0.02) continue
      const z = i * 1.44 + (1 - a) * 1.8
      const active = Math.floor((t * 2.4) % nSlabs) === i
      isoSlab(
        c,
        ox,
        oy,
        -1.5,
        -1.5,
        3,
        3,
        z,
        0.82,
        active ? 'rgba(255,90,31,0.42)' : 'rgba(96,165,250,0.22)',
        active ? 'rgba(255,90,31,0.26)' : 'rgba(96,165,250,0.14)',
        active ? 'rgba(255,90,31,0.18)' : 'rgba(96,165,250,0.1)',
        active ? SL : BL,
        29,
        13,
        23,
      )
    }
    // Continuous vertical residual rail beside tower
    line(c, 858, 504, 858, 248, GL, 3)
    dot(c, 858, lerp(504, 248, (t * 0.45) % 1), 5.5, WH, 12)
    // Right dimension caliper completely clear of slabs
    line(c, 1084, 250, 1084, 496, FAIN, 1.4, 1)
    line(c, 1076, 250, 1092, 250, FAIN, 1.4)
    line(c, 1076, 496, 1092, 496, FAIN, 1.4)
    tx(c, '× 12 … 96', 1144, 370, WH, 15.5, 1, 700, 'center')
    tx(c, 'capas', 1144, 392, DIM, 12, 1, 700, 'center')
    pill(c, 1010, 542, 'ENTRADA = SALIDA = [B, S, D]', GL, BG_G, G, 11.5)
  })

  pill(c, 640, 622, 'MISMA FORMA [B, S, D] DE PRINCIPIO A FIN → APILABLE SIN PERDER EL GRADIENTE', WH, DK, BD, 12)
}

// ============================================================================
// C10 — Misión AG News: ignorar <pad> DOS veces (Atención + Mean Pooling)
// ============================================================================
function drawC10(e: Curso3Env) {
  const { c, cp } = e
  beatHead(c, 'AG News:', 'ignorar el relleno <pad> DOS veces')

  const pShutter1 = eo(pr(cp, 0.34, 0.56))
  const pPool = eo(pr(cp, 0.56, 0.84))

  // Top tape: 10 solid cobalt real tokens + 50 translucent <pad> slots
  rrect(c, 80, 152, 1120, 144, 16, CARD, BD, 1.4)
  tx(c, 'NOTICIA EN UN LOTE CON RELLENO (60 POSICIONES TOTALES)', 106, 180, DIM, 11.5)

  // 10 real word bars
  for (let i = 0; i < 10; i += 1) {
    rrect(c, 106 + i * 26, 198, 20, 58, 4, BG_B, BL, 1.6)
  }
  tx(c, '10 palabras reales', 233, 280, BL, 11.5, 1, 700, 'center')

  // 50 <pad> hollow slots (visualized as 25 grouped double-slots spanning the right)
  for (let i = 0; i < 25; i += 1) {
    rrect(c, 382 + i * 31, 198, 24, 58, 4, 'rgba(243,242,238,0.03)', FAIN, 1, 1)
  }
  tx(c, '50 huecos <pad>', 770, 280, DIM, 11.5, 1, 700, 'center')

  // STEP 1 SHUTTER dropping cleanly over the 50 <pad> slots (keeps bottom label crisp!)
  fade(c, pShutter1, () => {
    const shH = lerp(8, 64, pShutter1)
    rrect(c, 376, 195, 788, shH, 8, 'rgba(239,68,68,0.18)', RL, 2)
    pill(c, 770, 213, '① EN ATENCIÓN: MÁSCARA −∞ → PESO 0', RL, DK, R, 12)
  })

  // STEP 2 MEAN POOLING comparison below (÷60 diluted vs ÷10 pure -> 4 AG News logits)
  fade(c, pPool, () => {
    // Left BAD card: divide by 60
    rrect(c, 80, 326, 360, 252, 16, BG_R, RL, 1.6)
    tx(c, '✗ ERROR SILENCIOSO · DIVIDIR ENTRE 60', 104, 358, RL, 11.5)
    tx(c, 'Σ vectores / 60', 104, 396, WH, 22, 1, 700)
    rrect(c, 104, 424, 312, 28, 8, DK, BD, 1.2)
    rrect(c, 104, 424, 54, 28, 8, R)
    tx(c, 'Señal diluida (1/6 de amplitud)', 104, 480, RL, 14, 0, 500)
    tx(c, 'Los 50 ceros aplastan el vector medio', 104, 508, DIM, 14, 0, 400)
    tx(c, 'antes de llegar al clasificador.', 104, 532, DIM, 14, 0, 400)

    // Right GOOD card: divide by 10 -> 4 AG News categories
    rrect(c, 476, 326, 724, 252, 16, BG_G, GL, 2)
    tx(c, '② EN MEAN POOLING · DIVIDIR SOLO ENTRE 10 REALES', 504, 358, GL, 12)
    tx(c, 'Σ reales / 10', 504, 396, WH, 22, 1, 700)
    rrect(c, 504, 424, 244, 28, 8, DK, BD, 1.2)
    rrect(c, 504, 424, 232 * pPool, 28, 8, G)
    tx(c, 'Señal intacta → Capa lineal', 504, 480, GL, 14.5, 0, 500)

    // Arrow into 4 AG News category bars
    arrow(c, 764, 438, 836, 438, pPool, GL, 2.8)
    const cats = ['Mundo', 'Deportes', 'Negocios', 'Ciencia/Tech']
    cats.forEach((cat, i) => {
      const cy = 384 + i * 44
      rrect(c, 852, cy, 320, 32, 8, DK, i === 1 ? GL : BD, i === 1 ? 1.8 : 1.2)
      tx(c, cat, 870, cy + 21, i === 1 ? WH : PP, 14.5, 0, 500)
      tx(c, `logit ${i + 1}`, 1152, cy + 21, i === 1 ? GL : FAIN, 11.5, 1, 700, 'right')
    })
  })

  pill(c, 640, 622, 'ENCODER BIDIRECCIONAL → MEAN POOLING SIN <pad> → 4 LOGITS (AG NEWS)', GL, BG_G, G, 12)
}

// ============================================================================
// C11 — GPT (Decoder-only): desplazamiento +1 y escalera causal 2.5D
// ============================================================================
function drawC11(e: Curso3Env) {
  const { c, cp, t } = e
  beatHead(c, 'Familia 1 · GPT:', 'desplazar +1 y tapar el futuro')

  const pShift = eo(pr(cp, 0.24, 0.5))
  const pMask = eo(pr(cp, 0.48, 0.82))

  // Left: Input & +1 shifted target tracks for «Hoy voy al parque»
  rrect(c, 76, 174, 540, 404, 18, CARD, BD, 1.5)
  tx(c, 'TEACHER FORCING · ENTRENAR EN PARALELO', 102, 206, SL, 12)

  const inp = ['Hoy', 'voy', 'al', 'parque']
  const tgt = ['voy', 'al', 'parque', '<|end|>']
  inp.forEach((w, i) => {
    const bx = 104 + i * 124
    rrect(c, bx, 236, 108, 52, 10, BG_B, BL, 1.6)
    tx(c, w, bx + 54, 268, WH, 18, 0, 500, 'center')
  })
  tx(c, 'ENTRADA', 104, 228, BL, 10.5)

  fade(c, pShift, () => {
    inp.forEach((_, i) => {
      const bx = 104 + i * 124
      arrow(c, bx + 54, 294, bx + 54, 366, pShift, S, 2.4)
      rrect(c, bx, 374, 108, 52, 10, i === 3 ? BG_G : BG_S, i === 3 ? GL : S, 1.8)
      tx(c, tgt[i], bx + 54, 406, WH, i === 3 ? 13.5 : 18, i === 3 ? 1 : 0, 500, 'center')
    })
    tx(c, 'OBJETIVO (+1 DESPLAZADO)', 104, 452, SL, 10.5)
    rrect(c, 104, 480, 482, 74, 12, DK, BD, 1.2)
    tx(c, 'Las 4 predicciones se calculan a la vez', 124, 512, PP, 16, 0, 500)
    tx(c, 'porque la máscara impide copiar el futuro.', 124, 538, DIM, 15, 0, 400)
  })

  // Right: True 2.5D isometric 4x4 causal staircase (subtle drop keeps every cell razor crisp!)
  const ox = 934
  const oy = 258
  const sx = 54
  const sy = 27
  const sz = 24

  tx(c, 'MÁSCARA CAUSAL 4 × 4 (DECODER)', 934, 192, SL, 12.5, 1, 700, 'center')

  for (let r = 0; r < 4; r += 1) {
    for (let col = 0; col < 4; col += 1) {
      const blocked = col > r
      const drop = blocked ? -0.28 * pMask : 0.14 * pMask
      const fill = blocked
        ? `rgba(239,68,68,${(0.14 * pMask + 0.04).toFixed(2)})`
        : `rgba(255,90,31,${(0.24 + 0.08 * Math.sin(t * 2.8 + r)).toFixed(2)})`
      const stroke = blocked ? 'rgba(239,68,68,0.5)' : SL
      const [cx, cy] = isoCell(c, ox, oy, col, r, drop, 1, fill, stroke, sx, sy, sz)
      tx(c, blocked ? '−∞' : '✓', cx, cy + 5, blocked ? RL : WH, blocked ? 13 : 14, 1, 700, 'center')
    }
    const lbl = isoPt(ox, oy, -0.7, r + 0.55, 0.14, sx, sy, sz)
    tx(c, inp[r], lbl[0], lbl[1] + 4, PP, 13, 0, 500, 'right')
    const topLbl = isoPt(ox, oy, r + 0.55, -0.65, 0.14, sx, sy, sz)
    tx(c, inp[r], topLbl[0], topLbl[1], BL, 12.5, 0, 500, 'center')
  }

  fade(c, pMask, () => {
    pill(c, 930, 540, 'TRIÁNGULO SUPERIOR = −∞ → PESO 0', RL, BG_R, R, 11.5)
  })

  pill(c, 640, 622, 'GPT (DECODER-ONLY) · MIRA SOLO PASADO Y PRESENTE PARA PREDECIR EL SIGUIENTE TOKEN', SL, BG_S, S, 11.8)
}

// ============================================================================
// C12 — GPT generación autorregresiva paso a paso + 2 controles vitales
// ============================================================================
function drawC12(e: Curso3Env) {
  const { c, cp, t } = e
  beatHead(c, 'Al generar,', 'paso a paso y con buen cableado')

  const pAl = eo(pr(cp, 0.18, 0.34))
  const pParque = eo(pr(cp, 0.34, 0.48))
  const pEnd = eo(pr(cp, 0.46, 0.58))
  const pChecks = eo(pr(cp, 0.58, 0.86))

  // Top autoregressive loop: Input -> Embeddings -> Transformer -> lm_head -> Output
  rrect(c, 80, 232, 240, 120, 14, CARD, BL, 1.6)
  tx(c, 'CONTEXTO ACTUAL', 200, 258, BL, 11, 1, 700, 'center')
  const seq = ['Hoy', 'voy', ...(pAl > 0.4 ? ['al'] : []), ...(pParque > 0.4 ? ['parque'] : [])]
  tx(c, seq.join(' '), 200, 300, WH, 21, 0, 500, 'center')
  tx(c, pEnd > 0.5 ? '+ <|endoftext|> (STOP)' : 'última posición → predice', 200, 330, pEnd > 0.5 ? GL : SL, 11.5, 1, 700, 'center')

  arrow(c, 322, 292, 374, 292, 1, BL, 2.2)

  // Embeddings box
  rrect(c, 380, 248, 136, 88, 12, CARD, BD, 1.5)
  tx(c, 'Embeddings', 448, 288, PP, 15, 0, 500, 'center')
  tx(c, '+ Posición', 448, 310, DIM, 12, 1, 700, 'center')

  arrow(c, 518, 292, 566, 292, 1, BL, 2.2)

  // Transformer causal tower
  rrect(c, 572, 232, 206, 120, 14, BG_S, S, 2.2)
  tx(c, 'TRANSFORMER', 675, 274, WH, 16, 1, 700, 'center')
  tx(c, 'Bloques causales', 675, 298, SL, 14, 0, 400, 'center')
  tx(c, '× N capas', 675, 324, DIM, 12, 1, 700, 'center')

  // Correct emerald connection Transformer -> lm_head
  arrow(c, 780, 292, 854, 292, 1, GL, 3.2)

  // lm_head
  rrect(c, 860, 246, 144, 92, 14, BG_G, GL, 2)
  tx(c, 'lm_head', 932, 286, WH, 18, 1, 700, 'center')
  tx(c, 'siguiente token', 932, 312, GL, 12, 0, 400, 'center')

  arrow(c, 1006, 292, 1054, 292, 1, GL, 2.4)

  // Emitted token slot
  const emitted = pEnd > 0.5 ? '<|endoftext|>' : pParque > 0.5 ? 'parque' : pAl > 0.3 ? 'al' : '…'
  rrect(c, 1060, 248, 144, 88, 14, pEnd > 0.5 ? BG_G : BG_S, pEnd > 0.5 ? GL : S, 2.2)
  tx(c, emitted, 1132, 298, WH, pEnd > 0.5 ? 14 : 22, pEnd > 0.5 ? 1 : 0, 600, 'center')

  // Autoregressive return loop arcing cleanly below beatHead (y >= 162!)
  quadRibbon(c, 1132, 244, 666, 148, 200, 228, pAl, SL, 2.6, 0, pEnd < 0.8 ? t * 0.65 : undefined)
  tx(c, 'BUCLE AUTORREGRESIVO (cada salida vuelve a entrar)', 666, 178, SL, 11.5, 1, 700, 'center')

  // Red crossed-out bug wire bypassing Transformer
  fade(c, pChecks, () => {
    quadRibbon(c, 448, 338, 690, 404, 932, 342, pChecks, R, 2.4, 1)
    pill(c, 690, 382, '✗ NUNCA: embeddings → lm_head', RL, BG_R, R, 11.5)

    // Bottom 2 code checks
    rrect(c, 80, 452, 540, 140, 16, CARD, GL, 1.8)
    tx(c, 'CONTROL 1 · MARCA DE PARADA EN IMDB', 106, 482, GL, 12)
    tx(c, 'Añade <|endoftext|> al final de cada reseña', 106, 514, WH, 17, 0, 500)
    tx(c, 'ANTES de recortar ventanas de entrenamiento.', 106, 540, DIM, 15.5, 0, 400)
    tx(c, '[reseña ... <|endoftext|>]  ✂  ventanas', 106, 572, GL, 12.5)

    rrect(c, 660, 452, 544, 140, 16, CARD, SL, 1.8)
    tx(c, 'CONTROL 2 · CONECTAR LA CABEZA FINAL', 686, 482, SL, 12)
    tx(c, 'lm_head(Transformer(x)) — con atención real.', 686, 514, WH, 17, 0, 500)
    tx(c, 'Si usas nn.TransformerEncoder como pila GPT,', 686, 540, DIM, 15.5, 0, 400)
    tx(c, 'pasa siempre la máscara causal.', 686, 566, SL, 15.5, 0, 500)
  })

  pill(c, 640, 622, 'GENERACIÓN AUTORREGRESIVA · UN TOKEN POR VUELTA HASTA <|endoftext|>', WH, DK, BD, 12)
}

// ============================================================================
// C13 — BERT (Encoder-only): abrir la persiana derecha («panadería»)
// ============================================================================
function drawC13(e: Curso3Env) {
  const { c, cp, t, amp } = e
  beatHead(c, 'Familia 2 · BERT:', 'abrir ambos lados del hueco')

  const pOpen = eio(pr(cp, 0.44, 0.68))
  const pSolved = eo(pr(cp, 0.66, 0.86))

  // Sentence tokens centered
  const leftW = ['Fui', 'a', 'la']
  const rightW = ['a', 'comprar', 'pan']
  const lXs = [148, 266, 384]
  const maskX = 594
  const rXs = [814, 960, 1116]
  const sy = 334

  // Left tokens (always visible)
  leftW.forEach((w, i) => {
    rrect(c, lXs[i] - 50, sy - 34, 100, 68, 12, BG_B, BL, 1.6)
    tx(c, w, lXs[i], sy + 8, WH, 24, 0, 500, 'center')
  })

  // Center [MASK] -> morphs to «panadería»
  rrect(c, maskX - 118, sy - 42, 236, 84, 14, pSolved > 0.5 ? BG_G : BG_S, pSolved > 0.5 ? GL : S, 2.5)
  if (pSolved < 0.5) {
    tx(c, '[MASK]', maskX, sy + 10, SL, 28, 1, 700, 'center')
  } else {
    tx(c, 'panadería', maskX, sy + 10, WH, 30, 0, 600, 'center')
    dot(c, maskX + 94, sy - 22, 5 + amp * 2, GL, 12)
  }

  // Right tokens revealed as shutter slides away!
  rightW.forEach((w, i) => {
    const bw = i === 1 ? 148 : 112
    rrect(c, rXs[i] - bw / 2, sy - 34, bw, 68, 12, BG_G, GL, 1.8)
    tx(c, w, rXs[i], sy + 8, WH, 24, 0, 500, 'center')
  })

  // Physical ribbed causal shutter sliding right to open!
  if (pOpen < 0.99) {
    const shX = lerp(742, 1196, pOpen)
    const shW = Math.max(0, 1196 - shX)
    rrect(c, shX, sy - 58, shW, 116, 12, '#1A1D26', RL, 2)
    for (let sx = shX + 18; sx < 1184; sx += 24) {
      line(c, sx, sy - 46, sx, sy + 46, 'rgba(239,68,68,0.22)', 2)
    }
    if (shW > 180) {
      tx(c, 'PERSIANA CAUSAL', shX + shW / 2, sy + 6, RL, 13, 1, 700, 'center')
    }
  }

  // Phase A: Uncertain orbiting guesses while right side is closed
  fade(c, 1 - eo(pr(cp, 0.54, 0.7)), () => {
    const guesses = ['¿playa?', '¿escuela?', '¿oficina?']
    guesses.forEach((g, i) => {
      const ang = t * 1.1 + i * 2.1
      const gx = maskX + (i - 1) * 140 + Math.cos(ang) * 8
      const gy = 210 + Math.sin(ang) * 10
      pill(c, gx, gy, g, DIM, CARD, BD, 13)
    })
    tx(c, 'Solo con la izquierda hay demasiadas opciones válidas', 640, 470, DIM, 16, 0, 400, 'center')
  })

  // Phase B: Twin bidirectional context ribbons converging from BOTH sides!
  fade(c, pOpen, () => {
    quadRibbon(c, 266, sy - 38, 420, 198, maskX - 36, sy - 46, pOpen, B, 3.8, 0, t * 0.65)
    quadRibbon(c, 1116, sy - 38, 860, 186, maskX + 36, sy - 46, pOpen, GL, 4.4, 0, t * 0.65)
    pill(c, 370, 200, '← CONTEXTO IZQUIERDO', BL, DK, B, 11.5)
    pill(c, 916, 194, 'CONTEXTO DERECHO («comprar pan») →', GL, DK, G, 11.5)

    // Bidirectional 6x6 mini-grid showing ALL cells unlocked
    rrect(c, 336, 446, 608, 132, 16, CARD, GL, 1.6)
    tx(c, 'ATENCIÓN BIDIRECCIONAL · TODAS LAS POSICIONES ABIERTAS', 640, 478, GL, 12, 1, 700, 'center')
    const gx0 = 496
    for (let r = 0; r < 4; r += 1) {
      for (let col = 0; col < 10; col += 1) {
        rrect(c, gx0 + col * 29, 496 + r * 16, 23, 11, 3, 'rgba(16,185,129,0.28)', GL, 0.9)
      }
    }
    tx(c, 'Rellenar huecos (BERT) ≠ generar texto libre (GPT)', 640, 568, DIM, 13.5, 0, 400, 'center')
  })

  fade(c, 1 - pOpen, () => {
    pill(c, 640, 622, 'CON LA PERSIANA CERRADA · FALTA LA PISTA DE LA DERECHA', RL, BG_R, R, 12)
  })
  fade(c, pOpen, () => {
    pill(c, 640, 622, 'BERT (ENCODER-ONLY) · CONSULTA IZQUIERDA Y DERECHA A LA VEZ', GL, BG_G, G, 12)
  })
}

// ============================================================================
// C14 — MLM: 15 % seleccionado → 80 % [MASK] / 10 % aleatoria / 10 % intacta
// ============================================================================
function drawC14(e: Curso3Env) {
  const { c, cp } = e
  beatHead(c, 'MLM en BERT:', 'el truco 80 / 10 / 10 dentro del 15 %')

  const pRing = eo(pr(cp, 0.08, 0.34))
  const pSplit = eo(pr(cp, 0.44, 0.78))

  // LEFT: 100 % token donut ring highlighting ONLY 15 % selected (85 % -> -100)
  const cx = 310
  const cy = 382
  const rOut = 152
  const rIn = 90
  const startA = -Math.PI * 0.25
  const span15 = Math.PI * 2 * 0.15

  fade(c, pRing, () => {
    // 85 % ignored arc (-100)
    c.save()
    c.beginPath()
    c.arc(cx, cy, rOut, startA + span15, startA + Math.PI * 2)
    c.arc(cx, cy, rIn, startA + Math.PI * 2, startA + span15, true)
    c.closePath()
    c.fillStyle = 'rgba(96,165,250,0.12)'
    c.fill()
    c.strokeStyle = 'rgba(96,165,250,0.38)'
    c.lineWidth = 1.6
    c.stroke()
    c.restore()

    // 15 % selected wedge popped outward
    const pop = 14 * pSplit
    const midA = startA + span15 / 2
    const px = cx + Math.cos(midA) * pop
    const py = cy + Math.sin(midA) * pop
    c.save()
    c.beginPath()
    c.arc(px, py, rOut, startA, startA + span15)
    c.arc(px, py, rIn, startA + span15, startA, true)
    c.closePath()
    c.fillStyle = 'rgba(255,90,31,0.35)'
    c.fill()
    c.strokeStyle = S
    c.lineWidth = 2.6
    c.stroke()
    c.restore()

    tx(c, '100 %', cx, cy - 6, WH, 26, 1, 700, 'center')
    tx(c, 'de tokens', cx, cy + 18, DIM, 14, 0, 400, 'center')
    pill(c, cx - 20, 558, '85 % restante → etiqueta −100 (ignorado)', BL, BG_B, B, 11.5)
    tx(c, '15 %', px + Math.cos(midA) * 122, py + Math.sin(midA) * 122 + 5, WH, 16, 1, 700, 'center')
  })

  // Projection rays expanding ONLY the 15 % wedge corners into the right 80/10/10 breakdown
  fade(c, pSplit, () => {
    const pop = 14 * pSplit
    const midA = startA + span15 / 2
    const px = cx + Math.cos(midA) * pop
    const py = cy + Math.sin(midA) * pop
    line(c, px + Math.cos(startA) * rOut, py + Math.sin(startA) * rOut, 578, 176, 'rgba(255,90,31,0.52)', 1.5, 1)
    line(c, px + Math.cos(startA + span15) * rOut, py + Math.sin(startA + span15) * rOut, 578, 496, 'rgba(255,90,31,0.52)', 1.5, 1)

    rrect(c, 580, 174, 622, 326, 18, CARD, S, 1.8)
    tx(c, 'DENTRO DE ESE 15 % SELECCIONADO (REGLA 80 / 10 / 10)', 608, 208, SL, 12)

    const rows = [
      { pct: '80 %', w: 410, col: S, bg: BG_S, inp: '[MASK]', note: 'tapado con hueco', a: eo(pr(cp, 0.48, 0.6)) },
      { pct: '10 %', w: 120, col: Y, bg: BG_Y, inp: '«bicicleta»', note: 'palabra aleatoria', a: eo(pr(cp, 0.58, 0.72)) },
      { pct: '10 %', w: 120, col: G, bg: BG_G, inp: '«panadería»', note: 'dejada intacta', a: eo(pr(cp, 0.68, 0.82)) },
    ]
    rows.forEach((row, i) => {
      fade(c, row.a, () => {
        const ry = 232 + i * 82
        rrect(c, 608, ry, 566, 66, 12, row.bg, row.col, 1.6)
        tx(c, row.pct, 634, ry + 42, WH, 24, 1, 700)
        rrect(c, 728, ry + 14, 168, 38, 8, DK, row.col, 1.4)
        tx(c, row.inp, 812, ry + 39, row.col, 16, i === 0 ? 1 : 0, 600, 'center')
        tx(c, row.note, 922, ry + 39, PP, 16, 0, 400)
      })
    })

    // Unified clean target bar underneath
    arrow(c, 890, 502, 890, 534, pSplit, GL, 2.8)
    rrect(c, 580, 538, 622, 54, 12, BG_G, GL, 2)
    tx(c, 'EN LOS 3 CASOS DEBE RECUPERAR EL ORIGINAL:  «panadería»', 891, 571, WH, 14.5, 1, 700, 'center')
  })

  pill(c, 640, 622, 'ASÍ BERT APRENDE BUENOS VECTORES TAMBIÉN CUANDO NO EXISTE [MASK] EN PRODUCCIÓN', GL, BG_G, G, 11.5)
}

// ============================================================================
// C15 — BERT original: NSP ([CLS] A [SEP] B [SEP]) · 1 tronco, 2 cabezas
// ============================================================================
function drawC15(e: Curso3Env) {
  const { c, cp } = e
  beatHead(c, 'BERT original:', 'un solo tronco y dos cabezas (MLM + NSP)')

  const pSeg = eo(pr(cp, 0.22, 0.46))
  const pHeads = eo(pr(cp, 0.52, 0.84))

  // Top tape: [CLS] Frase A [SEP] Frase B [SEP]
  const tape = [
    { txt: '[CLS]', w: 112, seg: 0, spec: true },
    { txt: 'Frase A (original)', w: 320, seg: 0, spec: false },
    { txt: '[SEP]', w: 108, seg: 0, spec: true },
    { txt: 'Frase B (50 % real / 50 % azar)', w: 386, seg: 1, spec: false },
    { txt: '[SEP]', w: 108, seg: 1, spec: true },
  ]
  let curX = 110
  tape.forEach(item => {
    const col = item.seg === 0 ? BL : SL
    const bg = item.spec ? DK : item.seg === 0 ? BG_B : BG_S
    rrect(c, curX, 168, item.w, 56, 10, bg, col, item.spec ? 2 : 1.5)
    tx(c, item.txt, curX + item.w / 2, 202, item.spec ? col : WH, item.spec ? 15 : 16.5, item.spec ? 1 : 0, 500, 'center')
    curX += item.w + 10
  })

  // Segment ID bars directly underneath
  fade(c, pSeg, () => {
    rrect(c, 110, 234, 560, 28, 7, BG_B, B, 1.3)
    tx(c, 'Segment ID = 0', 390, 253, BL, 12, 1, 700, 'center')
    rrect(c, 680, 234, 504, 28, 7, BG_S, S, 1.3)
    tx(c, 'Segment ID = 1', 932, 253, SL, 12, 1, 700, 'center')
  })

  // Single shared Encoder trunk in the center
  arrow(c, 640, 268, 640, 314, 1, PP, 2.4)
  rrect(c, 260, 320, 760, 76, 16, CARD, GL, 2.2)
  tx(c, 'ÚNICO ENCODER BIDIRECCIONAL COMPARTIDO', 640, 355, WH, 16, 1, 700, 'center')
  tx(c, 'Un mismo bloque produce los estados ocultos para ambas tareas a la vez', 640, 381, DIM, 14, 0, 400, 'center')

  // Fork into 2 heads below
  fade(c, pHeads, () => {
    // Left head: NSP from [CLS]
    quadRibbon(c, 340, 398, 300, 434, 340, 458, pHeads, GL, 3.2)
    rrect(c, 108, 462, 488, 134, 16, BG_G, GL, 2)
    tx(c, 'CABEZA NSP · RESUMEN DEL TOKEN [CLS]', 134, 492, GL, 12)
    tx(c, '¿Iban seguidas A y B?', 134, 526, WH, 20, 0, 500)
    pill(c, 214, 548, 'SÍ (50 % reales)', GL, DK, G, 11.5)
    pill(c, 424, 548, 'NO (50 % al azar)', RL, DK, R, 11.5)

    // Right head: MLM from masked token positions
    quadRibbon(c, 940, 398, 980, 434, 940, 458, pHeads, BL, 3.2)
    rrect(c, 684, 462, 488, 134, 16, BG_B, BL, 2)
    tx(c, 'CABEZA MLM · SALIDAS POR POSICIÓN', 710, 492, BL, 12)
    tx(c, 'Recupera el 15 % tapado', 710, 526, WH, 20, 0, 500)
    tx(c, 'Nota: modelos posteriores como RoBERTa', 710, 560, DIM, 13.5, 0, 400)
    tx(c, 'comprobaron que podían prescindir de NSP.', 710, 581, DIM, 13.5, 0, 400)
  })

  pill(c, 640, 624, 'MISMO ENCODER · DOS OBJETIVOS SIMULTÁNEOS DE PREENTRENAMIENTO', WH, DK, BD, 11.8)
}

// ============================================================================
// C16 — Familia 3 · Encoder-Decoder (Multi30K alemán → inglés + Cross-Attention)
// ============================================================================
function drawC16(e: Curso3Env) {
  const { c, cp, t, amp } = e
  beatHead(c, 'Familia 3 · Traductor:', 'memoria compartida y Cross-Attention')

  const pEnc = eo(pr(cp, 0.24, 0.5))
  const pDec = eo(pr(cp, 0.48, 0.72))
  const pBridge = eo(pr(cp, 0.62, 0.88))

  // REAR/LEFT PLANE: ENCODER (German source, read ONCE) — generous 228px central bridge gap
  rrect(c, 74, 174, 452, 412, 18, CARD, BL, 1.8)
  tx(c, 'ENCODER · ALEMÁN (MULTI30K · SPACY DE)', 98, 206, BL, 11.5)
  pill(c, 196, 224, 'SE EJECUTA × 1 POR FRASE', GL, BG_G, G, 11)

  const deW = ['Ich', 'gehe', 'in', 'den', 'Park']
  deW.forEach((w, i) => {
    const bx = 96 + i * 82
    rrect(c, bx, 272, 74, 48, 9, BG_B, BL, 1.4)
    tx(c, w, bx + 37, 302, WH, 15.5, 0, 500, 'center')
  })
  tx(c, 'Self-Attention bidireccional (sin máscara causal)', 300, 344, DIM, 13, 0, 400, 'center')

  // Glowing Encoder Memory shelf (K, V)
  fade(c, pEnc, () => {
    arrow(c, 300, 354, 300, 396, pEnc, BL, 2.4)
    rrect(c, 96, 402, 408, 92, 14, BG_B, B, 2.2)
    tx(c, 'MEMORIA DEL ENCODER  (K, V)', 300, 434, WH, 15, 1, 700, 'center')
    tx(c, 'Comprensión contextual reutilizable en cada paso', 300, 464, BL, 13, 0, 400, 'center')
    tx(c, 'Vocabulario propio (train): ID 45 DE ≠ ID 45 EN', 300, 548, SL, 11.5, 1, 700, 'center')
  })

  // FRONT/RIGHT PLANE: DECODER (English target, causal step-by-step)
  fade(c, pDec, () => {
    rrect(c, 754, 174, 452, 412, 18, CARD, S, 1.8)
    tx(c, 'DECODER · INGLÉS (CAUSAL · SPACY EN)', 778, 206, SL, 11.5)
    pill(c, 880, 224, 'GENERA PASO A PASO', SL, BG_S, S, 11)

    const enW = ['[BOS]', 'I', 'go', 'to', '…']
    enW.forEach((w, i) => {
      const bx = 776 + i * 82
      const isCur = i === 3
      rrect(c, bx, 272, 74, 48, 9, isCur ? BG_S : CARD, isCur ? S : BD, isCur ? 2 : 1.3)
      tx(c, w, bx + 37, 302, WH, i === 0 ? 12 : 15.5, i === 0 ? 1 : 0, 500, 'center')
    })
    tx(c, 'Self-Attention CAUSAL sobre lo ya escrito', 980, 344, DIM, 13, 0, 400, 'center')

    // Cross-Attention receiver block
    rrect(c, 776, 402, 408, 92, 14, BG_S, S, 2.2)
    tx(c, 'CROSS-ATTENTION  (Q → K, V)', 980, 434, WH, 15, 1, 700, 'center')
    tx(c, 'Q pregunta desde inglés · K, V responden desde alemán', 980, 464, SL, 12.5, 0, 400, 'center')
    tx(c, 'Siguiente salida → «the park»', 980, 548, GL, 14, 1, 700, 'center')
  })

  // LUMINOUS CROSS-ATTENTION DEPTH BRIDGE connecting Encoder Memory <-> Decoder
  fade(c, pBridge, () => {
    quadRibbon(c, 750, 430, 640, 388, 530, 430, pBridge, S, 3.6 + amp, 0, t * 0.7)
    quadRibbon(c, 530, 468, 640, 510, 750, 468, pBridge, GL, 3.6 + amp, 0, t * 0.7)
    pill(c, 640, 362, 'Q (pregunta)', SL, DK, S, 11.5)
    pill(c, 640, 512, 'K, V (memoria)', GL, DK, G, 11.5)
  })

  pill(c, 640, 622, 'ENCODER-DECODER · LEE EL ALEMÁN 1 VEZ Y LO CONSULTA EN CADA PALABRA INGLESA', WH, DK, BD, 11.8)
}

// ============================================================================
// C17 — Auditoría de hasta 4 máscaras en traducción (memory_key_padding_mask!)
// ============================================================================
function drawC17(e: Curso3Env) {
  const { c, cp, t } = e
  beatHead(c, 'Auditoría del traductor:', 'hasta 4 máscaras en acción')

  const p1 = eo(pr(cp, 0.14, 0.28))
  const p2 = eo(pr(cp, 0.3, 0.44))
  const p3 = eo(pr(cp, 0.4, 0.54))
  const p4 = eo(pr(cp, 0.58, 0.84))

  // Three connected mechanical stations across the stage
  // Station 1: Encoder Self-Attention
  rrect(c, 74, 182, 336, 396, 16, CARD, BL, 1.6)
  tx(c, 'ENCODER · SELF-ATTN', 242, 214, BL, 12.5, 1, 700, 'center')
  const drawMiniGrid = (gx: number, gy: number, fn: (r: number, col: number) => [string, string, string]) => {
    for (let r = 0; r < 5; r += 1) {
      for (let col = 0; col < 5; col += 1) {
        const [fl, st, ch] = fn(r, col)
        rrect(c, gx + col * 52, gy + r * 46, 46, 40, 6, fl, st, 1.2)
        if (ch) tx(c, ch, gx + col * 52 + 23, gy + r * 46 + 25, st, 11, 1, 700, 'center')
      }
    }
  }
  drawMiniGrid(114, 240, (_r, col) => {
    const pad = col >= 3
    if (pad && p1 > 0.3) return ['rgba(239,68,68,0.22)', RL, '−∞']
    return ['rgba(96,165,250,0.18)', BL, '✓']
  })
  fade(c, p1, () => {
    pill(c, 242, 502, '① Padding alemán', RL, BG_R, R, 12)
    tx(c, 'Oculta <pad> del origen', 242, 554, DIM, 13.5, 0, 400, 'center')
  })

  // Station 2: Decoder Self-Attention (Causal + Padding)
  rrect(c, 472, 182, 336, 396, 16, CARD, S, 1.6)
  tx(c, 'DECODER · SELF-ATTN', 640, 214, SL, 12.5, 1, 700, 'center')
  drawMiniGrid(512, 240, (r, col) => {
    const pad = col === 4
    const fut = col > r
    if (pad && p3 > 0.3) return ['rgba(239,68,68,0.24)', RL, 'pad']
    if (fut && p2 > 0.3) return ['rgba(255,90,31,0.22)', SL, '−∞']
    return ['rgba(16,185,129,0.18)', GL, '✓']
  })
  fade(c, p2, () => {
    pill(c, 560, 502, '② Causal', SL, BG_S, S, 11.5)
  })
  fade(c, p3, () => {
    pill(c, 718, 502, '③ Padding EN', RL, BG_R, R, 11.5)
    tx(c, 'Tapa futuro y <pad> inglés', 640, 554, DIM, 13.5, 0, 400, 'center')
  })

  // Station 3: Cross-Attention Bridge (HERO: #4 memory_key_padding_mask!)
  rrect(c, 870, 182, 336, 396, 16, p4 > 0.3 ? 'rgba(16,185,129,0.06)' : CARD, p4 > 0.3 ? GL : BD, p4 > 0.3 ? 2.2 : 1.6)
  tx(c, 'CROSS-ATTENTION · PUENTE', 1038, 214, GL, 12.5, 1, 700, 'center')
  drawMiniGrid(910, 240, (_r, col) => {
    const memPad = col >= 3
    if (memPad && p4 > 0.3) return ['rgba(239,68,68,0.26)', RL, '−∞']
    return ['rgba(16,185,129,0.2)', GL, '✓']
  })

  // Visual shutter & deflected red probe on #4!
  if (p4 > 0.05) {
    fade(c, p4, () => {
      const shH = lerp(12, 232, p4)
      rrect(c, 1064, 236, 102, shH, 8, 'rgba(239,68,68,0.18)', RL, 2.2)
      // Red probe blocked at the gate
      const px = lerp(918, 1054, (t * 0.65) % 1)
      dot(c, px, 354, 5, px > 1030 ? RL : GL, 10)
      pill(c, 1038, 502, '④ memory_key_padding_mask', GL, BG_G, G, 11)
      tx(c, 'Bloquea <pad> alemán en memoria', 1038, 554, GL, 13.5, 0, 500, 'center')
    })
  }

  // Flow connectors between stations
  arrow(c, 412, 360, 468, 360, 1, FAIN, 2)
  arrow(c, 810, 360, 866, 360, 1, FAIN, 2)

  pill(c, 640, 622, 'LA CUARTA MÁSCARA EVITA QUE EL DECODER CONSULTE HUECOS VACÍOS DEL ENCODER', SL, BG_S, S, 11.8)
}

// ============================================================================
// C18 — Decoding: Greedy / Beam Search → Radial Probability Fan (T, Top-k, Top-p 90%)
// ============================================================================
function drawC18(e: Curso3Env) {
  const { c, cp } = e
  beatHead(c, 'Decoding:', 'regular la respuesta sin tocar pesos')

  // Persistent frozen-weights badge top-right
  rrect(c, 984, 80, 232, 38, 19, CARD, SL, 1.4)
  drawLock(c, 1010, 101, SL)
  tx(c, 'PESOS CONGELADOS', 1032, 104, SL, 11.5)

  const pTreeOut = 1 - eo(pr(cp, 0.42, 0.5))
  const pFan = eo(pr(cp, 0.48, 0.58))
  const pBeam = eo(pr(cp, 0.25, 0.42))

  // PHASE A (cp 0..0.48): Greedy vs Beam Search continuation tree
  fade(c, pTreeOut, () => {
    const rx = 148
    const ry = 380
    rrect(c, rx - 74, ry - 32, 148, 64, 12, BG_B, BL, 1.8)
    tx(c, '«Hoy voy…»', rx, ry + 7, WH, 20, 0, 500, 'center')

    // Branch 1 (Greedy - top single path)
    quadRibbon(c, rx + 76, ry - 8, 360, 224, 520, 234, 1, S, 4.4)
    rrect(c, 524, 206, 148, 52, 10, BG_S, S, 2)
    tx(c, 'al', 598, 238, WH, 20, 0, 500, 'center')
    quadRibbon(c, 676, 232, 790, 232, 872, 232, 1, S, 4.4)
    rrect(c, 876, 206, 240, 52, 10, BG_S, S, 2)
    tx(c, 'parque (favorita #1)', 996, 238, WH, 16, 0, 500, 'center')
    pill(c, 680, 162, 'GREEDY · SIEMPRE ELIGE LA #1', SL, BG_S, S, 12)

    // Beam Search parallel paths
    fade(c, pBeam, () => {
      const paths = [
        { y: 380, a: 'a la', b: 'panadería (camino 2)' },
        { y: 504, a: 'hacia', b: 'el centro (camino 3)' },
      ]
      paths.forEach(p => {
        quadRibbon(c, rx + 76, ry + 10, 360, p.y, 520, p.y, pBeam, GL, 2.8)
        rrect(c, 524, p.y - 26, 148, 52, 10, BG_G, GL, 1.6)
        tx(c, p.a, 598, p.y + 6, WH, 18, 0, 500, 'center')
        quadRibbon(c, 676, p.y, 790, p.y, 872, p.y, pBeam, GL, 2.8)
        rrect(c, 876, p.y - 26, 240, 52, 10, BG_G, GL, 1.6)
        tx(c, p.b, 996, p.y + 6, WH, 15.5, 0, 500, 'center')
      })
      pill(c, 680, 558, 'BEAM SEARCH · MANTIENE VIVOS LOS k CAMINOS COMPLETOS', GL, BG_G, G, 12)
    })
  })

  // PHASE B (cp 0.48..1.0): Live mathematical softmax(logits / T) Radial Fan + Top-k + Top-p (90 %)
  fade(c, pFan, () => {
    const cx = 640
    const cy = 548
    const rad = 312
    const cands = [
      { w: 'parque', z: 3.1 },
      { w: 'cine', z: 2.35 },
      { w: 'campo', z: 1.75 },
      { w: 'mar', z: 1.15 },
      { w: 'museo', z: 0.55 },
      { w: 'teatro', z: -0.1 },
      { w: 'lago', z: -0.8 },
    ]

    // Smooth temperature sweep: T=0.52 (sharp) -> T=1.75 (flat) -> T=1.0 (balanced at cp=0.78!)
    let T = 1.0
    if (cp < 0.62) T = lerp(0.55, 1.7, pr(cp, 0.5, 0.62))
    else if (cp < 0.72) T = lerp(1.7, 1.0, pr(cp, 0.62, 0.72))

    const exps = cands.map(it => Math.exp(it.z / T))
    const sumE = exps.reduce((a, b) => a + b, 0)
    const probs = exps.map(v => v / sumE)

    const pTopK = eo(pr(cp, 0.66, 0.76))
    const pTopP = eo(pr(cp, 0.74, 0.88))

    // Compute nucleus Top-p >= 0.90 cutoff index
    let cum = 0
    let topPCount = 0
    for (let i = 0; i < probs.length; i += 1) {
      cum += probs[i]
      topPCount = i + 1
      if (cum >= 0.9) break
    }

    // Draw semicircular probability fan (angle PI -> 2*PI)
    let a0 = Math.PI
    let topPEndA = Math.PI
    let topKEndA = Math.PI
    probs.forEach((prob, i) => {
      const span = prob * Math.PI
      const a1 = a0 + span
      if (i < topPCount) topPEndA = a1
      if (i < 3) topKEndA = a1

      const inTopP = i < topPCount
      const dimmed = pTopP > 0.4 && !inTopP
      const col = i === 0 ? S : inTopP ? G : B
      const fill = dimmed
        ? 'rgba(243,242,238,0.03)'
        : i === 0
          ? 'rgba(255,90,31,0.34)'
          : inTopP
            ? 'rgba(16,185,129,0.22)'
            : 'rgba(96,165,250,0.14)'

      c.save()
      c.beginPath()
      c.moveTo(cx, cy)
      c.arc(cx, cy, rad, a0, a1)
      c.closePath()
      c.fillStyle = fill
      c.fill()
      c.strokeStyle = dimmed ? 'rgba(243,242,238,0.12)' : col
      c.lineWidth = dimmed ? 1 : 2
      c.stroke()
      c.restore()

      // Sector label if wide enough
      const mid = (a0 + a1) / 2
      if (span > 0.14) {
        const lr = rad * 0.68
        tx(c, cands[i].w, cx + Math.cos(mid) * lr, cy + Math.sin(mid) * lr - 4, dimmed ? FAIN : WH, 14.5, 0, 500, 'center')
        tx(c, `${Math.round(prob * 100)} %`, cx + Math.cos(mid) * lr, cy + Math.sin(mid) * lr + 14, dimmed ? FAIN : col, 11.5, 1, 700, 'center')
      }
      a0 = a1
    })

    // Inner hub showing live Temperature dial
    c.save()
    c.beginPath()
    c.arc(cx, cy, 86, Math.PI, Math.PI * 2)
    c.closePath()
    c.fillStyle = DK
    c.fill()
    c.strokeStyle = SL
    c.lineWidth = 2
    c.stroke()
    c.restore()
    tx(c, `T = ${T.toFixed(2)}`, cx, cy - 34, WH, 19, 1, 700, 'center')
    tx(c, T < 0.8 ? 'concentra' : T > 1.25 ? 'aplana' : 'equilibrada', cx, cy - 12, SL, 11.5, 1, 700, 'center')

    // Outer Top-k reference arc (k=3)
    fade(c, pTopK * (1 - pTopP * 0.55), () => {
      c.save()
      c.strokeStyle = BL
      c.lineWidth = 4
      c.setLineDash([6, 4])
      c.beginPath()
      c.arc(cx, cy, rad + 16, Math.PI, topKEndA)
      c.stroke()
      c.restore()
    })

    // Outer emerald Top-p (90 %) caliper sweep!
    fade(c, pTopP, () => {
      const curEnd = lerp(Math.PI, topPEndA, pTopP)
      c.save()
      c.strokeStyle = GL
      c.lineWidth = 5.5
      c.beginPath()
      c.arc(cx, cy, rad + 28, Math.PI, curEnd)
      c.stroke()
      c.restore()
      const bx = cx + Math.cos(curEnd) * (rad + 28)
      const by = cy + Math.sin(curEnd) * (rad + 28)
      dot(c, bx, by, 7, WH, 14)
    })

    // Side control readouts (non-overlapping left/right flanks)
    rrect(c, 74, 210, 224, 140, 14, CARD, SL, 1.5)
    tx(c, 'TEMPERATURA (T)', 94, 240, SL, 11.5)
    tx(c, 'softmax(logits / T)', 94, 268, WH, 13.5)
    tx(c, 'T < 1 → segura', 94, 300, PP, 14, 0, 400)
    tx(c, 'T > 1 → creativa', 94, 326, DIM, 14, 0, 400)

    rrect(c, 982, 210, 224, 166, 14, CARD, GL, 1.5)
    tx(c, 'CORTE DEL SORTEO', 1002, 240, GL, 11.5)
    tx(c, 'Top-k: cupo fijo (k)', 1002, 272, BL, 14, 0, 500)
    tx(c, 'Top-p: umbral ≥ 90 %', 1002, 302, GL, 14, 0, 500)
    tx(c, `Activas hoy: ${topPCount} opciones`, 1002, 334, WH, 14, 1, 700)
    tx(c, 'Cola descartada', 1002, 358, FAIN, 12.5, 0, 400)

    pill(c, 640, 622, 'GREEDY · BEAM SEARCH · TEMPERATURA · TOP-K · TOP-P (90 %) — PESOS INTACTOS', GL, BG_G, G, 11.5)
  })
}

// ============================================================================
// C19 — PyTorch: Cuboide 3D [B, S, D] vs [S, B, D] y batch_first=True
// ============================================================================
function drawC19(e: Curso3Env) {
  const { c, cp, t } = e
  beatHead(c, 'Trampa silenciosa PyTorch:', '[B, S, D] vs [S, B, D]')

  const pBug = eo(pr(cp, 0.24, 0.52))
  const pFix = eio(pr(cp, 0.58, 0.82))

  // True 3D layered sentence slabs in isometric perspective (3 sentences × 4 tokens)
  const sentences = [
    { col: S, bg: 'rgba(255,90,31,0.16)', toks: ['La', 'película', 'no', 'buena'] },
    { col: B, bg: 'rgba(96,165,250,0.16)', toks: ['Pedí', 'una', 'hipoteca', 'banco'] },
    { col: G, bg: 'rgba(16,185,129,0.16)', toks: ['Fui', 'a', 'comprar', 'pan'] },
  ]

  // Position of each token cell (b = 0..2 vertical layer, s = 0..3 horizontal sequence)
  const cellPos = (b: number, s: number): [number, number] => [
    232 + s * 162 + b * 34,
    290 + b * 108 - s * 12,
  ]

  // Draw 3 sentence planes back-to-front with depth shadow
  sentences.forEach((sent, b) => {
    const [x0, y0] = cellPos(b, 0)
    const [x3, y3] = cellPos(b, 3)
    // Translucent plane rail connecting the 4 tokens of sentence b
    c.save()
    c.beginPath()
    c.moveTo(x0 - 66, y0 - 24)
    c.lineTo(x3 + 66, y3 - 24)
    c.lineTo(x3 + 78, y3 + 32)
    c.lineTo(x0 - 54, y0 + 32)
    c.closePath()
    c.fillStyle = sent.bg
    c.fill()
    c.strokeStyle = sent.col
    c.lineWidth = 1.6
    c.stroke()
    c.restore()

    tx(c, `B${b}`, x0 - 94, y0 + 10, sent.col, 14, 1, 700, 'center')

    sent.toks.forEach((tok, s) => {
      const [cx, cy] = cellPos(b, s)
      rrect(c, cx - 54, cy - 18, 108, 36, 8, DK, sent.col, 1.4)
      tx(c, tok, cx, cy + 5, WH, 14.5, 0, 500, 'center')
    })
  })

  // Axis arrows (B, S, D) — completely clear of sentence arcs!
  arrow(c, 108, 272, 176, 536, 1, SL, 2.4)
  tx(c, 'B · Lote', 106, 560, SL, 12.5, 1, 700)
  arrow(c, 224, 212, 760, 174, 1, BL, 2.4)
  tx(c, 'S · Secuencia (posiciones)', 490, 166, BL, 12.5, 1, 700, 'center')
  tx(c, 'D · Dimensión (profundidad)', 818, 206, DIM, 11.5)

  // BUG STATE (cp < 0.65): Vertical RED arcs piercing ACROSS different sentences!
  fade(c, pBug * (1 - pFix), () => {
    const [ax, ay] = cellPos(0, 3) // buena
    const [bx, by] = cellPos(1, 3) // banco
    const [cx, cy] = cellPos(2, 3) // pan
    quadRibbon(c, ax, ay + 18, ax + 68, (ay + by) / 2, bx, by - 18, pBug, R, 4, 0, t * 0.8)
    quadRibbon(c, bx, by + 18, bx + 68, (by + cy) / 2, cx, cy - 18, pBug, R, 4, 0, t * 0.8)
    const [ax2, ay2] = cellPos(0, 1)
    const [bx2, by2] = cellPos(1, 1)
    quadRibbon(c, ax2, ay2 + 18, ax2 + 44, (ay2 + by2) / 2, bx2, by2 - 18, pBug, R, 3.2, 1)
  })

  // FIXED STATE (cp >= 0.58): Horizontal EMERALD arcs strictly inside each sentence!
  fade(c, pFix, () => {
    sentences.forEach((_, b) => {
      const [x0, y0] = cellPos(b, 0)
      const [x2, y2] = cellPos(b, 2)
      const [x3, y3] = cellPos(b, 3)
      quadRibbon(c, x3, y3 - 18, (x3 + x2) / 2, y3 - 42, x2, y2 - 18, pFix, GL, 3.4, 0, t * 0.65 + b * 0.3)
      quadRibbon(c, x2, y2 - 18, (x2 + x0) / 2, y2 - 44, x0, y0 - 18, pFix, GL, 2.2, 1)
    })
  })

  // Right status control panel + physical toggle switch
  rrect(c, 896, 224, 314, 344, 18, pFix > 0.5 ? BG_G : BG_R, pFix > 0.5 ? GL : RL, 2)
  tx(c, 'NN.TRANSFORMER (PYTORCH)', 1053, 258, pFix > 0.5 ? GL : RL, 11.5, 1, 700, 'center')

  // Physical toggle pill
  const swX = 958
  const swY = 286
  rrect(c, swX, swY, 190, 44, 22, DK, pFix > 0.5 ? GL : R, 2)
  const knobX = lerp(swX + 24, swX + 166, pFix)
  dot(c, knobX, swY + 22, 15, pFix > 0.5 ? GL : R, 12)
  tx(c, pFix > 0.5 ? 'ON' : 'OFF', pFix > 0.5 ? swX + 58 : swX + 132, swY + 27, WH, 13, 1, 700, 'center')

  tx(c, 'batch_first=True', 1053, 368, WH, 18, 1, 700, 'center')
  line(c, 924, 392, 1182, 392, BD, 1.2)

  if (pFix < 0.5) {
    tx(c, 'Por defecto: [S, B, D]', 1053, 428, RL, 15, 1, 700, 'center')
    tx(c, '«buena» atiende a «banco»', 1053, 466, PP, 15.5, 0, 400, 'center')
    tx(c, 'y a «pan» de otras frases', 1053, 492, PP, 15.5, 0, 400, 'center')
    pill(c, 1053, 520, 'FALLO SILENCIOSO', RL, DK, R, 11.5)
  } else {
    tx(c, 'Alineado: [B, S, D]', 1053, 428, GL, 15, 1, 700, 'center')
    tx(c, 'Cada frase atiende solo', 1053, 466, WH, 16, 0, 500, 'center')
    tx(c, 'a sus propias palabras', 1053, 492, GL, 16, 0, 500, 'center')
    pill(c, 1053, 520, '✓ IGUAL QUE HUGGING FACE', GL, DK, G, 11)
  }

  pill(c, 640, 622, 'FIJA SIEMPRE batch_first=True AL ENTRENAR CON LOTES [B, S, D]', WH, DK, BD, 12)
}

// ============================================================================
// C20 — Escala en GPU (Gradient Accumulation 8×2=16 + fp16/bf16) → Cierre circular «banco»
// ============================================================================
function drawC20(e: Curso3Env) {
  const { c, cp, amp } = e
  const pFinal = eo(pr(cp, 0.58, 0.72))
  const pScaleOut = 1 - eo(pr(cp, 0.54, 0.64))

  if (pFinal < 0.45) {
    beatHead(c, 'Cuando no cabe en GPU:', 'acumular gradientes y 16 bits')
  } else {
    beatHead(c, 'Un mismo motor:', '«banco» vive al fin en dos contextos')
  }

  // PHASE A (cp 0..0.60): 8-sector Gradient Accumulation flywheel + fp16/bf16 + Multi-GPU
  fade(c, pScaleOut, () => {
    const cx = 344
    const cy = 392
    const rad = 144
    const filled = Math.min(8, Math.floor(pr(cp, 0.04, 0.4) * 8.99))
    tx(c, '8 MICROLOTES × BATCH_SIZE = 2', cx, 212, SL, 12, 1, 700, 'center')

    // 8 sectors around flywheel
    for (let i = 0; i < 8; i += 1) {
      const a0 = -Math.PI / 2 + (i * Math.PI * 2) / 8 + 0.04
      const a1 = -Math.PI / 2 + ((i + 1) * Math.PI * 2) / 8 - 0.04
      const on = i < filled
      c.save()
      c.beginPath()
      c.moveTo(cx, cy)
      c.arc(cx, cy, rad, a0, a1)
      c.closePath()
      c.fillStyle = on ? 'rgba(255,90,31,0.3)' : 'rgba(255,255,255,0.03)'
      c.fill()
      c.strokeStyle = on ? S : BD
      c.lineWidth = on ? 2.2 : 1.2
      c.stroke()
      c.restore()
      const mid = (a0 + a1) / 2
      tx(c, '2', cx + Math.cos(mid) * 112, cy + Math.sin(mid) * 112 + 5, on ? WH : FAIN, 13, 1, 700, 'center')
    }

    // Center hub
    c.save()
    c.beginPath()
    c.arc(cx, cy, 74, 0, Math.PI * 2)
    c.fillStyle = DK
    c.fill()
    c.strokeStyle = filled >= 8 ? GL : SL
    c.lineWidth = 2.6
    c.stroke()
    c.restore()
    tx(c, `${filled} × 2 = ${filled * 2}`, cx, cy - 4, WH, 18, 1, 700, 'center')
    tx(c, filled >= 8 ? '1 × step()' : 'acumulando', cx, cy + 20, filled >= 8 ? GL : SL, 11.5, 1, 700, 'center')
    pill(c, cx, 558, 'GRADIENT ACCUMULATION · LOTE EFECTIVO 16', SL, BG_S, S, 11.5)

    // Right: Mixed Precision (fp16/bf16) + Distributed cards
    rrect(c, 608, 198, 594, 158, 16, CARD, GL, 1.8)
    tx(c, 'MIXED PRECISION · 16 BITS', 638, 232, GL, 12.5)
    rrect(c, 638, 256, 360, 26, 6, 'rgba(243,242,238,0.08)', FAIN, 1)
    tx(c, 'fp32 (32 bits)', 1018, 274, FAIN, 12)
    rrect(c, 638, 296, 180, 26, 6, BG_G, GL, 1.8)
    tx(c, 'fp16 / bf16 → menos memoria y más velocidad', 834, 314, GL, 13, 0, 500)

    rrect(c, 608, 392, 594, 158, 16, CARD, BL, 1.8)
    tx(c, 'ENTRENAMIENTO DISTRIBUIDO (VARIAS GPUS)', 638, 426, BL, 12.5)
    for (let g = 0; g < 3; g += 1) {
      rrect(c, 638 + g * 184, 448, 160, 74, 10, BG_B, BL, 1.5)
      tx(c, `GPU ${g + 1}`, 718 + g * 184, 480, WH, 15, 1, 700, 'center')
      tx(c, 'Datos / Modelo', 718 + g * 184, 504, BL, 11.5, 0, 400, 'center')
    }
  })

  // PHASE B (cp 0.58..1.0): Grand circular bookend returning to «banco» separated forever!
  fade(c, pFinal, () => {
    drawCoordFloor(c, 640, 448, 980, 286)
    const ox = 640
    const oy = 526

    // Three family badges crowning the Transformer core
    const fams = [
      { k: 'GPT · Generar', sub: 'máscara causal', col: SL, bg: BG_S, x: 344 },
      { k: 'BERT · Entender', sub: 'bidireccional', col: GL, bg: BG_G, x: 640 },
      { k: 'Enc-Dec · Traducir', sub: 'cross-attention', col: BL, bg: BG_B, x: 936 },
    ]
    fams.forEach(f => {
      rrect(c, f.x - 134, 158, 268, 62, 12, f.bg, f.col, 1.6)
      tx(c, f.k, f.x, 185, WH, 15.5, 0, 500, 'center')
      tx(c, f.sub, f.x, 206, f.col, 11.5, 1, 700, 'center')
    })

    // Central origin Transformer core
    dot(c, ox, oy, 10 + amp * 2.5, WH, 14)
    tx(c, 'BLOQUE TRANSFORMER', ox, oy + 28, DIM, 11.5, 1, 700, 'center')

    // Left emerald contextual vector: banco del parque (clean docking port below card)
    const lx = lerp(ox, 336, pFinal)
    const ly = 368
    arrow(c, ox, oy, lx, ly, pFinal, G, 4.6)
    dot(c, lx, ly, 9 + amp * 2.5, GL, 18)
    rrect(c, 92, 248, 344, 104, 16, BG_G, GL, 2)
    drawParkBench(c, 152, 302, GL)
    tx(c, '«banco» · PARQUE', 206, 288, WH, 19, 0, 600)
    tx(c, 'Vector contextual A', 206, 318, GL, 12.5)

    // Right orange contextual vector: banco de hipoteca (clean docking port below card)
    const rx = lerp(ox, 944, pFinal)
    const ry = 368
    arrow(c, ox, oy, rx, ry, pFinal, S, 4.6)
    dot(c, rx, ry, 9 + amp * 2.5, SL, 18)
    rrect(c, 844, 248, 344, 104, 16, BG_S, S, 2)
    drawBankBuilding(c, 904, 304, SL)
    tx(c, '«banco» · HIPOTECA', 958, 288, WH, 19, 0, 600)
    tx(c, 'Vector contextual B', 958, 318, SL, 12.5)

    // Crisp separation span
    line(c, 356, 368, 924, 368, 'rgba(243,242,238,0.42)', 1.8, 1)
    pill(c, 640, 354, 'POSICIÓN · ATENCIÓN · MÁSCARA', WH, DK, BD, 11.5)

    pill(c, 640, 622, 'UN SOLO BLOQUE · TRES FAMILIAS · SIGUIENTE PARADA: CURSO 04 (FINE-TUNING)', GL, BG_G, G, 12)
  })
}

const CUE_RENDERERS: ReadonlyArray<(e: Curso3Env) => void> = [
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

export function renderCurso3(e: Curso3Env) {
  const fn = CUE_RENDERERS[e.ci] ?? drawC01
  fn(e)
}
