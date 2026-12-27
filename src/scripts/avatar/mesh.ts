export type Vector = [number, number, number]
type Surface = (u: number, v: number, amount: number) => Vector
type Paint = (x: number, y: number, z: number, u: number, v: number) => Vector

export const stride = 16
export const enum Part {
  Shirt,
  Neck,
  Skin,
  Hair,
  Beard,
  Brow,
  Eye,
  Lid,
  Lash,
  Lip,
  Mouth,
}

export const mix = (a: Vector, b: Vector, t: number): Vector => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

// Catmull-Rom interpolation through the section and hair guides.
export function section(rows: number[][], t: number) {
  const pos = t * (rows.length - 1)
  const i = Math.min(rows.length - 2, Math.floor(pos))
  const f = pos - i
  const ra = rows[Math.max(0, i - 1)]
  const rb = rows[i]
  const rc = rows[i + 1]
  const rd = rows[Math.min(rows.length - 1, i + 2)]
  const out = new Array<number>(rb.length)
  for (let k = 0; k < rb.length; k++) {
    const a = ra[k],
      b = rb[k],
      c = rc[k],
      d = rd[k]
    out[k] = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
  }
  return out
}

export function mesh() {
  const vertices: number[] = []
  const indices: number[] = []

  // Bake both end poses of blinking patches, including their normals. The
  // renderer blends these on the GPU, keeping a single static indexed mesh.
  function patch(
    cols: number,
    rows: number,
    part: Part,
    surface: Surface,
    paint: Vector | Paint,
    winding = 1,
    blendInto?: (x: number, y: number) => number,
  ) {
    const start = vertices.length / stride
    const width = cols + 1
    const moving = part >= Part.Eye && part < Part.Lip
    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        const u = i / cols,
          v = j / rows
        const p = surface(u, v, 0)
        const color = typeof paint === 'function' ? paint(p[0], p[1], p[2], u, v) : paint
        const q = moving ? surface(u, v, 1) : p
        vertices.push(p[0], p[1], p[2], 0, 0, 0, color[0], color[1], color[2], part, q[0], q[1], q[2], 0, 0, 0)
        const k = start + j * width + i
        if (i && j) {
          const left = k - 1,
            below = k - width
          if (winding > 0) indices.push(below - 1, below, k, below - 1, k, left)
          else indices.push(below - 1, k, below, below - 1, left, k)
        }
      }
    }

    for (let j = 0; j <= rows; j++) {
      for (let i = 0; i <= cols; i++) {
        for (let offset = 0; offset <= (moving ? 10 : 0); offset += 10) {
          const k = (start + j * width + i) * stride + offset
          const a = k + (i < cols ? stride : 0),
            b = k - (i ? stride : 0)
          const c = k + (j < rows ? stride * width : 0),
            d = k - (j ? stride * width : 0)
          const dx = vertices[a] - vertices[b],
            dy = vertices[a + 1] - vertices[b + 1],
            dz = vertices[a + 2] - vertices[b + 2]
          const ex = vertices[c] - vertices[d],
            ey = vertices[c + 1] - vertices[d + 1],
            ez = vertices[c + 2] - vertices[d + 2]
          const x = dy * ez - dz * ey,
            y = dz * ex - dx * ez,
            z = dx * ey - dy * ex
          const length = Math.hypot(x, y, z) * winding || 1
          vertices[k + 3] = x / length
          vertices[k + 4] = y / length
          vertices[k + 5] = z / length
          // Feather the outside of the eyelid into the cheek and brow.
          if (blendInto && j > rows * 0.29) {
            const px = vertices[k],
              py = vertices[k + 1]
            const nx = blendInto(px - 0.002, py) - blendInto(px + 0.002, py)
            const ny = blendInto(px, py - 0.002) - blendInto(px, py + 0.002)
            const len = Math.hypot(nx, ny, 0.004)
            const t = Math.min(1, (j / rows - 0.29) * 1.86)
            vertices[k + 3] += (nx / len - vertices[k + 3]) * t
            vertices[k + 4] += (ny / len - vertices[k + 4]) * t
            vertices[k + 5] += (0.004 / len - vertices[k + 5]) * t
          }
          // The hair uses the spare vector for the direction of the lock.
          if (part === Part.Hair) {
            const len = Math.hypot(ex, ey, ez) || 1
            vertices[k + 13] = ex / len
            vertices[k + 14] = ey / len
            vertices[k + 15] = ez / len
          }
        }
      }
    }
  }

  return {
    patch,
    buffers: () => ({
      vertices: new Float32Array(vertices),
      indices: new Uint16Array(indices),
    }),
  }
}
