import { mesh, mix, Part, section, type Vector } from './mesh'

const { sin, cos, PI, exp, abs, sqrt, max, min, atan2 } = Math
const turn = 2 * PI
const bell = (x: number) => exp(-x * x)
const bell2 = (x: number, y: number) => exp(-(x * x + y * y))
const clamp = (x: number) => max(0, min(1, x))
function smooth(x: number) {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}
const skin: Vector = [244, 191, 157]
const shade: Vector = [149, 76, 57]
const hair: Vector = [60, 40, 33]
const shirt: Vector = [207, 227, 246]
const seam: Vector = [99, 125, 157]

// Elliptical sections contract faster below the cheeks. Move the centre
// towards the chin as the jaw narrows so it stays round even in profile.
const chin = -1.05,
  crown = 1.37
function skull(y: number) {
  const h = (y - 0.16) / 1.21
  const r = sqrt(max(0, 1 - h * h))
  const w = 0.846 * r * (1 + 0.061 * h + 0.085 * bell((y + 0.77) / 0.32))
  const center = -0.07 + 0.425 * bell((y - chin) / 0.39)
  const front = 0.958 * r * (1 - 0.16 * h + 0.063 * bell((y + 0.67) / 0.32))
  return { w, center, front, rear: 0.992 * r }
}

function relief(x: number, y: number) {
  const eye = (x - 0.354) / 0.222
  const eye2 = eye * eye
  return (
    0.053 * exp(-(eye2 + ((y - 0.297) / 0.123) ** 2)) -
    0.098 * exp(-(eye2 + ((y - 0.034) / 0.158) ** 2)) +
    0.038 * bell2((x - 0.408) / 0.138, (y - 0.026) / 0.148) +
    0.07 * bell2((x - 0.466) / 0.225, (y + 0.203) / 0.215) +
    0.073 * bell2(x / 0.115, (y + 0.031) / 0.285) +
    0.166 * bell2(x / 0.133, (y + 0.243) / 0.115) +
    0.076 * bell2((x - 0.124) / 0.052, (y + 0.268) / 0.073) +
    0.044 * bell2(x / 0.375, (y + 0.518) / 0.173) -
    0.023 * bell2(x / 0.198, (y + 0.674) / 0.06) +
    0.019 * bell2(x / 0.25, (y + 0.852) / 0.121)
  )
}

function faceDepth(x: number, y: number, { w, center, front } = skull(y)) {
  const radius = max(0, 1 - (x / w) ** 2)
  return center + front * radius ** 0.565 + relief(abs(x), y) * smooth(radius * 4)
}

function around(t: number, y: number): Vector {
  const s = skull(y),
    x = sin(t) * s.w
  return [x, y, cos(t) > 0 ? faceDepth(x, y, s) : s.center + cos(t) * s.rear]
}

function hairline(angle: number) {
  return (
    0.838 +
    0.033 * sin(angle * 2.8) -
    0.39 * smooth((abs(angle) - 0.74) / 0.69) -
    0.75 * smooth((abs(angle) - 1.38) / 1.6)
  )
}

function complexion(x: number, y: number, z: number): Vector {
  const a = abs(x)
  const angle = atan2(x, z + 0.07)
  const edge = hairline(angle) - y
  const warmth = bell2((a - 0.49) / 0.28, (y + 0.23) / 0.26) + 0.6 * bell2(a / 0.19, (y + 0.26) / 0.13)
  const socket = bell2((a - 0.37) / 0.25, (y - 0.155) / 0.152)
  const nose = bell2(a / 0.17, (y + 0.325) / 0.056)
  const lip = bell2(a / 0.237, (y + 0.655) / 0.065)
  const ambient = 0.254 * socket + 0.27 * nose + 0.23 * lip + 0.18 * bell(edge / 0.071)
  const color = mix(mix(skin, [247, 148, 120], 0.27 * warmth), shade, ambient)
  const fade = smooth(1 - edge / (0.05 + 0.548 * smooth((abs(angle) - 0.64) / 0.76)))
  return mix(color, hair, 0.97 * fade)
}

// The eye is a spherical segment. Its edge and both lid margins share
// coordinates so there is no exposed white at the ends of a blink.
export const eyeCenter: Vector = [0.176, 0.026, 0.463]
export const eyeRadius = 0.4
function sphere(x: number, y: number) {
  return eyeCenter[2] + sqrt(max(0, eyeRadius ** 2 - (x - eyeCenter[0]) ** 2 - (y - eyeCenter[1]) ** 2))
}

