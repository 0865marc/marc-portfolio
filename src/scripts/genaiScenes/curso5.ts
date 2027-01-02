// Curso 05 · The same exam moves from token-level correction to pairwise preference.
type Stage = { c: CanvasRenderingContext2D; ci: number; cp: number; t: number }
const paper = '#F3F2EE',
  blue = '#93C5FD',
  green = '#6EE7B7',
  orange = '#FF8559',
  red = '#FCA5A5',
  dim = '#BCBDBD',
  ink = '#11151b',
  grid = '#41474c'
const decimal = (n: number, d = 2) => n.toFixed(d).replace('.', ',')
const titles = [
  ['¿Cuál es el océano', 'más grande?'],
  ['Una pregunta,', 'una respuesta y un final.'],
  ['De los campos del ejemplo', 'a una petición de código.'],
  ['La misma plantilla', 'al entrenar y al preguntar.'],
  ['Leer todo.', 'Puntuar solo la respuesta.'],
  ['Cuanto más probable es «Pacific»,', 'menor es la pérdida.'],
  ['Antes del ajuste,', 'reservamos la prueba.'],
  ['La base queda fija.', 'Los adaptadores aprenden.'],
  ['¿Se parece a la referencia?', '¿Funciona al ejecutarlo?'],
  ['¿Quién gobierna', 'la Antártida?'],
  ['Una pregunta, dos respuestas', 'y una elección.'],
  ['El mismo juez,', 'una puntuación por respuesta.'],
  ['¿Y si premiamos', 'el mejor chiste?'],
  ['El orden de la resta', 'importa.'],
  ['Del margen a la probabilidad', 'de elegir la preferida.'],
  ['El empuje disminuye', 'al aumentar la ventaja.'],
  ['Dos versiones', 'de la misma conversación.'],
  ['Ocho tandas,', 'una actualización.'],
  ['Un 100 % de aciertos.', '¿En qué examen?'],
  ['El siguiente paso', 'es mejorar al asistente.'],
]
export function renderCurso5({ c, ci, cp, t }: Stage) {
  const step = (a: number, b = a + 0.09) => {
    const u = Math.max(0, Math.min(1, (cp - a) / (b - a)))
    return u * u * (3 - 2 * u)
  }
  const reveal = (at: number, draw: () => void) => {
    const k = step(at)
    if (!k) return
    c.save()
    c.globalAlpha *= k
    c.translate(0, 12 * (1 - k))
    draw()
    c.restore()
  }
  const text = (
    s: string,
    x: number,
    y: number,
    color = paper,
    size = 26,
    mono = false,
    align: CanvasTextAlign = 'center',
  ) => {
    c.font = mono ? 'bold ' + size + 'px monospace' : '500 ' + size + 'px Kanit, sans-serif'
    c.textAlign = align
    c.textBaseline = 'middle'
    c.fillStyle = color
    c.fillText(s, x, y)
  }
  const label = (s: string, x: number, y: number, color = dim, size = 19) => text(s, x, y, color, size, true)
  const line = (x: number, y: number, X: number, Y: number, color = grid, w = 2) => {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(X, Y)
    c.strokeStyle = color
    c.lineWidth = w
    c.stroke()
  }
  const oval = (x: number, y: number, w: number, h: number, color: string, stroke = false) => {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, 2 * Math.PI)
    if (stroke) {
      c.lineWidth = 1.6
      c.strokeStyle = color
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  const plate = (x: number, y: number, w: number, h: number, col: string, fill = ink) => {
    for (const z of [7, 0]) {
      c.beginPath()
      c.roundRect(x - w / 2, y - h / 2 + z, w, h, 12)
      c.fillStyle = z ? '#080a0c' : fill
      c.fill()
      c.strokeStyle = z ? col + '55' : col
      c.lineWidth = 2
      c.stroke()
    }
  }
  const chip = (s: string, x: number, y: number, w: number, color: string) => {
    plate(x, y, w, 62, color)
    label(s, x, y, color, 22)
  }
  const note = (s: string, color = green) => {
    line(480, 585, 800, 585, grid)
    text(s, 640, 630, color, 27)
  }
  const flow = (x: number, y: number, X: number, Y: number, col = blue) => {
    line(x, y, X, Y, col, 2)
    const k = t % 1
    oval(x + (X - x) * k, y + (Y - y) * k, 5, 5, col)
  }
  function globe(x: number, y: number, r: number) {
    c.save()
    c.translate(x, y)
    const g = c.createRadialGradient(-r * 0.45, -r * 0.55, 3, 0, 0, r)
    g.addColorStop(0, '#2d6493')
    g.addColorStop(1, '#0d1e34')
    c.fillStyle = g
    c.beginPath()
    c.arc(0, 0, r, 0, Math.PI * 2)
    c.fill()
    c.clip()
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI) / 9 + t * 0.08
      oval(0, 0, r * Math.abs(Math.cos(a)), r, '#93C5FD66', true)
    }
    for (let i = -4; i <= 4; i++)
      oval(0, r * i * 0.21, r * Math.sqrt(1 - (i * 0.21) ** 2), r * 0.09, '#93C5FD77', true)
    for (let i = 0; i < 5; i++) {
      const k = (i + t * 0.6) % 5
      oval(0, 0, 14 + k * 18, 6 + k * 7, '#6EE7B799', true)
    }
    oval(0, 0, 7, 7, green)
    c.restore()
    oval(x, y, r, r, blue, true)
  }
  function penguin(x: number, y: number) {
    c.save()
    c.translate(x, y + 4 * Math.sin(2 * t))
    oval(0, 91, 93, 13, '#080a0c')
    for (const d of [-1, 1]) {
      oval(28 * d, 80, 28, 10, orange)
      c.save()
      c.rotate(-d * 0.36)
      oval(56 * d, 12, 14, 54, ink)
      c.restore()
    }
    oval(0, 0, 66, 86, '#303840')
    oval(0, 14, 48, 66, paper)
    oval(0, -54, 49, 44, '#303840')
    for (const d of [-1, 1]) {
      oval(16 * d, -53, 13, 16, paper)
      oval(15 * d, -52, 5, 7, ink)
    }
    oval(0, -34, 18, 8, orange)
    c.beginPath()
    c.moveTo(-32, -92)
    for (const [x, y] of [
      [-38, -125],
      [-15, -109],
      [0, -137],
      [15, -109],
      [38, -125],
      [32, -92],
    ])
      c.lineTo(x, y)
    c.fillStyle = '#F9B851'
    c.fill()
    c.restore()
  }
  function treaty(x: number, y: number) {
    for (let i = 2; i >= 0; i--) plate(x + i * 7, y - i * 7, 164, 187, blue, '#1c2936')
    label('TRATADO', x, y - 52, paper, 22)
    for (let i = 0; i < 4; i++) line(x - 58, y - 17 + i * 17, x + 52 - i * 6, y - 17 + i * 17, blue, 3)
    oval(x + 41, y + 51, 23, 23, green)
    oval(x + 41, y + 51, 17, 17, ink, true)
  }
  const [a, b] = titles[ci]
  text(a + ' ', 64, 111, paper, 36, false, 'left')
  text(b, 64 + c.measureText(a + ' ').width, 111, orange, 36, false, 'left')
  switch (ci) {
    case 0:
    case 1: {
      const solved = ci === 1
      globe(307, 366, 177)
      const fold = solved ? 1 - step(0.18, 0.37) : step(0.28, 0.53)
      for (let i = 3; i > 0; i--) plate(856 + 5 * i, 340 + fold * 12 * i, 600, 170, grid, '#202328')
      plate(856, 340, 600, 170, solved ? green : blue)
      label(solved ? 'AJUSTE SUPERVISADO  /  SFT' : 'MODELO BASE', 856, 291, solved ? green : blue)
      text('¿Cuál es el océano más grande?', 856, 357, paper, 32)
      reveal(solved ? 0.36 : 0.53, () => {
        text(solved ? 'El Pacífico' : '¿Y el segundo más grande?', solved ? 822 : 856, 518, solved ? green : red, 31)
        if (solved) chip('</s>', 1025, 518, 105, orange)
      })
      reveal(0.6, () =>
        note(
          solved ? 'Ejemplos de instrucción y respuesta ideal' : 'El modelo continúa el examen.',
          solved ? green : orange,
        ),
      )
      break
    }
    case 2:
    case 3: {
      const ask = ci === 3
      for (let i = 3; i >= 0; i--) plate(642 + i * 6, 355 - i * 5, 916, 352, i ? grid : blue, '#131a21')
      const row = (s: string, y: number, color: string) => text(s, 235, y, color, 25, true, 'left')
      row('### Instruction:', 230, blue)
      row('Write a Python function that returns x² + 3x.', 279, paper)
      row('### Response:', 354, orange)
      const blank = ask && cp > 0.43 && cp < 0.75
      if (!blank)
        reveal(ask ? -0.2 : 0.22, () => {
          row('def f(x):', 407, green)
          row('    return x**2 + 3*x', 458, green)
        })
      else line(235, 390, 235, 423, green, 4)
      if (ask) reveal(0.72, () => chip('</s>', 938, 459, 122, orange))
      else reveal(0.44, () => label('Sin input extra', 946, 229, dim))
      reveal(0.43, () =>
        note(
          ask
            ? blank
              ? 'Tu consulta termina justo aquí.'
              : 'El token de fin cierra el turno.'
            : 'CodeAlpaca-20k   ·   ≈ 40 % con contexto adicional',
        ),
      )
      break
    }
    case 4: {
      label('CONTEXTO', 309, 229, blue)
      label('RESPUESTA', 854, 229, green)
      const mask = step(0.25, 0.57)
      ;['Which is the largest ocean?', 'The', 'Pacific', 'Ocean', '</s>'].forEach((s, i) => {
        const x = [309, 626, 804, 987, 1133][i]
        chip(s, x, 350, i ? [0, 120, 190, 145, 111][i] : 456, i ? green : blue)
        if (i)
          reveal(0.46 + i * 0.06, () => {
            line(x, 395, x, 449, green)
            oval(x, 456, 7, 7, green)
            label('LOSS', x, 493, green)
          })
      })
      c.fillStyle = '#93c5fd22'
      c.fillRect(81, 289, 456 * mask, 136)
      line(81 + 456 * mask, 289, 81 + 456 * mask, 425, blue, 3)
      reveal(0.44, () => label('SE LEE  ·  SIN PÉRDIDA DIRECTA', 309, 493, blue))
      note('### Response:   marca dónde empieza la parte evaluada.')
      break
    }
    case 5:
    case 14:
    case 15: {
      const loss = ci === 5,
        spring = ci === 15
      const v = loss ? 0.2 + 0.5 * step(0.58, 0.75) : spring ? 3 * step(0.62, 0.81) : step(0.61, 0.76)
      const sigmoid = (d: number) => 1 / (1 + Math.exp(-d))
      const fn = (d: number) => (loss ? -Math.log(d) : spring ? -Math.log(sigmoid(d)) : sigmoid(d))
      const X = (u: number) => 113 + u * 614,
        Y = (u: number) => 536 - u * (loss ? 138 : 327)
      const arg = (u: number) => (loss ? u : spring ? u * 3 : u * 6 - 3)
      for (let i = 0; i <= 6; i++) {
        line(X(i / 6), 193, X(i / 6), 536)
        line(113, 536 - i * 55, 727, 536 - i * 55)
        if (i % 2 === 0 || i === 3) label(decimal(arg(i / 6), loss ? 2 : spring ? 1 : 0), X(i / 6), 560)
      }
      for (let i = loss ? 19 : 1; i <= 200; i++)
        line(X((i - 1) / 200), Y(fn(arg((i - 1) / 200))), X(i / 200), Y(fn(arg(i / 200))), green, 4)
      const x = X(loss ? v : spring ? v / 3 : (v + 3) / 6),
        y = Y(fn(v))
      line(x, y, x, 536, orange)
      line(113, y, x, y, orange)
      oval(x, y, 11, 11, orange)
      label(loss ? 'P(«Pacific»)' : 'MARGEN Δ', 973, 226, blue, 24)
      text(loss ? Math.round(v * 100) + ' %' : decimal(v, 1), 973, 292, paper, 61)
      label(loss ? 'PÉRDIDA NLL' : spring ? 'PÉRDIDA' : 'PROBABILIDAD', 973, 383, green, 22)
      text(
        loss ? decimal(fn(v)) : spring ? decimal(fn(v), 3) : Math.round(fn(v) * 100) + ' %',
        973,
        451,
        green,
        60,
      )
      if (spring) {
        const end = 917 + v * 75
        for (let i = 0; i < 96; i++) {
          const point = (j: number) => [807 + ((end - 807) * j) / 96, 532 + Math.sin((j * Math.PI) / 6) * 14]
          const p = point(i),
            q = point(i + 1)
          line(p[0], p[1], q[0], q[1], orange, 3)
        }
        oval(807, 532, 7, 7, orange)
        oval(end, 532, 7, 7, orange)
      }
      note(
        loss
          ? 'L = −ln p     ·     The   [ Pacific ]   Ocean'
          : spring
            ? 'L = −ln σ(Δ)     ·     El gradiente pierde fuerza.'
            : 'σ(Δ) = 1 / (1 + exp(−Δ))',
      )
      break
    }
    case 6:
    case 18: {
      const audit = ci === 18
      const split = step(0.23, 0.49)
      label(audit ? 'PARES SINTÉTICOS  /  ENTRENAMIENTO' : 'CODEALPACA-20K', 460, 192, blue, 23)
      for (let i = 0; i < 20; i++) {
        const test = i % 5 === 4
        const x = 193 + (i % 5) * 168 + (test ? 180 * split : 0),
          y = 272 + Math.floor(i / 5) * 76
        const color = test && split > 0.5 ? (audit ? orange : green) : blue
        plate(x, y, 134, 48, color, '#18212c')
        oval(x - 45, y, 6, 6, color)
        line(x - 26, y - 6, x + 47, y - 6, color, 3)
        line(x - 26, y + 7, x + 20, y + 7, color, 3)
      }
      reveal(0.4, () => {
        label(audit ? 'YA VISTOS' : 'PRUEBA', 1045, 192, audit ? orange : green, 23)
        if (audit) {
          const k = step(0.48, 0.67)
          for (let i = 0; i < 4; i++) {
            const x = 1045 - k * 684,
              y = 272 + i * 76
            plate(x, y, 134, 48, orange)
            label('VISTO', x, y, orange)
          }
        }
      })
      note(
        audit
          ? '100 % sobre pares vistos   ·   Falta probar con pares nuevos.'
          : '80 % para entrenar     /     20 % para evaluar',
        audit ? orange : green,
      )
      break
    }
    case 7:
    case 11: {
      const judge = ci === 11
      for (let i = 4; i >= 0; i--) {
        const x = 640 + i * 13,
          y = 389 - i * 19
        plate(x, y, 302, 215, blue, '#152438')
        for (let j = 0; j < 6; j++)
          for (let k = 0; k < 4; k++) oval(x - 110 + 44 * j, y - 62 + k * 43, 6, 6, '#426183')
      }
      plate(640, 388, 258, 65, blue)
      label(judge ? 'GPT-2' : 'OPT-350M', 640, 388, paper, 30)
      if (judge) {
        label('num_labels = 1', 641, 539, blue)
        ;['Pregunta + tratado', 'Pregunta + broma'].forEach((s, i) =>
          reveal(0.16 + i * 0.18, () => {
            const y = 306 + i * 154,
              col = i ? orange : green
            text(s, 244, y, col, 29)
            flow(395, y, 483, y, col)
            flow(853, y, 951, y, col)
            reveal(0.61 + i * 0.13, () => text(i ? '0,03' : '0,89', 1056, y, col, 61))
          }),
        )
        note('Cada salida es una puntuación escalar.')
      } else {
        label('PESOS CONGELADOS', 642, 535, blue)
        for (const d of [-1, 1])
          reveal(0.37, () => {
            const x = 640 + d * (470 - step(0.38, 0.7) * 93)
            flow(x - d * 107, 389, 640 + d * 162, 389, green)
            plate(x, 389, 212, 156, green)
            label(d === 1 ? 'v_proj' : 'q_proj', x, 352, green, 25)
            for (let i = 0; i < 16; i++)
              line(x - 75 + i * 10, 435, x - 75 + i * 10, 407 - Math.sin(i + t * 2) * 11, green, 5)
          })
        note('SFTTrainer   ·   LoRA   ·   r = 16   ·   α = 32')
      }
      break
    }
    case 8: {
      label('SACREBLEU   /   PUNTOS SOBRE 100', 640, 185, blue, 24)
      for (let i = 0; i <= 10; i++) {
        line(292 + i * 86, 244, 292 + i * 86, 509)
        label(String(i * 10), 292 + i * 86, 536)
      }
      ;['Base', 'SFT + LoRA'].forEach((s, i) => {
        const y = 312 + 134 * i,
          n = i ? 14.7 * step(0.42, 0.58) : 0.4,
          col = i ? green : blue
        text(s, 174, y, paper, 28)
        c.fillStyle = col
        c.fillRect(292, y - 23, n * 8.6, 46)
        label(decimal(n, 1), 353 + n * 8.6, y, col, 28)
      })
      reveal(0.58, () => note('Para verificar el código hay que probarlo.', orange))
      break
    }
    case 9:
    case 10:
    case 12: {
      const joke = ci === 12,
        pair = ci === 10
      const tilt = (joke ? -1 : 1) * step(pair ? 0.24 : joke ? 0.33 : 0.63, 0.76)
      label(
        pair
          ? 'PROMPT   /   ¿QUIÉN GOBIERNA LA ANTÁRTIDA?'
          : joke
            ? 'CRITERIO   /   HUMOR'
            : 'CRITERIO   /   INFORMACIÓN',
        640,
        184,
        blue,
        22,
      )
      line(640, 435, 640, 550, dim, 11)
      line(533, 551, 747, 551, dim, 8)
      line(265, 438 + tilt * 46, 1015, 438 - tilt * 46, blue, 7)
      oval(640, 438, 21, 21, ink)
      oval(640, 438, 14, 14, orange)
      for (const d of [-1, 1]) {
        const x = 640 + d * 375,
          y = 438 - d * tilt * 46
        const win = joke ? d > 0 : d < 0
        reveal(d > 0 && !pair && !joke ? 0.34 : 0.08, () => {
          oval(x, y, 156, 21, ink)
          oval(x, y, 156, 21, win ? green : dim, true)
          if (d > 0) penguin(x, y - 100)
          else treaty(x, y - 110)
          text(d > 0 ? 'Mandan los pingüinos' : 'Tratado Antártico', x, y + 51, win ? green : paper, 28)
        })
      }
      note(
        pair
          ? 'chosen   /   preferida                          rejected   /   descartada'
          : joke
            ? 'El juez aprende de las elecciones que recibe.'
            : '¿Cuál de las dos respuestas elegirías?',
        joke ? orange : green,
      )
      break
    }
    case 13: {
      const gap = step(0.25, 0.55)
      for (let i = 0; i <= 10; i++) {
        const x = 151 + i * 98
        line(x, 349, x, 386)
        label(decimal(i / 10, 1), x, 417)
      }
      line(151, 350, 1131, 350, dim)
      const l = 151 + 0.03 * 980,
        r = l + 0.86 * 980 * gap
      line(l, 350, r, 350, green, 9)
      for (const d of [-1, 1]) {
        const x = d > 0 ? r : l,
          col = d > 0 ? green : orange
        line(x, 297, x, 350, col, 3)
        oval(x, 350, 12, 12, col)
        if (d < 0 || gap > 0.42) label(d < 0 ? '0,03' : '0,89', x, 263, col, 31)
      }
      label('Δ = preferida − descartada', 640, 183, blue, 24)
      reveal(0.52, () => text('0,89 − 0,03 = 0,86', 640, 509, green, 46, true))
      note('Δ < 0    ·    El juez da más puntos a la descartada.', orange)
      break
    }
    case 16: {
      label('Human: ¿Quién gobierna la Antártida?', 640, 195, blue, 24)
      for (let i = 0; i < 2; i++) {
        const x = 362 + 556 * i,
          col = i ? orange : green
        flow(640, 221, x, 286, col)
        text(i ? 'Assistant: Los pingüinos…' : 'Assistant: El tratado…', x, 322, col, 29)
        ;['input_ids_', 'attention_mask_'].forEach((s, j) =>
          reveal(0.24 + j * 0.19, () => {
            chip(s + (i ? 'rejected' : 'chosen'), x, 415 + j * 95, 492, col)
          }),
        )
      }
      note('RewardTrainer     ·     2 alternativas × 2 campos')
      break
    }
    case 17: {
      const n = 8 * step(0.32, 0.69)
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 4
        c.beginPath()
        c.arc(423, 370, 157, a + 0.04, a + Math.PI / 4 - 0.04)
        c.lineWidth = 57
        c.strokeStyle = i < n ? green : grid
        c.stroke()
        for (let j = 1; j <= 3; j++)
          oval(
            423 + 157 * Math.cos(a + (j * Math.PI) / 16),
            370 + 157 * Math.sin(a + (j * Math.PI) / 16),
            6,
            6,
            ink,
          )
      }
      text(String(Math.ceil(n) * 3), 423, 350, paper, 72)
      label('PARES', 423, 412, green)
      label('GPT-2   /   LoRA', 915, 259, blue, 24)
      text('3 × 8 = 24', 915, 362, green, 57, true)
      label('SEQ_CLS   ·   r = 8', 915, 455, dim, 22)
      note('Acumulación de gradientes   ·   Un dispositivo')
      break
    }
    case 19: {
      label('MÓDULO 2   /   EN CURSO', 640, 189, orange, 24)
      for (const d of [-1, 1]) {
        const y = 376 + d * 98,
          col = d < 0 ? blue : green
        reveal(d < 0 ? 0.39 : 0.64, () => {
          flow(301, 376, 489, y, col)
          flow(790, y, 987, 376, col)
          chip(d < 0 ? 'PPO + juez' : 'DPO directo', 640, y, 298, col)
        })
      }
      chip('Pares', 193, 376, 207, paper)
      chip('Asistente', 1095, 376, 214, paper)
      note('¿Cómo usarías las preferencias para mejorar la respuesta?')
      break
    }
  }
}
