import type { PublishedCourseId } from './learningCourses'

// Compact declarative 2.5D beat specifications rendered by renderSpec() in genaiCanvasStage.ts.
// Emitted strictly on the matching /genai/curso-X/ subroute so client JS stays safely under the 25 KiB G3 cap.

export type ColKey =
  | 'S' | 'SL' | 'B' | 'BL' | 'G' | 'GL' | 'R' | 'RL'
  | 'W' | 'P' | 'D' | 'F' | 'C' | 'BD' | 'BG' | 'BR' | 'BS' | 'BB' | 'Y' | 'DK' | 'N'

export type Op =
  | readonly ['H', string, string]
  | readonly ['R', number, number, number, number, number, ColKey, ColKey?, number?, number?]
  | readonly ['T', string, number, number, ColKey, number, number?, number?, ('l' | 'c' | 'r')?]
  | readonly ['P', number, number, string, ColKey, ColKey, ColKey?, number?]
  | readonly ['A', number, number, number, number, ColKey, number?, number?, number?, number?]
  | readonly ['Q', number, number, number, number, number, number, ColKey, number?, number?, number?, number?, number?]
  | readonly ['L', number, number, number, number, ColKey, number?, number?]
  | readonly ['D', number, number, number, ColKey, number?, number?, number?]
  | readonly ['K', number, number, ColKey]
  | readonly ['B', number, number, number, number, number, ColKey, number?, number?]
  | readonly ['G', number, number, number, number, ColKey, number?, number?]
  | readonly ['M', number, number, number, number, number, number, readonly Op[]]

export type BeatGroup = readonly [number, number, number, number, number, readonly Op[]]
export type CourseBeatSpec = readonly (readonly BeatGroup[])[]

const g = (a0: number, a1: number, ops: readonly Op[], d0 = 2, d1 = 2, endA = 0): BeatGroup =>
  [a0, a1, d0, d1, endA, ops]

const H = (w1: string, w2: string): Op => ['H', w1, w2]
const R = (x: number, y: number, w: number, h: number, r: number, f: ColKey, s?: ColKey, lw = 1.5, dash = 0): Op =>
  ['R', x, y, w, h, r, f, s, lw, dash]
const T = (
  text: string, x: number, y: number, col: ColKey, sz = 12.5, mono = 1, w = mono ? 700 : 400, al: 'l' | 'c' | 'r' = 'l',
): Op => ['T', text, x, y, col, sz, mono, w, al]
const P = (cx: number, y: number, text: string, fg: ColKey, bg: ColKey, bd?: ColKey, sz = 12): Op =>
  ['P', cx, y, text, fg, bg, bd, sz]
const A = (x0: number, y0: number, x1: number, y1: number, col: ColKey, lw = 2.6, dash = 0, t0 = 0, t1 = 0.01): Op =>
  ['A', x0, y0, x1, y1, col, lw, dash, t0, t1]
const Q = (
  x0: number, y0: number, cx: number, cy: number, x1: number, y1: number,
  col: ColKey, lw = 2.5, dash = 0, spark = 0, t0 = 0, t1 = 0.01,
): Op => ['Q', x0, y0, cx, cy, x1, y1, col, lw, dash, spark, t0, t1]
const L = (x0: number, y0: number, x1: number, y1: number, col: ColKey, lw = 1.8, dash = 0): Op =>
  ['L', x0, y0, x1, y1, col, lw, dash]
const D = (x: number, y: number, r: number, col: ColKey, blur = 0, blink = 0, pulse = 0): Op =>
  ['D', x, y, r, col, blur, blink, pulse]
const K = (cx: number, cy: number, col: ColKey): Op => ['K', cx, cy, col]
const B = (x: number, y: number, w: number, h: number, pct: number, col: ColKey, t0 = 0, t1 = 0.01): Op =>
  ['B', x, y, w, h, pct, col, t0, t1]
const G = (cx: number, cy: number, rad: number, pct: number, col: ColKey, t0 = 0, t1 = 0.01): Op =>
  ['G', cx, cy, rad, pct, col, t0, t1]
const M = (x0: number, y0: number, x1: number, y1: number, t0: number, t1: number, ops: readonly Op[]): Op =>
  ['M', x0, y0, x1, y1, t0, t1, ops]