function margin(t: number, upper: number, blink: number) {
  const arc = sqrt(max(0, 1 - t * t))
  const height = upper > 0 ? 0.127 : -0.087
  return 0.013 + 0.019 * t + arc * ((1 - blink) * height + blink * 0.023)
}

export function sculpt() {
  const { patch, buffers } = mesh()
  let headV = -1,
    headY = 0,
    headSkull = skull(0)
  patch(
    96,
    80,
    Part.Skin,
    (u, v) => {
      if (v !== headV) {
        headV = v
        headY = 0.16 + 1.20999 * sin((v - 0.5) * PI)
        headSkull = skull(headY)
      }
      const arc = (u - 0.5) * turn
      const t = arc - 0.64 * sin(arc)
      const x = sin(t) * headSkull.w
      return [
        x,
        headY,
        cos(t) > 0 ? faceDepth(x, headY, headSkull) : headSkull.center + cos(t) * headSkull.rear,
      ]
    },
    complexion,
  )

  for (const side of [-1, 1]) {
    // Smooth helix with a warm, shallow concha and a rounded lobe.
    patch(
      28,
      12,
      Part.Skin,
      (u, v) => {
        const t = turn * u,
          r = sin(1.95 * v + 0.002)
        return [
          side * (0.866 + (0.151 + 0.017 * sin(t)) * r * cos(t) + 0.05 * r * sin(t)),
          -0.116 + 0.277 * r * sin(t),
          0.012 +
            0.057 * bell((v - 0.58) / 0.25) +
            0.039 * bell((v - 0.19) / 0.153) -
            0.158 * v ** 5 -
            0.053 * r * cos(t),
        ]
      },
      (_x, _y, _z, u, v) =>
        mix([178, 93, 73], [249, 179, 145], 0.93 * bell((v - 0.611) / 0.225) + 0.34 * (1 - sin(turn * u))),
      -side,
    )

    patch(
      16,
      5,
      Part.Skin,
      (u, v) => {
        const x = side * (0.097 + 0.037 * v * cos(turn * u))
        const y = -0.298 + 0.014 * v * sin(turn * u) + 0.225 * (abs(x) - 0.097)
        return [x, y, faceDepth(x, y) + 0.003]
      },
      (_x, _y, _z, _u, v) => mix([103, 45, 37], [207, 129, 99], v ** 1.7),
      -side,
    )

    patch(
      34,
      12,
      Part.Eye,
      (u, v, blink) => {
        const t = -cos(PI * u),
          x = 0.341 + 0.184 * t
        const y = (1 - v) * margin(t, -1, blink) + v * margin(t, 1, blink)
        return [side * x, y, sphere(x, y)]
      },
      (_x, _y, _z, u, v) => [u * 255, v * 255, 0],
      side,
    )

    for (const upper of [1, -1]) {
      const lidCols = 34
      const lidCache = Array.from({ length: lidCols + 1 }, (_, i) => {
        const u = i / lidCols
        const t = -cos(PI * u),
          arch = sin(PI * u),
          ex = 0.341 + 0.184 * t
        const outer = 0.013 + 0.019 * t + upper * arch * (upper > 0 ? 0.224 : 0.173)
        const inner0 = margin(t, upper, 0)
        const inner1 = margin(t, upper, 1)
        return {
          t,
          arch,
          outer,
          inner0,
          inner1,
          inset0: sphere(ex, inner0) - faceDepth(ex, inner0),
          inset1: sphere(ex, inner1) - faceDepth(ex, inner1),
        }
      })
      patch(
        lidCols,
        12,
        Part.Lid,
        (u, v, blink) => {
          const c = lidCache[Math.round(u * lidCols)]
          const x = 0.341 + (0.184 + v * 0.092) * c.t
          const inner = blink ? c.inner1 : c.inner0
          const inset = blink ? c.inset1 : c.inset0
          const y = inner + (c.outer - inner) * v
          const round = (upper > 0 ? 0.013 : 0.007) * sin(PI * v * 2) * (1 - v) ** 2 * c.arch
          const z = faceDepth(x, y) + inset * (1 - smooth(v)) + round
          return [side * x, y, z - 0.0015 * v ** 4]
        },
        (x, y, z, u, v) => {
          const crease = upper > 0 ? 0.47 * bell((v - 0.504) / 0.107) : 0.083 * bell((v - 0.61) / 0.2)
          return mix(complexion(x, y, z), shade, sin(PI * u) * (crease + 0.24 * bell(v / 0.19)))
        },
        side * upper,
        faceDepth,
      )
    }
    patch(
      34,
      6,
      Part.Lash,
      (u, v, blink) => {
        const t = -cos(PI * u),
          x = 0.341 + 0.184 * t
        const y = margin(t, 1, blink)
        const width = (0.005 + 0.009 * sin(PI * u) ** 0.42) * (1 + 0.2 * t)
        return [side * x, y + width * (2 * v - 0.58), sphere(x, y) + width * (0.55 + 0.78 * sin(v * PI))]
      },
      [61, 34, 26],
      side,
    )

    patch(
      30,
      8,
      Part.Brow,
      (u, v) => {
        const t = (1 - cos(u * PI)) / 2
        const x = side * (0.132 + 0.46 * t)
        const arch = 0.272 + 0.059 * sin(t * PI * 0.87) - 0.097 * t ** 4
        const radius = 0.052 * (1 - 0.84 * t ** 4) * sqrt(1 - (2 * t - 1) ** 20)
        const y = arch - radius * cos(v * PI)
        return [x, y, faceDepth(x, y) - 0.003 + (0.012 + 0.66 * radius) * sin(v * PI) ** 0.68]
      },
      (_x, _y, _z, _u, v) => mix([42, 27, 24], [72, 49, 39], 0.72 * sin(v * PI)),
      side,
    )
  }

  // The cavity and lips share the same two curves at all jaw openings.
  function mouth(u: number, v: number, open: number, lip: number): Vector {
    const t = 2 * u - 1,
      x = 0.302 * t,
      arch = 1 - t * t
    const line = -0.536 + 0.057 * t * t + 0.009 * t
    const top = line + arch * (0.005 + 0.027 * open)
    const bottom = line - arch * (0.006 + 0.14 * open)
    const h = lip > 0 ? 0.043 + 0.008 * bell((abs(t) - 0.24) / 0.19) : -0.071
    const y = lip ? (lip > 0 ? top : bottom) + h * v * arch : bottom + (top - bottom) * v
    const depth = lip ? 0.023 * (1 - v) + 0.009 * sin(PI * v) : 0.023 - 0.006 * sin(PI * v)
    return [x, y, faceDepth(x, y) + 0.005 + arch * depth]
  }
  patch(
    34,
    10,
    Part.Mouth,
    (u, v, open) => mouth(u, v, open, 0),
    (_x, _y, _z, u, v) => [255 * u, 255 * v, 0],
  )
  for (const lip of [1, -1]) {
    patch(
      34,
      8,
      Part.Lip,
      (u, v, open) => mouth(u, v, open, lip),
      (_x, _y, _z, _u, v) => {
        const color: Vector = lip > 0 ? [210, 121, 97] : [238, 151, 127]
        return mix(mix([125, 53, 46], color, smooth(v * 1.8 + 0.25)), skin, 0.69 * v ** 3)
      },
      lip,
    )
  }

  // A continuous velvet shell curves under the chin and up to the temples.
  const beardLine = [
    [0, -0.753],
    [0.18, -0.803],
    [0.396, -0.811],
    [0.572, -0.751],
    [0.662, -0.631],
    [0.89, -0.526],
    [1.124, -0.385],
    [1.302, -0.233],
    [1.439, 0.109],
    [1.568, 0.121],
    [1.78, -0.286],
    [2.01, -0.535],
    [2.41, -0.732],
    [PI, -0.74],
  ]
  const beardCols = 48
  const beardTop = Array.from({ length: beardCols + 1 }, (_, i) => section(beardLine, i / beardCols))
  for (const side of [-1, 1]) {
    patch(
      beardCols,
      22,
      Part.Beard,
      (u, v) => {
        const [a, top] = beardTop[Math.round(u * beardCols)]
        const y = chin + 0.00001 + (top - chin) * sin(v * PI * 0.5) ** 2
        const [x, , z] = around(a, y)
        const thickness = (0.014 + 0.022 * smooth((-y - 0.104) * 2)) * smooth((1 - v) * 8)
        const radial = thickness * smooth((y - chin) * 9)
        return [side * (x + radial * sin(a)), y - thickness * smooth((-y - 0.71) * 3), z + radial * cos(a)]
      },
      (_x, y, _z, u, v) => mix([49, 33, 29], [81, 57, 47], 0.482 + 0.1 * cos(52 * u) - 0.16 * v ** 6 + 0.05 * y),
      side,
    )

    patch(
      28,
      8,
      Part.Beard,
      (u, v) => {
        const t = (1 - cos(u * PI)) / 2
        const x = side * (0.022 + 0.33 * t)
        const radius = 0.046 * (1 - 0.212 * t) * sqrt(1 - (2 * t - 1) ** 16)
        const y = -0.416 - 0.013 * t - 0.084 * t ** 6 - radius * cos(v * PI)
        return [x, y, faceDepth(x, y) + 0.002 + 0.034 * sin(v * PI) ** 0.7 * sin(u * PI) ** 0.5]
      },
      (_x, _y, _z, u, v) => mix([45, 28, 23], [82, 57, 47], 0.27 + 0.48 * sin(PI * v) + 0.05 * cos(31 * u)),
      side,
    )
  }
  patch(
    16,
    16,
    Part.Beard,
    (u, v) => {
      const t = -cos(PI * u)
      const x = t * (0.061 + 0.054 * (1 - v) ** 3 + 0.044 * v ** 4)
      const y = -0.859 + 0.175 * v - 0.022 * t ** 8 * v
      return [x, y, faceDepth(x, y) + 0.003 + 0.032 * sin(PI * u) * smooth((1 - v) * 6)]
    },
    (_x, _y, _z, u, v) => mix(hair, [88, 63, 53], 0.3 + 0.23 * sin(PI * u) - 0.3 * v ** 7),
  )

  // A fitted cap closes the silhouette behind the swept forelock.
  patch(
    52,
    16,
    Part.Hair,
    (u, v) => {
      const a = (u - 0.5) * turn
      const bottom = hairline(a)
      const y = bottom + (crown - bottom - 0.0001) * sin((v * PI) / 2)
      const [x, , z] = around(a, y)
      const rise = smooth(v * 3) * cos((v * PI) / 2)
      return [x + 0.06 * rise * sin(a), y + v * 0.095, z + 0.069 * rise * cos(a)]
    },
    (_x, _y, _z, _u, v) => mix([48, 31, 26], hair, v),
  )

  // Each guide describes the centre, width and depth of one swept lock.
  // Build its elliptical rings perpendicular to the local path.
  function lock(path: number[][], tone = 0, sweep = true) {
    let lastV = -1
    let bx = 0,
      by = 0,
      bz = 0,
      rx = 0,
      ry = 0,
      fx = 0,
      fy = 0,
      fz = 0
    patch(
      16,
      16,
      Part.Hair,
      (u, v) => {
        if (v !== lastV) {
          lastV = v
          const [x, y, z, width, depth] = section(path, v)
          const a = section(path, max(0, v - 0.008)),
            b = section(path, min(1, v + 0.008))
          const dx = b[0] - a[0],
            dy = b[1] - a[1],
            dz = b[2] - a[2]
          const flat = Math.hypot(dx, dy),
            len = Math.hypot(flat, dz)
          const taper = 1 - 0.236 * smooth((v - 0.54) / 0.46)
          const w = width * taper,
            d = depth * taper
          bx = x + (sweep ? 0.035 * smooth(v) : 0)
          by = y + 0.066 * smooth((v - 0.65) / 0.35) - 0.082 * smooth((y - 0.75) / 0.51)
          bz = z + (sweep ? 0.066 * smooth((v - 0.47) / 0.53) : 0)
          rx = (dy * w) / flat
          ry = (-dx * w) / flat
          fx = (-((dx * dz) / len) * d) / flat
          fy = (-((dy * dz) / len) * d) / flat
          fz = (flat / len) * d
        }
        const c = cos(turn * u),
          s = sin(turn * u)
        return [bx + rx * c + fx * s, by + ry * c + fy * s, bz + fz * s]
      },
      (_x, _y, _z, u, v) =>
        mix(
          [38, 23, 19],
          [92, 63, 49],
          0.233 +
            tone +
            0.18 * sin(turn * u) +
            0.12 * sin(PI * v) -
            0.17 * cos(2 * turn * u) +
            0.038 * cos(5 * turn * u + 2.4 * v),
        ),
      -1,
    )
  }

  lock([
    [-0.51, 0.82, 0.43, 0.025, 0.02],
    [-0.626, 0.89, 0.47, 0.078, 0.079],
    [-0.694, 1.007, 0.388, 0.071, 0.079],
    [-0.721, 1.157, 0.298, 0.005, 0.005],
  ])
  lock(
    [
      [-0.482, 0.787, 0.455, 0.027, 0.03],
      [-0.549, 0.93, 0.569, 0.129, 0.116],
      [-0.561, 1.163, 0.441, 0.114, 0.116],
      [-0.402, 1.382, 0.212, 0.009, 0.01],
    ],
    0.05,
  )
  lock([
    [-0.394, 0.836, 0.514, 0.072, 0.07],
    [-0.392, 0.944, 0.667, 0.148, 0.125],
    [-0.35, 1.225, 0.553, 0.188, 0.172],
    [-0.205, 1.412, 0.325, 0.118, 0.097],
    [0.011, 1.52, 0.127, 0.008, 0.011],
  ])
  lock(
    [
      [-0.23, 0.837, 0.567, 0.077, 0.077],
      [-0.235, 0.961, 0.735, 0.173, 0.136],
      [-0.178, 1.226, 0.627, 0.191, 0.131],
      [0.028, 1.398, 0.422, 0.145, 0.125],
      [0.269, 1.511, 0.171, 0.01, 0.01],
    ],
    0.09,
  )
  lock(
    [
      [-0.078, 0.806, 0.596, 0.065, 0.067],
      [-0.075, 0.939, 0.746, 0.145, 0.139],
      [-0.005, 1.182, 0.695, 0.161, 0.131],
      [0.191, 1.354, 0.519, 0.134, 0.137],
      [0.386, 1.442, 0.298, 0.008, 0.008],
    ],
    0.05,
  )
  lock([
    [0.068, 0.86, 0.608, 0.064, 0.063],
    [0.132, 0.967, 0.701, 0.145, 0.13],
    [0.272, 1.134, 0.629, 0.168, 0.117],
    [0.444, 1.306, 0.421, 0.111, 0.118],
    [0.514, 1.417, 0.25, 0.009, 0.008],
  ])
  lock(
    [
      [0.177, 0.878, 0.497, 0.045, 0.034],
      [0.358, 0.964, 0.582, 0.137, 0.12],
      [0.522, 1.061, 0.508, 0.147, 0.092],
      [0.632, 1.236, 0.307, 0.079, 0.086],
      [0.631, 1.319, 0.192, 0.009, 0.01],
    ],
    -0.034,
    false,
  )
  for (const s of [-1, 1]) {
    lock(
      [
        [s * 0.473, 0.867, 0.372, 0.035, 0.069],
        [s * 0.623, 0.87, 0.392, 0.11, 0.118],
        [s * 0.756, 0.769, 0.303, 0.101, 0.093],
        [s * 0.761, 0.591, 0.219, 0.008, 0.011],
      ],
      -0.1,
      false,
    )
    lock(
      [
        [s * 0.38, 1.032, 0.283, 0.097, 0.106],
        [s * 0.575, 1.052, 0.293, 0.144, 0.146],
        [s * 0.752, 0.939, 0.146, 0.083, 0.103],
        [s * 0.794, 0.789, 0.08, 0.009, 0.008],
      ],
      0,
      false,
    )
    lock(
      [
        [s * 0.323, 1.196, 0.143, 0.104, 0.115],
        [s * 0.528, 1.186, 0.061, 0.127, 0.13],
        [s * 0.703, 1.093, -0.146, 0.067, 0.093],
        [s * 0.704, 0.969, -0.193, 0.009, 0.011],
      ],
      -0.04,
      false,
    )
  }
  // The shirt neckline dips at the centre, with a folded collar over it.
  const neck = [
    [-1.85, 0.63, 0.56, -0.5],
    [-1.39, 0.478, 0.457, -0.5],
    [-1.08, 0.401, 0.412, -0.49],
    [-0.65, 0.394, 0.394, -0.49],
  ]
  const jacket = [
    [-2.49, 1.691, 0.942, -0.862],
    [-2.04, 1.627, 0.858, -0.83],
    [-1.755, 1.545, 0.782, -0.777],
    [-1.55, 1.371, 0.68, -0.71],
    [-1.385, 1.046, 0.569, -0.64],
    [-1.227, 0.654, 0.503, -0.54],
    [-1.052, 0.449, 0.441, -0.479],
  ]
  for (const profile of [neck, jacket]) {
    const fabric = profile === jacket
    let lastV = -1,
      row = profile[0]
    patch(
      52,
      18,
      fabric ? Part.Shirt : Part.Neck,
      (u, v) => {
        if (v !== lastV) {
          lastV = v
          row = section(profile, v)
        }
        const a = (u - 0.5) * turn
        const t = a - 0.51 * sin(a)
        const [y, w, front, back] = row
        const opening = fabric ? (y + 1.566 + 0.924 * (1 - v) ** 3) * max(0, 1 - abs(t) * 0.964) : 0
        return [sin(t) * w, y - opening, cos(t) * (cos(t) > 0 ? front : -back) + opening * 0.514]
      },
      (x, y, z) => {
        if (!fabric) return mix(skin, shade, clamp((y + 1.63) * 1.06))
        const a = abs(x)
        const crease = bell((a - 0.12) / 0.027) * 0.22
        const fold = bell2((a - 0.43) / 0.256, (y + 1.443 + 0.33 * (a - 0.39)) / 0.154)
        return mix(shirt, seam, crease + 0.89 * fold + 0.144 * clamp(z))
      },
    )
  }
  for (const side of [-1, 1]) {
    const edge = [
      [0.002, -1.569, 0.741],
      [0.152, -1.448, 0.677],
      [0.306, -1.344, 0.548],
      [0.396, -1.156, 0.32],
      [0.429, -0.976, 0.056],
      [0.357, -0.906, -0.219],
    ]
    const outer = [
      [0.64, -1.502, 0.646],
      [0.673, -1.387, 0.565],
      [0.695, -1.249, 0.402],
      [0.636, -1.087, 0.175],
      [0.554, -0.996, -0.06],
      [0.437, -0.945, -0.271],
    ]
    let lastV = -1,
      eRow = edge[0] as Vector,
      oRow = outer[0] as Vector
    patch(
      20,
      14,
      Part.Shirt,
      (u, v) => {
        if (v !== lastV) {
          lastV = v
          eRow = section(edge, v) as Vector
          oRow = section(outer, v) as Vector
        }
        const [x, y, z] = mix(eRow, oRow, u)
        const peak = bell((u - 0.558) / 0.256)
        return [side * x, y + 0.211 * peak * (1 - v) ** 3, z + 0.046 * peak + 0.04 * sin(PI * u)]
      },
      (_x, _y, _z, u, v) =>
        mix(
          [227, 240, 251],
          seam,
          0.048 + 0.078 * u + 0.32 * bell((u - 0.207) / 0.146) * (1 - v) + 0.26 * v ** 4 + 0.372 * (1 - v) ** 22,
        ),
      side,
    )
  }
  patch(
    10,
    6,
    Part.Shirt,
    (u, v) => [
      (u - 0.5) * 0.214 + 0.017 * v ** 3,
      -2.275 + 0.776 * v - 0.108 * v * (1 - u),
      0.991 - 0.276 * v + 0.027 * v * (1 - u) + 0.009 * sin(u * PI),
    ],
    (_x, _y, _z, u) => mix(shirt, seam, 0.17 + 0.41 * abs(2 * u - 1) ** 8),
  )
  patch(
    18,
    8,
    Part.Shirt,
    (u, v) => [
      0.048 * v * cos(turn * u),
      -1.751 + 0.048 * v * sin(turn * u),
      0.819 + 0.019 * sqrt(1 - v * v) - 0.014 * v * sin(turn * u),
    ],
    (_x, _y, _z, u, v) =>
      mix(
        [247, 250, 254],
        seam,
        0.3 * bell((v - 0.78) / 0.135) + 0.55 * bell((v - 0.355) / 0.124) * sin(2 * turn * u) ** 6,
      ),
    -1,
  )
  return buffers()
}