// ============================================================================
// CURSO 02 (v4 · Guion maestro de 18 cues / 6 escenas / ~5:14)
// 1 única idea por pantalla, sincronizada a las pausas exactas medidas de Ricky.
// ============================================================================
const curso2Spec: CourseBeatSpec = [
  // ── c01 [0.00–15.55s] · Dorsales del Curso 01: gato (0), perro (1), casa (2) ──
  [
    g(0, 0.08, [H('Del Curso 01:', 'cada palabra tenía un dorsal.')]),

    // 3 large jersey/locker cards entering sequentially as Ricky names gato, perro, casa
    g(0.10, 0.22, [
      R(136, 224, 286, 232, 22, 'C', 'BD', 1.8),
      P(279, 252, 'DORSAL #0', 'SL', 'BS', 'S', 12),
      T('gato', 279, 362, 'W', 44, 0, 500, 'c'),
      T('ID = 0', 279, 414, 'D', 14, 1, 700, 'c'),
    ]),
    g(0.18, 0.30, [
      R(497, 224, 286, 232, 22, 'C', 'BD', 1.8),
      P(640, 252, 'DORSAL #1', 'SL', 'BS', 'S', 12),
      T('perro', 640, 362, 'W', 44, 0, 500, 'c'),
      T('ID = 1', 640, 414, 'D', 14, 1, 700, 'c'),
    ]),
    g(0.24, 0.36, [
      R(858, 224, 286, 232, 22, 'C', 'BD', 1.8),
      P(1001, 252, 'DORSAL #2', 'BL', 'BB', 'BL', 12),
      T('casa', 1001, 362, 'W', 44, 0, 500, 'c'),
      T('ID = 2', 1001, 414, 'D', 14, 1, 700, 'c'),
    ]),

    // Human intuition highlight around gato + perro (0.44..0.72), then fades to machine reality
    g(0.44, 0.56, [
      R(116, 200, 686, 280, 28, 'BG', 'GL', 2.4, 1),
      P(459, 502, 'PARA UN HUMANO: GATO Y PERRO SON ANIMALES ✓', 'GL', 'BG', 'GL', 12.5),
    ], 0.72, 0.80, 0.25),

    // Machine reality callout (0.74..1.00)
    g(0.74, 0.84, [
      P(640, 578, '✗ PARA LA MÁQUINA SOLO SON 0, 1 Y 2  ·  SIN SIGNIFICADO TODAVÍA', 'RL', 'BR', 'RL', 13),
    ]),
  ],

  // ── c02 [16.03–31.14s] · One-Hot: una casilla por palabra, todas igual de lejos ──
  [
    g(0, 0.06, [H('One-Hot:', 'una casilla distinta por palabra.')]),

    // Left panel: 3x3 One-Hot table entering cleanly (0.06..0.48)
    g(0.06, 0.18, [
      R(72, 174, 520, 384, 20, 'C', 'BD', 1.6),
      T('CODIFICACIÓN ONE-HOT', 104, 214, 'SL', 12.5),
      R(104, 246, 456, 76, 12, 'DK', 'S', 1.8),
      T('gato', 176, 294, 'W', 26, 0, 500, 'c'),
      T('[  1,   0,   0  ]', 404, 294, 'SL', 22, 1, 700, 'c'),

      R(104, 344, 456, 76, 12, 'DK', 'S', 1.8),
      T('perro', 176, 392, 'W', 26, 0, 500, 'c'),
      T('[  0,   1,   0  ]', 404, 392, 'SL', 22, 1, 700, 'c'),

      R(104, 442, 456, 76, 12, 'DK', 'BL', 1.8),
      T('casa', 176, 490, 'W', 26, 0, 500, 'c'),
      T('[  0,   0,   1  ]', 404, 490, 'BL', 22, 1, 700, 'c'),
    ], 0.54, 0.64, 0.58),

    // Right panel: Equilateral triangle proving equal distance (ignites at 0.52!)
    g(0.52, 0.64, [
      R(632, 174, 576, 384, 20, 'C', 'RL', 2),
      T('DISTANCIAS EN ONE-HOT', 664, 214, 'RL', 12.5),
      L(920, 266, 766, 454, 'RL', 2.4, 1),
      L(920, 266, 1074, 454, 'RL', 2.4, 1),
      L(766, 454, 1074, 454, 'RL', 2.4, 1),
      D(920, 266, 9, 'S', 12), T('gato', 920, 246, 'W', 24, 0, 500, 'c'),
      D(766, 454, 9, 'SL', 12), T('perro', 766, 494, 'W', 24, 0, 500, 'c'),
      D(1074, 454, 9, 'BL', 12), T('casa', 1074, 494, 'W', 24, 0, 500, 'c'),
      T('dist = 1,4', 798, 356, 'RL', 12.5, 1, 700, 'c'),
      T('dist = 1,4', 1042, 356, 'RL', 12.5, 1, 700, 'c'),
      T('dist = 1,4', 920, 444, 'RL', 12.5, 1, 700, 'c'),
      P(640, 594, '✗ «gato» QUEDA IGUAL DE LEJOS DE «perro» QUE DE «casa»', 'RL', 'BR', 'RL', 13),
    ]),
  ],

  // ── c03 [31.72–46.68s] · nn.Embedding: mapa continuo que acerca gato y perro ──
  [
    g(0, 0.08, [H('nn.Embedding:', 'un mapa donde las palabras se mueven.')]),

    g(0.04, 0.14, [
      R(120, 158, 1040, 424, 22, 'C', 'BD', 1.6),
      // Subtle coordinate grid lines
      L(160, 370, 1120, 370, 'BD', 1, 1),
      L(640, 186, 640, 554, 'BD', 1, 1),
      T('MAPA DE COORDENADAS ENTRENABLES (EMBEDDINGS)', 152, 194, 'SL', 12),
    ]),

    // Glowing cluster rings fading in as gato & perro meet (0.58..0.76)
    g(0.56, 0.72, [
      R(246, 232, 376, 276, 138, 'BS', 'S', 2.2, 1),
      T('CERCA · animales', 434, 480, 'SL', 13, 1, 700, 'c'),
      R(816, 290, 250, 188, 94, 'BB', 'BL', 1.8, 1),
      T('LEJOS · vivienda', 941, 456, 'BL', 13, 1, 700, 'c'),
    ]),

    // Live moving nodes: start separated -> glide cleanly to semantic clusters!
    g(0.06, 0.16, [
      M(0, 0, -244, 52, 0.48, 0.74, [
        D(620, 260, 11, 'S', 14, 0, 1),
        T('gato', 620, 300, 'W', 30, 0, 500, 'c'),
        T('[0.82, 0.41]', 620, 322, 'SL', 11.5, 1, 700, 'c'),
      ]),
      M(0, 0, 68, -68, 0.48, 0.74, [
        D(430, 456, 11, 'SL', 14, 0, 1),
        T('perro', 430, 496, 'W', 30, 0, 500, 'c'),
        T('[0.79, 0.36]', 430, 518, 'SL', 11.5, 1, 700, 'c'),
      ]),
      M(0, 0, 136, -98, 0.48, 0.74, [
        D(805, 458, 11, 'BL', 12),
        T('casa', 805, 498, 'W', 30, 0, 500, 'c'),
        T('[−0.61, 0.14]', 805, 520, 'BL', 11.5, 1, 700, 'c'),
      ]),
    ]),

    g(0.74, 0.86, [
      P(640, 610, '✓ nn.Embedding · CADA PALABRA APRENDE SU POSICIÓN POR SIGNIFICADO', 'GL', 'BG', 'GL', 12.5),
    ]),
  ],

  // ── c04 [47.33–63.64s] · La misión real (AG News): clasificar noticias en 4 secciones ──
  [
    g(0, 0.08, [H('Una misión real:', 'clasificar noticias en 4 secciones.')]),

    // Initial random cloud note (0.04..0.38, dims once newspaper mission enters!)
    g(0.04, 0.16, [
      R(320, 174, 640, 152, 20, 'C', 'BD', 1.6),
      T('AL PRINCIPIO LOS PUNTOS ESTÁN AL AZAR', 640, 214, 'SL', 12.5, 1, 700, 'c'),
      D(410, 266, 7, 'F'), D(512, 246, 7, 'F'), D(610, 286, 7, 'F'),
      D(718, 250, 7, 'F'), D(834, 278, 7, 'F'),
      T('¿Hacia dónde debe mover cada palabra la red?', 640, 304, 'W', 20, 0, 400, 'c'),
    ], 0.40, 0.48, 0),

    // Newspaper card hovering over 4 destination trays (0.42..1.00)
    g(0.42, 0.54, [
      R(410, 166, 460, 144, 18, 'BS', 'S', 2.2),
      P(640, 186, 'DATASET · AG NEWS', 'SL', 'DK', 'S', 11.5),
      T('Titular de noticia entrante', 640, 246, 'W', 28, 0, 500, 'c'),
      T('¿A qué sección del periódico pertenece?', 640, 282, 'P', 17, 0, 300, 'c'),
      A(640, 316, 202, 412, 'BL', 2.4, 0, 0.56, 0.66),
      A(640, 316, 494, 412, 'S', 2.4, 0, 0.64, 0.74),
      A(640, 316, 786, 412, 'GL', 2.4, 0, 0.72, 0.82),
      A(640, 316, 1078, 412, 'W', 2.4, 0, 0.80, 0.90),
    ]),

    // 4 trays lighting up strictly as Ricky says Mundo, Deportes, Negocios, Ciencia y Tecnología
    g(0.58, 0.66, [
      R(72, 424, 260, 134, 18, 'BB', 'BL', 2),
      T('SECCIÓN 0', 202, 460, 'BL', 11.5, 1, 700, 'c'),
      T('Mundo', 202, 512, 'W', 30, 0, 500, 'c'),
    ]),
    g(0.66, 0.74, [
      R(364, 424, 260, 134, 18, 'BS', 'S', 2),
      T('SECCIÓN 1', 494, 460, 'SL', 11.5, 1, 700, 'c'),
      T('Deportes', 494, 512, 'W', 30, 0, 500, 'c'),
    ]),
    g(0.74, 0.82, [
      R(656, 424, 260, 134, 18, 'BG', 'GL', 2),
      T('SECCIÓN 2', 786, 460, 'GL', 11.5, 1, 700, 'c'),
      T('Negocios', 786, 512, 'W', 30, 0, 500, 'c'),
    ]),
    g(0.82, 0.90, [
      R(948, 424, 260, 134, 18, 'C', 'W', 2),
      T('SECCIÓN 3', 1078, 460, 'W', 11.5, 1, 700, 'c'),
      T('Ciencia / Tech', 1078, 512, 'W', 28, 0, 500, 'c'),
      P(640, 598, 'CLASIFICAR NOTICIAS LE ENSEÑA A LA RED A ORDENAR EL MAPA', 'GL', 'BG', 'GL', 12.5),
    ]),
  ],

  // ── c05 [64.22–79.12s] · nn.EmbeddingBag: 40 palabras → 1 vector resumen ──
  [
    g(0, 0.08, [H('nn.EmbeddingBag:', '40 palabras → 1 solo vector.')]),

    // Left: 1 news article expanded into 40 word vectors
    g(0.04, 0.18, [
      R(72, 174, 366, 392, 20, 'BB', 'BL', 2),
      T('1 NOTICIA · 40 PALABRAS', 255, 212, 'BL', 12.5, 1, 700, 'c'),
      R(104, 236, 302, 46, 10, 'DK', 'BL', 1.2), T('palabra 1 → [0.21, −0.4, …]', 255, 265, 'P', 13, 1, 400, 'c'),
      R(104, 294, 302, 46, 10, 'DK', 'BL', 1.2), T('palabra 2 → [0.64,  0.1, …]', 255, 323, 'P', 13, 1, 400, 'c'),
      R(104, 352, 302, 46, 10, 'DK', 'BL', 1.2), T('palabra 3 → [−0.1,  0.8, …]', 255, 381, 'P', 13, 1, 400, 'c'),
      T('· · ·', 255, 428, 'D', 22, 1, 700, 'c'),
      R(104, 452, 302, 46, 10, 'DK', 'BL', 1.2), T('palabra 40 → [0.33, 0.5, …]', 255, 481, 'P', 13, 1, 400, 'c'),
      T('= 40 VECTORES SEPARADOS', 255, 538, 'BL', 12.5, 1, 700, 'c'),
    ]),

    // Center: EmbeddingBag mean aggregator (enters at 0.36)
    g(0.36, 0.50, [
      L(442, 260, 526, 354, 'S', 2.4),
      L(442, 370, 526, 370, 'S', 2.4),
      L(442, 476, 526, 386, 'S', 2.4),
      R(534, 286, 224, 168, 20, 'BS', 'S', 2.6),
      T('nn.EmbeddingBag', 646, 336, 'SL', 14, 1, 700, 'c'),
      T('MEDIA', 646, 386, 'W', 32, 0, 500, 'c'),
      T('promedia los 40', 646, 422, 'P', 16, 0, 300, 'c'),
    ]),

    // Right: Single clean summary vector ready for classification (enters at 0.60)
    g(0.60, 0.74, [
      A(768, 370, 834, 370, 'GL', 3.4, 0, 0.60, 0.72),
      R(844, 266, 364, 208, 20, 'BG', 'GL', 2.4),
      P(1026, 290, '1 VECTOR POR NOTICIA', 'GL', 'DK', 'GL', 12),
      T('[ 0.34, −0.12, 0.78, … ]', 1026, 374, 'W', 22, 1, 700, 'c'),
      T('Resumen listo para elegir sección', 1026, 426, 'P', 18, 0, 400, 'c'),
      P(640, 604, '✓ RESUME CUALQUIER NOTICIA EN UN ÚNICO VECTOR DE TAMAÑO FIJO', 'GL', 'BG', 'GL', 12.5),
    ]),
  ],

  // ── c06 [79.70–97.71s] · offsets = [0, 2, 5]: noticias de distinta longitud sin <pad> ──
  [
    g(0, 0.08, [H('Offsets:', 'juntar noticias sin relleno (<pad>).')]),

    // Top row: 3 news items of different lengths (2, 3, 1 words) with actual headlines + IDs
    g(0.04, 0.18, [
      R(96, 162, 290, 86, 14, 'BB', 'BL', 1.8),
      T('NOTICIA 1 · 2 palabras', 241, 190, 'BL', 11.5, 1, 700, 'c'),
      T('«Gol final»  [4, 9]', 241, 228, 'W', 21, 0, 500, 'c'),

      R(434, 162, 412, 86, 14, 'BS', 'S', 1.8),
      T('NOTICIA 2 · 3 palabras', 640, 190, 'SL', 11.5, 1, 700, 'c'),
      T('«Bolsa sube hoy»  [7, 1, 5]', 640, 228, 'W', 21, 0, 500, 'c'),

      R(894, 162, 290, 86, 14, 'BG', 'GL', 1.8),
      T('NOTICIA 3 · 1 palabra', 1039, 190, 'GL', 11.5, 1, 700, 'c'),
      T('«Cohete»  [8]', 1039, 228, 'W', 21, 0, 500, 'c'),
    ]),

    // Middle row: All 3 glued into 1 contiguous row (0.28..0.52) with positions 0..5 underneath
    g(0.28, 0.42, [
      A(640, 256, 640, 318, 'GL', 3, 0, 0.30, 0.40),
      T('SE PEGAN EN UNA SOLA FILA (0 <pad>)', 664, 294, 'D', 12),

      R(124, 336, 162, 78, 12, 'BB', 'BL', 2), T('Gol', 205, 376, 'W', 24, 0, 500, 'c'), T('ID 4', 205, 400, 'BL', 11, 1, 700, 'c'),
      R(296, 336, 162, 78, 12, 'BB', 'BL', 1.4), T('final', 377, 376, 'P', 22, 0, 400, 'c'), T('ID 9', 377, 400, 'D', 11, 1, 700, 'c'),

      R(478, 336, 162, 78, 12, 'BS', 'S', 2), T('Bolsa', 559, 376, 'W', 24, 0, 500, 'c'), T('ID 7', 559, 400, 'SL', 11, 1, 700, 'c'),
      R(650, 336, 162, 78, 12, 'BS', 'S', 1.4), T('sube', 731, 376, 'P', 22, 0, 400, 'c'), T('ID 1', 731, 400, 'D', 11, 1, 700, 'c'),
      R(822, 336, 162, 78, 12, 'BS', 'S', 1.4), T('hoy', 903, 376, 'P', 22, 0, 400, 'c'), T('ID 5', 903, 400, 'D', 11, 1, 700, 'c'),

      R(1004, 336, 162, 78, 12, 'BG', 'GL', 2), T('Cohete', 1085, 376, 'W', 24, 0, 500, 'c'), T('ID 8', 1085, 400, 'GL', 11, 1, 700, 'c'),

      T('pos 0', 205, 440, 'GL', 13, 1, 700, 'c'),
      T('pos 1', 377, 440, 'F', 12, 1, 700, 'c'),
      T('pos 2', 559, 440, 'GL', 13, 1, 700, 'c'),
      T('pos 3', 731, 440, 'F', 12, 1, 700, 'c'),
      T('pos 4', 903, 440, 'F', 12, 1, 700, 'c'),
      T('pos 5', 1085, 440, 'GL', 13, 1, 700, 'c'),
    ]),

    // Markers 0, 2, 5 light up sequentially as Ricky speaks "cero, dos y cinco. Esas marcas se llaman offsets."
    g(0.64, 0.72, [L(118, 326, 118, 446, 'GL', 3.2), A(205, 504, 205, 454, 'GL', 2.8, 0, 0.64, 0.72)]),
    g(0.70, 0.78, [L(468, 326, 468, 446, 'GL', 3.2), A(559, 504, 559, 454, 'GL', 2.8, 0, 0.70, 0.78)]),
    g(0.76, 0.84, [L(994, 326, 994, 446, 'GL', 3.2), A(1085, 504, 1085, 454, 'GL', 2.8, 0, 0.76, 0.84)]),

    g(0.66, 0.80, [
      R(164, 514, 952, 86, 16, 'BG', 'GL', 2.2),
      T('offsets = [ 0, 2, 5 ]', 371, 566, 'W', 26, 1, 700, 'c'),
      L(578, 530, 578, 584, 'GL', 1.5),
      T('Marca dónde empieza cada noticia', 847, 550, 'W', 21, 0, 500, 'c'),
      T('EmbeddingBag promedia cada tramo por separado', 847, 579, 'P', 16, 0, 300, 'c'),
      P(640, 626, '✓ 0 TOKENS <pad>  ·  3 VECTORES RESUMEN EN UN SOLO PASO', 'GL', 'BG', 'GL', 12),
    ]),
  ],

  // ── c07 [98.08–115.31s] · Ciclo PyTorch de 4 pasos: Forward → Loss → Backward → Step ──
  [
    g(0, 0.06, [H('Aprender del error:', 'Forward → Loss → Backward → Step.')]),

    g(0, 0.08, [R(72, 184, 256, 344, 18, 'C', 'BD', 1.4), T('01 · Forward', 200, 362, 'F', 16, 1, 700, 'c')], 0.14, 0.20, 0),
    g(0, 0.08, [R(364, 184, 256, 344, 18, 'C', 'BD', 1.4), T('02 · Loss', 492, 362, 'F', 16, 1, 700, 'c')], 0.28, 0.34, 0),
    g(0, 0.08, [R(656, 184, 256, 344, 18, 'C', 'BD', 1.4), T('03 · Backward', 784, 362, 'F', 16, 1, 700, 'c')], 0.42, 0.48, 0),
    g(0, 0.08, [R(948, 184, 256, 344, 18, 'C', 'BD', 1.4), T('04 · Step', 1076, 362, 'F', 16, 1, 700, 'c')], 0.56, 0.62, 0),

    // Step 1: Forward (0.14) — puntúa las 4 secciones
    g(0.14, 0.24, [
      R(72, 184, 256, 344, 18, 'BB', 'BL', 2.4),
      P(200, 206, 'PASO 01', 'BL', 'DK', 'BL', 11),
      T('Forward', 200, 276, 'W', 28, 0, 500, 'c'),
      R(100, 304, 200, 92, 12, 'DK', 'BL', 1.4),
      T('NEGOCIOS', 112, 328, 'SL', 10), B(184, 318, 102, 9, 0.86, 'S', 0.16, 0.28),
      T('DEPORTES', 112, 350, 'GL', 10), B(184, 340, 102, 9, 0.34, 'GL', 0.16, 0.28),
      T('MUNDO', 112, 372, 'D', 10), B(184, 362, 102, 9, 0.20, 'BL', 0.16, 0.28),
      T('Puntúa las 4 secciones', 200, 434, 'P', 18, 0, 400, 'c'),
      T('logits = model(x)', 200, 492, 'BL', 12, 1, 700, 'c'),
    ], 0.32, 0.38, 0.72),

    // Step 2: Loss (0.28) — mide cuánto se equivocó
    g(0.28, 0.38, [
      A(334, 356, 358, 356, 'S', 3, 0, 0.28, 0.36),
      R(364, 184, 256, 344, 18, 'BS', 'S', 2.4),
      P(492, 206, 'PASO 02', 'SL', 'DK', 'S', 11),
      T('Loss', 492, 276, 'W', 28, 0, 500, 'c'),
      R(392, 304, 200, 92, 12, 'DK', 'RL', 1.4),
      T('Pred: Negocios ✗', 492, 338, 'RL', 13, 1, 700, 'c'),
      T('Real: Deportes ✓', 492, 374, 'GL', 13, 1, 700, 'c'),
      T('Mide el error', 492, 434, 'P', 18, 0, 400, 'c'),
      T('CrossEntropyLoss', 492, 492, 'SL', 12, 1, 700, 'c'),
    ], 0.46, 0.52, 0.72),

    // Step 3: Backward (0.42) — calcula qué pesos causaron el error
    g(0.42, 0.52, [
      A(626, 356, 650, 356, 'Y', 3, 0, 0.42, 0.50),
      R(656, 184, 256, 344, 18, 'BS', 'Y', 2.4),
      P(784, 206, 'PASO 03', 'Y', 'DK', 'Y', 11),
      T('Backward', 784, 276, 'W', 28, 0, 500, 'c'),
      R(684, 304, 200, 92, 12, 'DK', 'Y', 1.4),
      A(854, 350, 714, 350, 'Y', 3.6, 0, 0.44, 0.56),
      T('Calcula gradientes', 784, 434, 'P', 18, 0, 400, 'c'),
      T('loss.backward()', 784, 492, 'Y', 12.5, 1, 700, 'c'),
    ], 0.60, 0.66, 0.72),

    // Step 4: Step (0.56) — ajusta los pesos + bucle de vuelta
    g(0.56, 0.66, [
      A(918, 356, 942, 356, 'GL', 3, 0, 0.56, 0.64),
      R(948, 184, 256, 344, 18, 'BG', 'GL', 2.4),
      P(1076, 206, 'PASO 04', 'GL', 'DK', 'GL', 11),
      T('Step', 1076, 276, 'W', 28, 0, 500, 'c'),
      R(976, 304, 200, 92, 12, 'DK', 'GL', 1.4),
      T('w: 0.42 → 0.45', 1076, 358, 'GL', 19, 1, 700, 'c'),
      T('Ajusta los pesos', 1076, 434, 'P', 18, 0, 400, 'c'),
      T('optimizer.step()', 1076, 492, 'GL', 12.5, 1, 700, 'c'),
    ]),

    // Return loop ignites right as Ricky says "Vuelta tras vuelta: forward, loss, backward y step"
    g(0.70, 0.80, [
      Q(1076, 540, 640, 626, 200, 540, 'S', 2.8, 1, 0.5, 0.70, 0.86),
      P(640, 608, 'VUELTA TRAS VUELTA EN CADA LOTE · + optimizer.zero_grad()', 'SL', 'BS', 'S', 12),
    ]),
  ],

  // ── c08 [115.57–130.44s] · El examen con noticias nuevas: model.eval() + torch.no_grad() ──
  [
    g(0, 0.06, [H('El día del examen:', 'model.eval() + torch.no_grad().')]),

    g(0.04, 0.18, [
      R(72, 162, 532, 418, 20, 'C', 'RL', 1.6),
      T('MODO ENTRENAMIENTO · model.train()', 100, 198, 'RL', 12.5),
      R(100, 224, 476, 152, 14, 'DK', 'BD', 1.2),
      T('DROPOUT ACTIVO', 124, 256, 'SL', 11.5),
      L(158, 308, 508, 308, 'BD', 1.4, 1),
      D(158, 308, 12, 'S', 10, 5.2), D(228, 308, 12, 'S', 10, 7.1), D(298, 308, 12, 'S', 10, 4.3),
      D(368, 308, 12, 'S', 10, 6.4), D(438, 308, 12, 'S', 10, 8.2), D(508, 308, 12, 'S', 10, 5.9),
      T('Apaga neuronas al azar mientras aprende', 124, 356, 'D', 15.5, 0, 300),
      R(100, 396, 476, 154, 14, 'DK', 'BD', 1.2),
      T('REGISTRO DE GRADIENTES ACTIVO', 124, 428, 'RL', 11.5),
      B(124, 452, 428, 26, 0.88, 'R', 0.06, 0.24),
      T('Guarda todos los cálculos para backward()', 124, 514, 'D', 15.5, 0, 300),
    ], 0.48, 0.58, 0.42),

    g(0.26, 0.38, [
      R(676, 162, 532, 418, 20, 'BG', 'GL', 2.4),
      T('MODO EXAMEN · NOTICIAS NUEVAS (TEST)', 704, 198, 'GL', 12.5),
    ]),
    g(0.28, 0.38, [R(704, 224, 476, 152, 14, 'DK', 'BD', 1.2, 1), T('1 · model.eval()', 942, 306, 'F', 18, 1, 700, 'c')], 0.50, 0.56, 0),
    g(0.32, 0.42, [R(704, 396, 476, 154, 14, 'DK', 'BD', 1.2, 1), T('2 · torch.no_grad()', 942, 478, 'F', 18, 1, 700, 'c')], 0.70, 0.76, 0),

    g(0.52, 0.64, [
      R(704, 224, 476, 152, 14, 'DK', 'GL', 2),
      P(808, 238, '1 · model.eval()', 'GL', 'BG', 'GL', 11.5),
      L(762, 308, 1112, 308, 'GL', 1.8),
      D(762, 308, 12, 'GL', 12), D(832, 308, 12, 'GL', 12), D(902, 308, 12, 'GL', 12),
      D(972, 308, 12, 'GL', 12), D(1042, 308, 12, 'GL', 12), D(1112, 308, 12, 'GL', 12),
      T('✓ Estabiliza las capas (Dropout fijo)', 728, 356, 'W', 16.5, 0, 400),
    ]),
    g(0.72, 0.84, [
      R(704, 396, 476, 154, 14, 'DK', 'GL', 2),
      P(826, 410, '2 · torch.no_grad()', 'GL', 'BG', 'GL', 11.5),
      B(728, 456, 428, 26, 0.18, 'G', 0.72, 0.88),
      T('✓ No guarda gradientes · memoria libre', 728, 514, 'W', 16.5, 0, 400),
      P(640, 614, '✓ USA SIEMPRE LAS DOS ÓRDENES JUNTAS AL EXAMINAR EL MODELO', 'GL', 'BG', 'GL', 12.5),
    ]),
  ],

  // ── c09 [130.87–146.04s] · El orden perdido: «El perro persigue al gato» ↔ «El gato persigue al perro» ──
  [
    g(0, 0.08, [H('Qué perdimos al promediar:', '¿quién persigue a quién?')]),

    g(0.06, 0.18, [
      R(96, 174, 1088, 226, 22, 'C', 'BD', 1.6),
      T('OBSERVA QUÉ PASA AL INTERCAMBIAR DOS PALABRAS', 640, 214, 'D', 12.5, 1, 700, 'c'),
      // Fixed words: El, persigue, al
      R(138, 258, 130, 88, 14, 'DK', 'BD', 1.4), T('El', 203, 312, 'P', 28, 0, 400, 'c'),
      R(512, 258, 240, 88, 14, 'DK', 'BD', 1.4), T('persigue', 632, 312, 'P', 28, 0, 400, 'c'),
      R(776, 258, 120, 88, 14, 'DK', 'BD', 1.4), T('al', 836, 312, 'P', 28, 0, 400, 'c'),

      // Swapping words! perro (x=292 -> x=920) & gato (x=920 -> x=292) at cp=0.52..0.68!
      M(0, 0, 628, 0, 0.50, 0.68, [
        R(292, 258, 196, 88, 14, 'BS', 'S', 2.4),
        T('perro', 390, 312, 'W', 30, 0, 500, 'c'),
      ]),
      M(0, 0, -628, 0, 0.50, 0.68, [
        R(920, 258, 196, 88, 14, 'BB', 'BL', 2.4),
        T('gato', 1018, 312, 'W', 30, 0, 500, 'c'),
      ]),
    ]),

    // Frozen average vector underneath (never moves during the swap!)
    g(0.28, 0.42, [
      A(640, 406, 640, 464, 'S', 3, 0, 0.28, 0.38),
      R(240, 472, 800, 102, 18, 'BR', 'RL', 2.2),
      K(294, 524, 'RL'),
      T('PROMEDIO (EmbeddingBag)  =  [ 0.34, −0.12, 0.78, … ]', 666, 514, 'W', 22, 1, 700, 'c'),
      T('Inmóvil: sumar las mismas palabras en otro orden da el mismo resultado', 666, 548, 'RL', 16, 0, 400, 'c'),
    ]),

    g(0.72, 0.84, [
      P(640, 606, '✗ EXACTAMENTE EL MISMO VECTOR  ·  HISTORIA COMPLETAMENTE OPUESTA', 'RL', 'BR', 'RL', 13),
    ]),
  ],

  // ── c10 [146.47–166.14s] · Trigrama: [hoy, quiero] → aprender → [quiero, aprender] → algo ──
  [
    g(0, 0.08, [H('N-gramas (trigrama):', 'respetar el orden con una ventana.')]),

    g(0.06, 0.16, [
      R(72, 182, 1136, 350, 22, 'C', 'BD', 1.6),
      T('JUEGO: MIRAR 2 PALABRAS EN ORDEN PARA ADIVINAR LA SIGUIENTE', 640, 224, 'BL', 12.5, 1, 700, 'c'),

      // Word 1: hoy (dims when window leaves it behind at 0.76!)
      R(124, 314, 184, 90, 14, 'DK', 'BD', 1.6), T('hoy', 216, 370, 'W', 28, 0, 500, 'c'),
      // Word 2: quiero
      R(334, 314, 184, 90, 14, 'DK', 'BD', 1.6), T('quiero', 426, 370, 'W', 28, 0, 500, 'c'),
      // Word 3: aprender (hidden until 0.30, then reveals green!)
      R(544, 314, 196, 90, 14, 'DK', 'BD', 1.6, 1),
      // Word 4: algo (hidden until 0.66, then reveals green!)
      R(766, 314, 184, 90, 14, 'DK', 'BD', 1.6, 1),
      // Word 5: nuevo
      R(976, 314, 184, 90, 14, 'DK', 'BD', 1.2, 1), T('nuevo', 1068, 370, 'F', 24, 0, 300, 'c'),
    ]),

    // '?' placeholders before reveals
    g(0.06, 0.14, [T('?', 642, 372, 'SL', 34, 1, 700, 'c')], 0.28, 0.34, 0),
    g(0.06, 0.14, [T('?', 858, 372, 'F', 34, 1, 700, 'c')], 0.64, 0.70, 0),

    // Reveal 1: aprender (at 0.30 right when Ricky says "Hoy quiero… aprender")
    g(0.29, 0.38, [
      R(544, 314, 196, 90, 14, 'BG', 'GL', 2.2),
      T('aprender', 642, 370, 'W', 28, 0, 500, 'c'),
    ]),
    // Reveal 2: algo (at 0.65 right when Ricky says "para predecir algo")
    g(0.64, 0.73, [
      R(766, 314, 184, 90, 14, 'BG', 'GL', 2.2),
      T('algo', 858, 370, 'W', 28, 0, 500, 'c'),
    ]),

    // Sliding 2-word orange window: starts around [hoy, quiero], slides right to [quiero, aprender] at 0.50..0.64!
    g(0.14, 0.24, [
      M(0, 0, 216, 0, 0.50, 0.64, [
        P(321, 260, 'VENTANA = 2 PISTAS', 'W', 'S', 'S', 11.5),
        R(112, 302, 418, 114, 18, 'N', 'S', 3.4),
      ]),
    ]),

    // Problem callout (0.76..1.00): "hoy" left behind!
    g(0.76, 0.86, [
      R(124, 314, 184, 90, 14, 'BR', 'RL', 2.2),
      T('hoy', 216, 370, 'RL', 28, 0, 400, 'c'),
      T('OLVIDADA ✗', 216, 434, 'RL', 12, 1, 700, 'c'),
      P(640, 576, '✗ AL AVANZAR LA VENTANA FIJA, PIERDE TODO LO QUE QUEDÓ ATRÁS', 'RL', 'BR', 'RL', 13),
    ]),
  ],

  // ── c11 [166.63–184.83s] · Phase A: Word2Vec (vecinos) → Phase B: GloVe (recuento global) ──
  [
    // Phase A (0..0.65): Word2Vec CBOW fills «El ___ duerme tranquilo»
    g(0, 0.08, [
      H('Word2Vec:', 'aprender el mapa por sus vecinos.'),
      R(100, 186, 1080, 326, 22, 'C', 'BD', 1.6),
      T('SIN ETIQUETAS MANUALES · ADIVINA LA PALABRA ESCONDIDA', 640, 228, 'BL', 12.5, 1, 700, 'c'),

      R(164, 304, 152, 86, 14, 'DK', 'BL', 1.8), T('El', 240, 358, 'W', 30, 0, 400, 'c'),
      R(366, 294, 218, 106, 16, 'BS', 'S', 2.8, 1),
      R(634, 304, 216, 86, 14, 'DK', 'BL', 1.8), T('duerme', 742, 358, 'W', 30, 0, 400, 'c'),
      R(892, 304, 226, 86, 14, 'DK', 'BL', 1.8), T('tranquilo', 1005, 358, 'W', 30, 0, 400, 'c'),

      A(322, 347, 358, 347, 'S', 3, 0, 0.22, 0.36),
      A(628, 347, 592, 347, 'S', 3, 0, 0.22, 0.36),
      P(640, 566, 'WORD2VEC (CBOW) · MILLONES DE FRASES SIN ETIQUETADO HUMANO', 'GL', 'BG', 'GL', 12.5),
    ], 0.64, 0.70, 0),
    g(0.06, 0.14, [T('___', 475, 360, 'SL', 34, 1, 700, 'c')], 0.44, 0.50, 0),
    g(0.46, 0.54, [
      R(366, 294, 218, 106, 16, 'BG', 'GL', 2.8),
      T('gato', 475, 360, 'W', 38, 0, 500, 'c'),
    ], 0.64, 0.70, 0),

    // Phase B (0.66..1.00): GloVe global co-occurrence table -> reusable map
    g(0.66, 0.74, [
      H('GloVe:', 'contar parejas en todos los textos.'),
      R(136, 186, 488, 366, 20, 'C', 'GL', 2),
      T('TABLA DE COAPARICIÓN GLOBAL', 380, 224, 'GL', 12.5, 1, 700, 'c'),
      // Column headers
      T('gato', 322, 266, 'P', 15, 1, 700, 'c'), T('perro', 426, 266, 'P', 15, 1, 700, 'c'), T('duerme', 530, 266, 'P', 15, 1, 700, 'c'),
      // Row 1: gato
      T('gato', 222, 326, 'P', 16, 1, 700, 'r'),
      R(278, 288, 88, 62, 10, 'DK', 'BD', 1), T('—', 322, 326, 'F', 18, 1, 400, 'c'),
      R(382, 288, 88, 62, 10, 'BG', 'GL', 1.8), T('ALTA', 426, 325, 'GL', 13, 1, 700, 'c'),
      R(486, 288, 88, 62, 10, 'BS', 'S', 1.8), T('ALTA', 530, 325, 'SL', 13, 1, 700, 'c'),
      // Row 2: perro
      T('perro', 222, 408, 'P', 16, 1, 700, 'r'),
      R(278, 370, 88, 62, 10, 'BG', 'GL', 1.8), T('ALTA', 322, 407, 'GL', 13, 1, 700, 'c'),
      R(382, 370, 88, 62, 10, 'DK', 'BD', 1), T('—', 426, 408, 'F', 18, 1, 400, 'c'),
      R(486, 370, 88, 62, 10, 'BB', 'BL', 1.4), T('MEDIA', 530, 407, 'BL', 12, 1, 700, 'c'),
      // Row 3: casa
      T('casa', 222, 490, 'P', 16, 1, 700, 'r'),
      R(278, 452, 88, 62, 10, 'DK', 'BD', 1), T('BAJA', 322, 489, 'F', 12, 1, 700, 'c'),
      R(382, 452, 88, 62, 10, 'DK', 'BD', 1), T('BAJA', 426, 489, 'F', 12, 1, 700, 'c'),
      R(486, 452, 88, 62, 10, 'DK', 'BD', 1), T('BAJA', 530, 489, 'F', 12, 1, 700, 'c'),

      A(646, 368, 728, 368, 'GL', 3.4, 0, 0.74, 0.86),
      R(746, 238, 398, 260, 20, 'BG', 'GL', 2.2),
      P(945, 266, 'MAPA GLOVE REUTILIZABLE', 'GL', 'DK', 'GL', 12),
      T('Frecuencias de todo', 945, 354, 'W', 26, 0, 500, 'c'),
      T('el corpus → coordenadas', 945, 392, 'W', 26, 0, 500, 'c'),
      T('Listo para cargar en proyectos nuevos', 945, 446, 'P', 16, 0, 300, 'c'),
    ]),
  ],

  // ── c12 [185.50–201.44s] · El límite del vector estático: «banco» (parque vs hipoteca) ──
  [
    g(0, 0.08, [H('El límite del mapa:', 'un único punto fijo para «banco».')]),

    // Center locked «banco» card
    g(0.06, 0.18, [
      R(460, 224, 360, 262, 22, 'BS', 'S', 2.8),
      K(640, 286, 'SL'),
      T('«banco»', 640, 358, 'W', 46, 0, 500, 'c'),
      T('[ 0.31, −0.44, 0.82 ]', 640, 406, 'SL', 18, 1, 700, 'c'),
      P(640, 434, '1 ÚNICO VECTOR FIJO', 'W', 'S', 'S', 12),
    ]),

    // Left: Parque (enters at 0.16 right when Ricky says "sentarte en un banco del parque")
    g(0.16, 0.28, [
      R(72, 250, 316, 210, 20, 'BG', 'GL', 2.2),
      T('CONTEXTO A', 230, 290, 'GL', 12.5, 1, 700, 'c'),
      T('Parque', 230, 354, 'W', 38, 0, 500, 'c'),
      T('«Sentarse en un banco»', 230, 412, 'P', 20, 0, 300, 'c'),
      A(396, 355, 452, 355, 'GL', 3.4, 0, 0.20, 0.34),
    ]),

    // Right: Hipoteca (enters at 0.32 right when Ricky says "pedir una hipoteca en un banco")
    g(0.32, 0.44, [
      R(892, 250, 316, 210, 20, 'BB', 'BL', 2.2),
      T('CONTEXTO B', 1050, 290, 'BL', 12.5, 1, 700, 'c'),
      T('Hipoteca', 1050, 354, 'W', 38, 0, 500, 'c'),
      T('«Pedir crédito al banco»', 1050, 412, 'P', 20, 0, 300, 'c'),
      A(884, 355, 828, 355, 'BL', 3.4, 0, 0.36, 0.50),
    ]),

    g(0.56, 0.70, [
      P(640, 560, '✗ DOS SIGNIFICADOS OPUESTOS → MISMO PUNTO · HAY QUE SEGUIR LA FRASE', 'RL', 'BR', 'RL', 12.5),
    ]),
  ],

  // ── c13 [202.03–217.23s] · RNN: la libreta que se va apagando en frases largas ──
  [
    g(0, 0.08, [H('Red recurrente (RNN):', 'una libreta que se apaga.')]),

    g(0.06, 0.18, [
      R(72, 178, 1136, 368, 22, 'C', 'RL', 1.8),
      T('LEE PALABRA A PALABRA ACTUALIZANDO UN ESTADO OCULTO (LIBRETA MENTAL)', 640, 218, 'SL', 12, 1, 700, 'c'),

      R(106, 274, 136, 72, 14, 'BS', 'S', 2.4), T('El', 174, 320, 'W', 26, 0, 500, 'c'),
      B(116, 370, 116, 16, 0.96, 'S', 0.24, 0.40), T('96 %', 174, 418, 'SL', 15, 1, 700, 'c'),
      A(248, 310, 286, 310, 'S', 2.8, 0, 0.28, 0.40),

      R(292, 274, 136, 72, 14, 'BS', 'SL', 2), T('gato', 360, 320, 'W', 26, 0, 400, 'c'),
      B(302, 370, 116, 16, 0.64, 'SL', 0.36, 0.52), T('64 %', 360, 418, 'SL', 15, 1, 700, 'c'),
      A(434, 310, 472, 310, 'SL', 2.4, 0, 0.40, 0.52),

      R(478, 274, 136, 72, 14, 'C', 'BD', 1.6), T('…', 546, 320, 'P', 26, 0, 400, 'c'),
      B(488, 370, 116, 16, 0.36, 'Y', 0.48, 0.64), T('36 %', 546, 418, 'Y', 15, 1, 700, 'c'),
      A(620, 310, 658, 310, 'D', 2, 0, 0.52, 0.64),

      R(664, 274, 136, 72, 14, 'C', 'BD', 1.4), T('no', 732, 320, 'RL', 28, 0, 500, 'c'),
      B(674, 370, 116, 16, 0.16, 'RL', 0.60, 0.76), T('16 %', 732, 418, 'RL', 15, 1, 700, 'c'),
      A(806, 310, 844, 310, 'F', 1.8, 1, 0.64, 0.76),

      R(850, 274, 142, 72, 14, 'C', 'BD', 1.2), T('quiere', 921, 320, 'D', 24, 0, 400, 'c'),
      B(860, 370, 122, 16, 0.07, 'R', 0.70, 0.84), T('7 %', 921, 418, 'RL', 15, 1, 700, 'c'),
      A(998, 310, 1034, 310, 'F', 1.5, 1, 0.74, 0.84),

      R(1040, 274, 138, 72, 14, 'BR', 'RL', 2), T('comer', 1109, 320, 'RL', 24, 0, 500, 'c'),
      B(1050, 370, 118, 16, 0.03, 'R', 0.78, 0.90), T('≈ 0 %', 1109, 418, 'RL', 15, 1, 700, 'c'),

      // Traveling notebook indicator gliding from El -> comer
      M(0, 0, 935, 0, 0.16, 0.82, [
        P(174, 466, 'LIBRETA (ESTADO OCULTO)', 'SL', 'BS', 'S', 11),
      ]),
    ]),

    g(0.76, 0.88, [
      P(640, 582, '✗ DESVANECIMIENTO DEL GRADIENTE · AL LLEGAR A «comer» OLVIDÓ EL INICIO', 'RL', 'BR', 'RL', 12.5),
    ]),
  ],

  // ── c14 [217.98–235.11s] · GRU y LSTM: puertas + cinta transportadora Cell State ──
  [
    g(0, 0.08, [H('GRU y LSTM:', 'puertas y cinta transportadora.')]),

    g(0.08, 0.20, [
      R(72, 322, 344, 116, 16, 'BS', 'S', 1.8),
      T('1 · PUERTA DE OLVIDO', 244, 362, 'SL', 13, 1, 700, 'c'),
      T('Borra el relleno viejo', 244, 406, 'W', 22, 0, 400, 'c'),
    ]),
    g(0.18, 0.30, [
      R(468, 322, 344, 116, 16, 'BG', 'GL', 2.2),
      T('2 · PUERTA DE ENTRADA', 640, 362, 'GL', 13, 1, 700, 'c'),
      T('Sube «no» a la cinta ↑', 640, 406, 'W', 22, 0, 500, 'c'),
    ]),
    g(0.28, 0.40, [
      R(864, 322, 344, 116, 16, 'BB', 'BL', 2),
      T('3 · PUERTA DE SALIDA', 1036, 362, 'BL', 13, 1, 700, 'c'),
      T('Entrega «no» a «comer» ↓', 1036, 406, 'W', 22, 0, 400, 'c'),
    ]),

    // Elevated LSTM Cell State conveyor belt (enters at 0.48 right when Ricky says "Además, LSTM incorpora...")
    g(0.48, 0.60, [
      R(72, 158, 1136, 126, 18, 'BG', 'GL', 2.4),
      T('CELL STATE · CINTA TRANSPORTADORA SUPERIOR (LSTM)', 104, 192, 'GL', 12.5),
      L(112, 238, 1164, 238, 'GL', 4.5),
      A(640, 320, 640, 266, 'GL', 3, 0, 0.54, 0.64),
      A(1036, 266, 1036, 320, 'BL', 3, 0, 0.80, 0.90),
      M(0, 0, 396, 0, 0.60, 0.86, [
        R(570, 212, 140, 50, 25, 'G', 'W', 2.2),
        T('«no» 100%', 640, 243, 'DK', 15, 1, 700, 'c'),
      ]),
    ]),

    g(0.50, 0.62, [
      R(72, 478, 1136, 102, 16, 'C', 'BD', 1.4),
      T('HIDDEN STATE (CORTO PLAZO)', 100, 510, 'D', 11.5),
      R(100, 524, 192, 40, 10, 'DK', 'BD', 1), T('El gato … Valencia', 196, 550, 'D', 16, 0, 400, 'c'),
      R(580, 524, 120, 40, 10, 'BG', 'GL', 2), T('«no»', 640, 550, 'GL', 20, 0, 500, 'c'),
      A(640, 520, 640, 444, 'GL', 2.6, 0, 0.52, 0.62),
      T('· · ·   palabras en medio   · · ·', 832, 550, 'F', 15, 0, 300, 'c'),
      R(964, 524, 144, 40, 10, 'BB', 'BL', 2), T('«comer»', 1036, 550, 'W', 20, 0, 500, 'c'),
      A(1036, 444, 1036, 520, 'BL', 2.6, 0, 0.82, 0.92),
      P(344, 610, 'GRU: PUERTAS EN 1 SOLO ESTADO (MÁS LIGERA)', 'BL', 'BB', 'BL', 11.5),
    ]),
    g(0.80, 0.90, [
      P(918, 610, '✓ LLEVA «no» INTACTO HASTA «comer»', 'GL', 'BG', 'GL', 12),
    ]),
  ],

  // ── c15 [235.89–258.61s] · Phase A: Seq2Seq (Encoder -> Decoder) → Phase B: Teacher Forcing («perro» → «gato») ──
  [
    // Phase A (0..0.46, ~10.5s): Full-screen Seq2Seq translator
    g(0, 0.08, [
      H('Traducir (Seq2Seq):', 'uno lee y otro escribe.'),

      R(72, 240, 324, 240, 20, 'BB', 'BL', 2.2),
      T('01 · ENCODER', 234, 282, 'BL', 13, 1, 700, 'c'),
      T('Lee toda la frase', 234, 322, 'W', 22, 0, 500, 'c'),
      R(100, 354, 78, 52, 10, 'DK', 'BL', 1.4), T('The', 139, 388, 'W', 19, 0, 500, 'c'),
      R(192, 354, 80, 52, 10, 'DK', 'BL', 1.4), T('cat', 232, 388, 'W', 19, 0, 500, 'c'),
      R(286, 354, 84, 52, 10, 'DK', 'BL', 1.4), T('sleeps', 328, 388, 'W', 18, 0, 500, 'c'),
      T('Multi30K · Inglés', 234, 448, 'D', 12, 1, 700, 'c'),

      A(404, 360, 456, 360, 'S', 3.2, 0, 0.14, 0.24),
      R(464, 286, 178, 148, 18, 'BS', 'S', 2.4),
      T('RESUMEN', 553, 336, 'SL', 12.5, 1, 700, 'c'),
      T('Contexto', 553, 378, 'W', 24, 0, 500, 'c'),
      T('1 vector', 553, 408, 'P', 14, 1, 700, 'c'),
      A(650, 360, 702, 360, 'S', 3.2, 0, 0.24, 0.34),

      R(710, 240, 498, 240, 20, 'BG', 'GL', 2.2),
      T('02 · DECODER · ESCRIBE PALABRA A PALABRA', 959, 282, 'GL', 12.5, 1, 700, 'c'),
      R(738, 354, 92, 52, 10, 'DK', 'BD', 1.4), T('<bos>', 784, 388, 'D', 14, 1, 700, 'c'),
      A(834, 380, 858, 380, 'GL', 2.2, 0, 0.28, 0.34),
      R(862, 354, 92, 52, 10, 'DK', 'GL', 1.6), T('Die', 908, 388, 'W', 20, 0, 500, 'c'),
      A(958, 380, 982, 380, 'GL', 2.2, 0, 0.32, 0.38),
      R(986, 354, 102, 52, 10, 'DK', 'GL', 1.6), T('Katze', 1037, 388, 'W', 20, 0, 500, 'c'),
      A(1092, 380, 1114, 380, 'GL', 2.2, 0, 0.36, 0.42),
      R(1118, 354, 70, 52, 10, 'DK', 'GL', 1.6), T('…', 1153, 388, 'GL', 22, 0, 500, 'c'),
      T('Alemán · hasta <eos>', 959, 448, 'D', 12, 1, 700, 'c'),
    ], 0.45, 0.49, 0),

    // Phase B (0.47..1.00, ~12s): Crystal-clear Teacher Forcing («perro ✗» -> «gato ✓» -> «duerme ✓»)
    g(0.47, 0.54, [
      H('Teacher Forcing:', 'no arrastrar errores al entrenar.'),

      // Top emerald reference strip
      R(196, 166, 888, 104, 18, 'BG', 'GL', 2.2),
      T('REFERENCIA REAL (SOLO EN ENTRENAMIENTO)', 640, 198, 'GL', 12, 1, 700, 'c'),
      R(288, 214, 184, 42, 10, 'DK', 'GL', 1.4), T('el', 380, 241, 'W', 20, 0, 500, 'c'),
      R(548, 214, 184, 42, 10, 'G', 'W', 2), T('gato ✓', 640, 241, 'DK', 20, 1, 700, 'c'),
      R(808, 214, 184, 42, 10, 'DK', 'GL', 1.4), T('duerme', 900, 241, 'W', 20, 0, 500, 'c'),

      // Model prediction strip below
      R(196, 366, 888, 128, 18, 'C', 'BD', 1.8),
      T('LO QUE VA ESCRIBIENDO EL DECODER', 640, 398, 'D', 12, 1, 700, 'c'),
      R(288, 418, 184, 54, 12, 'BG', 'GL', 1.6), T('el ✓', 380, 452, 'W', 22, 0, 500, 'c'),
      A(478, 445, 538, 445, 'RL', 2.6, 0, 0.54, 0.62),
      R(548, 418, 184, 54, 12, 'BR', 'R', 2.4), T('perro ✗', 640, 452, 'RL', 22, 0, 500, 'c'),
    ]),

    // Teacher Forcing intervention arrow overriding "perro" with "gato" -> "duerme ✓" (0.64..0.82)
    g(0.64, 0.74, [
      A(640, 276, 824, 412, 'GL', 3.4, 0, 0.64, 0.76),
      P(926, 304, 'TEACHER FORCING → LE DA «gato»', 'GL', 'DK', 'GL', 11.5),
      R(808, 418, 184, 54, 12, 'BG', 'GL', 2.2), T('duerme ✓', 900, 452, 'W', 22, 0, 500, 'c'),
    ]),

    // Bottom Train vs Production contrast (0.84..1.00)
    g(0.82, 0.90, [
      P(372, 560, 'TRAIN: RECIBE LA PALABRA REAL PREVIA', 'GL', 'BG', 'GL', 12),
      P(908, 560, 'PRODUCCIÓN: ESCRIBE SOLO SOBRE SUS SALIDAS', 'SL', 'BS', 'S', 12),
    ]),
  ],

  // ── c16 [259.19–275.84s] · El cuello de botella: 40 palabras en 1 pósit → Atención (Curso 03) ──
  [
    g(0, 0.08, [H('El cuello de botella:', '40 palabras en un solo pósit.')]),

    g(0.06, 0.18, [
      R(72, 174, 1136, 404, 22, 'C', 'S', 2),
      T('COMPRIMIR TODA UNA FRASE EN UN VECTOR DE TAMAÑO FIJO', 640, 214, 'SL', 13, 1, 700, 'c'),

      R(108, 256, 316, 252, 18, 'BB', 'BL', 2),
      T('40 PALABRAS', 266, 308, 'BL', 14, 1, 700, 'c'),
      T('Frase larga entera', 266, 358, 'W', 26, 0, 500, 'c'),
      T('Matices, sujeto, negación…', 266, 400, 'P', 17, 0, 300, 'c'),
      D(156, 456, 5.5, 'BL'), D(192, 456, 5.5, 'BL'), D(228, 456, 5.5, 'BL'),
      D(264, 456, 5.5, 'BL'), D(300, 456, 5.5, 'BL'), D(336, 456, 5.5, 'BL'), D(372, 456, 5.5, 'BL'),

      L(432, 272, 536, 352, 'S', 3),
      L(432, 382, 536, 382, 'S', 3),
      L(432, 492, 536, 412, 'S', 3),

      R(542, 316, 214, 132, 18, 'BS', 'S', 3),
      T('1 VECTOR FIJO', 649, 374, 'W', 22, 1, 700, 'c'),
      T('Un solo pósit', 649, 412, 'SL', 18, 0, 400, 'c'),
      P(649, 476, 'SE PIERDEN DETALLES', 'RL', 'BR', 'RL', 11.5),
    ]),

    g(0.64, 0.78, [
      A(768, 382, 856, 382, 'GL', 3.6, 0, 0.64, 0.76),
      R(868, 256, 308, 252, 20, 'BG', 'GL', 2.6),
      P(1022, 282, 'EL SIGUIENTE SALTO', 'GL', 'DK', 'GL', 11),
      T('ATENCIÓN', 1022, 366, 'W', 38, 0, 500, 'c'),
      T('Mira cada palabra', 1022, 416, 'P', 19, 0, 300, 'c'),
      T('al traducir', 1022, 444, 'P', 19, 0, 300, 'c'),
      P(640, 610, '→ SOLUCIÓN EN CURSO 03 · TRANSFORMERS Y ATENCIÓN', 'GL', 'BG', 'GL', 12.5),
    ]),
  ],

  // ── c17 [276.33–295.37s] · Phase A: 2 respuestas válidas → Phase B: 4 métricas automáticas ──
  [
    // Phase A (0..0.41): «El coche es rápido» = «El automóvil es veloz» in 4 exact aligned columns
    g(0, 0.08, [
      H('Evaluar texto libre:', 'varias respuestas dicen lo mismo.'),

      R(180, 184, 920, 118, 18, 'C', 'GL', 1.8),
      T('REFERENCIA', 212, 214, 'GL', 11.5),
      R(212, 232, 130, 52, 10, 'DK', 'BD', 1.2), T('El', 277, 266, 'P', 24, 0, 400, 'c'),
      R(366, 232, 250, 52, 10, 'BG', 'GL', 2), T('coche', 491, 266, 'W', 26, 0, 500, 'c'),
      R(640, 232, 130, 52, 10, 'DK', 'BD', 1.2), T('es', 705, 266, 'P', 24, 0, 400, 'c'),
      R(794, 232, 250, 52, 10, 'BG', 'GL', 2), T('rápido', 919, 266, 'W', 26, 0, 500, 'c'),

      R(180, 398, 920, 118, 18, 'C', 'GL', 1.8),
      T('MODELO', 212, 428, 'GL', 11.5),
      R(212, 446, 130, 52, 10, 'DK', 'BD', 1.2), T('El', 277, 480, 'P', 24, 0, 400, 'c'),
      R(366, 446, 250, 52, 10, 'BG', 'GL', 2), T('automóvil', 491, 480, 'W', 26, 0, 500, 'c'),
      R(640, 446, 130, 52, 10, 'DK', 'BD', 1.2), T('es', 705, 480, 'P', 24, 0, 400, 'c'),
      R(794, 446, 250, 52, 10, 'BG', 'GL', 2), T('veloz', 919, 480, 'W', 26, 0, 500, 'c'),

      // Pixel-perfect vertical synonym links centered directly on columns 2 (491) and 4 (919)
      L(491, 306, 491, 394, 'GL', 2.4, 1),
      L(919, 306, 919, 394, 'GL', 2.4, 1),
      P(491, 336, 'SINÓNIMO ✓', 'GL', 'DK', 'GL', 11),
      P(919, 336, 'SINÓNIMO ✓', 'GL', 'DK', 'GL', 11),
      P(640, 562, 'PALABRAS DISTINTAS · MISMO SIGNIFICADO · ¿CÓMO PONERLES NOTA?', 'SL', 'BS', 'S', 12.5),
    ], 0.40, 0.44, 0),

    // Phase B (0.42..1.00): 4 Braun instrument dials lighting up strictly 1 -> 2 -> 3 -> 4!
    g(0.42, 0.48, [H('Cuatro brújulas automáticas:', 'cada una mira un ángulo.')]),

    g(0.42, 0.48, [R(72, 174, 260, 396, 18, 'C', 'BD', 1.2)], 0.48, 0.52, 0),
    g(0.42, 0.48, [R(364, 174, 260, 396, 18, 'C', 'BD', 1.2)], 0.64, 0.68, 0),
    g(0.42, 0.48, [R(656, 174, 260, 396, 18, 'C', 'BD', 1.2)], 0.75, 0.79, 0),
    g(0.42, 0.48, [R(948, 174, 260, 396, 18, 'C', 'BD', 1.2)], 0.84, 0.88, 0),

    g(0.48, 0.56, [
      R(72, 174, 260, 396, 18, 'BB', 'BL', 2.2),
      T('01 · SORPRESA', 202, 212, 'BL', 12, 1, 700, 'c'),
      G(202, 318, 64, 0.72, 'BL', 0.49, 0.62),
      T('e^loss', 202, 316, 'W', 19, 1, 700, 'c'),
      T('Perplejidad', 202, 392, 'W', 30, 0, 500, 'c'),
      T('¿Cuánto sorprende', 202, 434, 'P', 18, 0, 300, 'c'),
      T('el texto al modelo?', 202, 458, 'P', 18, 0, 300, 'c'),
      P(202, 508, 'MENOR = MEJOR', 'BL', 'DK', 'BL', 11.5),
    ], 0.65, 0.70, 0.70),

    g(0.64, 0.72, [
      R(364, 174, 260, 396, 18, 'BS', 'S', 2.2),
      T('02 · TRADUCCIÓN', 494, 212, 'SL', 12, 1, 700, 'c'),
      G(494, 318, 64, 0.84, 'S', 0.65, 0.76),
      T('N-GRAM', 494, 316, 'W', 16, 1, 700, 'c'),
      T('BLEU', 494, 392, 'W', 30, 0, 500, 'c'),
      T('Mide precisión en', 494, 434, 'P', 18, 0, 300, 'c'),
      T('traducción automática', 494, 458, 'P', 18, 0, 300, 'c'),
      P(494, 508, 'PRECISIÓN', 'SL', 'DK', 'S', 11.5),
    ], 0.76, 0.81, 0.70),

    g(0.75, 0.82, [
      R(656, 174, 260, 396, 18, 'BG', 'GL', 2.2),
      T('03 · RESÚMENES', 786, 212, 'GL', 12, 1, 700, 'c'),
      G(786, 318, 64, 0.80, 'GL', 0.76, 0.86),
      T('1 / 2 / L', 786, 316, 'W', 16, 1, 700, 'c'),
      T('ROUGE', 786, 392, 'W', 30, 0, 500, 'c'),
      T('Mide cobertura de', 786, 434, 'P', 18, 0, 300, 'c'),
      T('ideas en resúmenes', 786, 458, 'P', 18, 0, 300, 'c'),
      P(786, 508, 'COBERTURA', 'GL', 'DK', 'GL', 11.5),
    ], 0.85, 0.90, 0.70),

    g(0.84, 0.91, [
      R(948, 174, 260, 396, 18, 'C', 'W', 2.2),
      T('04 · SINÓNIMOS', 1078, 212, 'W', 12, 1, 700, 'c'),
      G(1078, 318, 64, 0.78, 'W', 0.85, 0.96),
      T('RAÍCES', 1078, 316, 'W', 16, 1, 700, 'c'),
      T('METEOR', 1078, 392, 'W', 30, 0, 500, 'c'),
      T('Alinea sinónimos,', 1078, 434, 'P', 18, 0, 300, 'c'),
      T('raíces y orden', 1078, 458, 'P', 18, 0, 300, 'c'),
      P(1078, 508, 'ALINEACIÓN', 'W', 'DK', 'W', 11.5),
    ]),
  ],

  // ── c18 [295.68–314.03s] · Phase A: Negación («tiene fiebre» vs «NO tiene fiebre») → Phase B: Lee salidas reales ──
  [
    g(0, 0.10, [
      H('La trampa de la negación:', 'dos letras invierten la verdad.'),

      R(72, 204, 434, 266, 20, 'BG', 'GL', 2.2),
      T('REFERENCIA', 289, 246, 'GL', 12.5, 1, 700, 'c'),
      T('«El paciente tiene fiebre»', 289, 318, 'W', 30, 0, 500, 'c'),
      R(96, 366, 72, 46, 10, 'DK', 'GL', 1.4), T('El', 132, 396, 'GL', 16, 0, 500, 'c'),
      R(178, 366, 114, 46, 10, 'DK', 'GL', 1.4), T('paciente', 235, 396, 'GL', 16, 0, 500, 'c'),
      R(302, 366, 86, 46, 10, 'DK', 'GL', 1.4), T('tiene', 345, 396, 'GL', 16, 0, 500, 'c'),
      R(398, 366, 86, 46, 10, 'DK', 'GL', 1.4), T('fiebre', 441, 396, 'GL', 16, 0, 500, 'c'),
    ], 0.66, 0.71, 0),

    // Second phrase enters right when Ricky says "El paciente no tiene fiebre" (0.20)
    g(0.20, 0.30, [
      R(774, 204, 434, 266, 20, 'BR', 'RL', 2.2),
      T('SALIDA DEL MODELO', 991, 246, 'RL', 12.5, 1, 700, 'c'),
      T('«El paciente NO tiene fiebre»', 991, 318, 'W', 28, 0, 500, 'c'),
      R(794, 366, 52, 46, 10, 'DK', 'GL', 1.4), T('El', 820, 396, 'GL', 15, 0, 500, 'c'),
      R(854, 366, 100, 46, 10, 'DK', 'GL', 1.4), T('paciente', 904, 396, 'GL', 15, 0, 500, 'c'),
      R(962, 366, 56, 46, 10, 'R', 'W', 2.2), T('NO', 990, 396, 'W', 17, 1, 700, 'c'),
      R(1026, 366, 74, 46, 10, 'DK', 'GL', 1.4), T('tiene', 1063, 396, 'GL', 15, 0, 500, 'c'),
      R(1108, 366, 80, 46, 10, 'DK', 'GL', 1.4), T('fiebre', 1148, 396, 'GL', 15, 0, 500, 'c'),

      R(528, 218, 224, 238, 20, 'DK', 'S', 2.4),
      T('COINCIDENCIA', 640, 254, 'SL', 12, 1, 700, 'c'),
      G(640, 356, 62, 0.88, 'S', 0.28, 0.44),
      T('ALTA', 640, 352, 'W', 24, 1, 700, 'c'),
      T('4 de 5 palabras', 640, 418, 'SL', 12, 1, 700, 'c'),
    ], 0.66, 0.71, 0),

    g(0.46, 0.56, [
      P(640, 536, '✗ CASI TODAS LAS PALABRAS COINCIDEN  ·  SENTIDO 180° OPUESTO', 'RL', 'BR', 'RL', 13.5),
    ], 0.66, 0.71, 0),

    // Phase B (0.68..1.00): Calm closing takeaway
    g(0.68, 0.76, [
      H('Regla de oro:', 'brújula rápida, nunca verdad final.'),

      R(108, 218, 496, 286, 22, 'BB', 'BL', 2),
      T('LAS MÉTRICAS SON UNA BRÚJULA', 356, 266, 'BL', 13, 1, 700, 'c'),
      R(320, 294, 72, 72, 36, 'DK', 'BL', 2),
      L(356, 330, 378, 308, 'S', 3.4),
      L(356, 330, 334, 352, 'BL', 2.4),
      D(356, 330, 4, 'W'),
      T('Comparan experimentos rápido', 356, 418, 'W', 24, 0, 500, 'c'),
      T('Orientan, pero no entienden el sentido', 356, 456, 'D', 17, 0, 300, 'c'),
    ]),

    g(0.80, 0.88, [
      R(676, 218, 496, 286, 22, 'BG', 'GL', 2.6),
      T('INSPECCIÓN HUMANA OBLIGATORIA', 924, 266, 'GL', 13, 1, 700, 'c'),
      R(888, 294, 72, 72, 36, 'DK', 'GL', 2.2),
      T('✓', 924, 342, 'GL', 34, 1, 700, 'c'),
      T('Lee siempre salidas reales', 924, 418, 'W', 26, 0, 500, 'c'),
      T('Nunca las sustituye un número aislado', 924, 456, 'P', 17, 0, 300, 'c'),
      P(640, 574, 'SIGUIENTE PASO  →  CURSO 03 · TRANSFORMERS Y ATENCIÓN', 'GL', 'BG', 'GL', 13),
    ]),
  ],
]

export const genaiCanvasSpecs: Partial<Record<PublishedCourseId, CourseBeatSpec>> = {
  'curso-2': curso2Spec,
}
