#!/usr/bin/env node
/**
 * Reproducible recorder for Marc's real Blender 5.0.1 + MCP workflow video.
 *
 * Features:
 * - Real Blender 5.0.1 driven via JSON-RPC TCP MCP server (`scripts/blender-mcp/server.py`)
 * - Custom multiplayer AI agent cursor (`chatGPT 6.3 astra`) with click ripples
 *   and live dual X-symmetry Sculpt Brush rings + fading stroke trails
 * - Exact homepage 3D bust geometry & resting pose (`sculpt.ts` + `render.ts` + `motion.ts`)
 * - Progressive brush-driven clay sculpting: cheekbones/jaw, eye sockets/brows,
 *   nose, ears, lips, eyes, swept hair locks, and trimmed beard emerge smoothly
 *   from the clay directly along each curved 3D brush stroke (zero popping!)
 * - 4 chapters over 24.0s (480 frames @ 20 fps), encoded in 2-pass VP9 within G3 5 MiB cap:
 *     0.0s–3.5s   01 · Malla base     (delete Cube -> Wireframe -> Edit Mode -> orbit drag)
 *     3.5s–14.5s  02 · Esculpido      (Clay MatCap close-up -> Sculpt Mode -> 7 curved progressive strokes -> 3/4 orbit)
 *     14.5s–19.5s 03 · Materiales     (Material Preview -> click parts + assign Principled BSDF + Roughness drag -> orbit)
 *     19.5s–24.0s 04 · Luz y salida   (Rendered -> Area Lights -> real Power slider drag 140W->440W -> exact homepage pose)
 */

import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, statSync, writeFileSync, unlinkSync, existsSync } from 'node:fs'
import net from 'node:net'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const ROOT = process.cwd()
const DISPLAY = ':94'
const PORT = 9876
const WIDTH = 1280
const HEIGHT = 720
const FPS = 20
const TOTAL_FRAMES = 560 // 28.0 seconds @ 20 fps (13.5s dedicated hero sculpting!)

const TMP_SCULPT_MJS = '/tmp/marc_sculpt_bundle.mjs'
const TMP_PARTS_JSON = '/tmp/marc_bust_parts.json'
const TMP_EYES_RAW = '/tmp/marc_eyes_rgba.bin'
const TMP_EYES_PNG = '/tmp/marc_eyes.png'
const TMP_RAW_MKV = '/tmp/blender-mcp-raw.mkv'
const TMP_PASSLOG = '/tmp/blender-vp9-pass'
const TMP_POSTER_PNG = '/tmp/blender-mcp-poster.png'

const OUT_DIR = join(ROOT, 'public/media/ia')
const OUT_WEBM = join(OUT_DIR, 'blender-mcp-demo.webm')
const OUT_POSTER = join(OUT_DIR, 'blender-mcp-poster.webp')

const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, x))
const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}
const minJerk = (t) => {
  const u = clamp(t)
  return u * u * u * (10 + u * (-15 + 6 * u))
}
const srgbToLinear = (c) => {
  const v = clamp(c)
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
}
const mix = (a, b, t) => a + (b - a) * t
const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]

function bezier2d(p0, p1, t, arcBend = 16) {
  const u = minJerk(t)
  const dx = p1[0] - p0[0]
  const dy = p1[1] - p0[1]
  const dist = Math.hypot(dx, dy) || 1
  const bend = Math.min(Math.abs(arcBend), dist * 0.14) * Math.sign(arcBend || 1)
  const cx = (p0[0] + p1[0]) * 0.5 - (dy / dist) * bend
  const cy = (p0[1] + p1[1]) * 0.5 + (dx / dist) * bend
  const inv = 1 - u
  return [
    inv * inv * p0[0] + 2 * inv * u * cx + u * u * p1[0],
    inv * inv * p0[1] + 2 * inv * u * cy + u * u * p1[1],
  ]
}

// Smooth Catmull-Rom / quadratic spline evaluation along 3D waypoint curve
function sampleCurve3d(points, t) {
  if (points.length === 1) return points[0]
  const scaled = clamp(t) * (points.length - 1)
  const i = Math.min(points.length - 2, Math.floor(scaled))
  const f = scaled - i
  const p0 = points[Math.max(0, i - 1)]
  const p1 = points[i]
  const p2 = points[i + 1]
  const p3 = points[Math.min(points.length - 1, i + 2)]
  return [0, 1, 2].map((k) => {
    const a = p0[k], b = p1[k], c = p2[k], d = p3[k]
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))
  })
}

const UI = {
  CUBE_CENTER: [510, 388],
  MODE_DROP: [106, 43],
  SHADE_WIRE: [948, 43],
  SHADE_SOLID: [968, 43],
  SHADE_MAT: [990, 43],
  SHADE_REN: [1012, 43],
  TAB_MAT: [1069, 594],
  MAT_SLOT: [1152, 234],
  MAT_ROUGH_HI: [1208, 499],
  MAT_ROUGH_LO: [1178, 499],
  LIGHT_POWER_LO: [1158, 405],
  LIGHT_POWER_HI: [1226, 405],
  REST_SIDE: [835, 575],
}

// ---------------------------------------------------------------------------
// 1. Export Marc's real bust geometry + submerged clay base coords + eye texture
// ---------------------------------------------------------------------------
async function exportBustData() {
  console.log('1/4 Exporting real 3D bust geometry & clay morph targets from sculpt.ts...')
  const bundled = await build({
    entryPoints: [join(ROOT, 'src/scripts/avatar/sculpt.ts')],
    bundle: true,
    format: 'esm',
    write: false,
  })
  writeFileSync(TMP_SCULPT_MJS, bundled.outputFiles[0].text)
  const { sculpt, eyeCenter, eyeRadius } = await import(
    `${pathToFileURL(TMP_SCULPT_MJS).href}?t=${Date.now()}`
  )
  const { vertices, indices } = sculpt()

  const STRIDE = 16
  const quadsByPart = new Map()
  for (let i = 0; i < indices.length; i += 6) {
    const a0 = indices[i], a1 = indices[i + 1], a2 = indices[i + 2]
    const b0 = indices[i + 3], b1 = indices[i + 4], b2 = indices[i + 5]
    const part = Math.round(vertices[a0 * STRIDE + 9])
    let face
    if (a0 === b0 && a2 === b1) face = [a0, a1, a2, b2]
    else if (a0 === b0 && a1 === b2) face = [a0, b1, a1, a2]
    else {
      if (!quadsByPart.has(part)) quadsByPart.set(part, [])
      quadsByPart.get(part).push([a0, a1, a2], [b0, b1, b2])
      continue
    }
    if (!quadsByPart.has(part)) quadsByPart.set(part, [])
    quadsByPart.get(part).push(face)
  }

  function splitComponents(faces) {
    const vToFaces = new Map()
    faces.forEach((f, fi) => {
      for (const v of f) {
        let list = vToFaces.get(v)
        if (!list) { list = []; vToFaces.set(v, list) }
        list.push(fi)
      }
    })
    const seen = new Uint8Array(faces.length)
    const comps = []
    for (let i = 0; i < faces.length; i++) {
      if (seen[i]) continue
      const stack = [i]
      seen[i] = 1
      const compFaces = []
      while (stack.length) {
        const cur = stack.pop()
        compFaces.push(faces[cur])
        for (const v of faces[cur]) {
          for (const nb of vToFaces.get(v)) {
            if (!seen[nb]) { seen[nb] = 1; stack.push(nb) }
          }
        }
      }
      comps.push(compFaces)
    }
    return comps
  }

  function computeVertexLinearRgb(vi, part) {
    const off = vi * STRIDE
    const px = vertices[off], py = vertices[off + 1], pz = vertices[off + 2]
    let r = vertices[off + 6] / 255
    let g = vertices[off + 7] / 255
    let b = vertices[off + 8] / 255

    if (part === 0) {
      const seam = Math.abs(px) - 1.24 - 0.37 * (py + 1.93)
      const fold = Math.exp(-((seam / 0.059) ** 2)) - 0.56 * Math.exp(-(((seam - 0.071) / 0.072) ** 2))
      const factor = clamp(1 - 0.08 * fold, 0.78, 1.08)
      r *= factor; g *= factor; b *= factor
    } else if (part === 1) {
      const shadow = 1 - 0.31 * smoothstep(-1.44, -0.92, py)
      r *= shadow; g *= shadow; b *= shadow
    } else if ((part === 2 || part === 7) && pz > 0.42) {
      const x = Math.abs(px), y = py
      const tip = Math.exp(-((x / 0.087) ** 2) - (((y + 0.22) / 0.072) ** 2))
      const cheek = Math.exp(-(((x - 0.456) / 0.216) ** 2) - (((y + 0.218) / 0.191) ** 2))
      const nose = Math.exp(-(((x - 0.144) / 0.074) ** 2) - (((y + 0.21) / 0.15) ** 2))
      const temple = Math.exp(-(((x - 0.664) / 0.114) ** 2) - (((y - 0.13) / 0.436) ** 2))
      const moustache = Math.exp(-(((x - 0.187) / 0.165) ** 2) - (((y + 0.439) / 0.05) ** 2))
      const brow = Math.exp(-(((x - 0.346) / 0.253) ** 2) - (((y - 0.264) / 0.071) ** 2))
      r += 0.055 * tip + 0.05 * cheek
      g += 0.042 * tip + 0.044 * cheek
      b += 0.036 * tip + 0.038 * cheek
      const occ = 1 - 0.11 * brow - 0.15 * moustache - 0.07 * nose - 0.05 * temple
      r *= occ; g *= occ; b *= occ
    } else if (part === 10) {
      const x = Math.abs(2 * r - 1)
      const f = 1 - 0.45 * x * x * x
      r = 0.255 * f; g = 0.067 * f; b = 0.059 * f
    }

    return [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)]
  }

  // Exact homepage resting pose from render.ts + motion.ts
  const Z_LIFT = 2.49
  const REST_YAW = -0.035
  const REST_PITCH = -0.01
  const REST_ROLL = 0.122
  function applyHomepagePose(gx, gy, gz, part) {
    let x = gx, y = gy, z = gz
    if (part === 5) z += 0.011
    const isHead = part >= 2
    const yaw = isHead ? REST_YAW : 0
    const pitch = isHead ? REST_PITCH : 0
    const roll = isHead ? REST_ROLL : REST_ROLL * 0.16

    y += 0.37
    const cy = Math.cos(yaw), sy = Math.sin(yaw)
    const x1 = x * cy + z * sy
    const z1 = -x * sy + z * cy
    const cp = Math.cos(pitch), sp = Math.sin(pitch)
    const y2 = y * cp + z1 * sp
    const z2 = -y * sp + z1 * cp
    const cr = Math.cos(roll), sr = Math.sin(roll)
    const x3 = cr * x1 - sr * y2
    const y3 = sr * x1 + cr * y2

    return [x3 + (isHead ? 0.052 : 0), y3 - 0.37, z2]
  }

  function toBlenderCoord(gx, gy, gz, part = 2) {
    const [px, py, pz] = applyHomepagePose(gx, gy, gz, part)
    return [px, -pz, py + Z_LIFT]
  }

  // Blocking cranium ellipsoid for Head_Base (slightly tucked Z so sculpted relief builds cleanly outward!)
  function toBlockingHeadCoord(gx, gy, gz) {
    const cx = 0, cy = 0.16, cz = -0.06
    const dx = gx - cx, dy = gy - cy, dz = gz - cz
    const ax = 0.84, ay = 1.19, az = 0.82
    const len = Math.hypot(dx / ax, dy / ay, dz / az) || 1
    return toBlenderCoord(cx + dx / len, cy + dy / len, cz + dz / len, 2)
  }

  // Tucked-inside-skull base coordinate so sculpted features emerge organically under the brush!
  function toSubmergedCoord(gx, gy, gz, part, shrink = 0.72) {
    const cx = 0, cy = 0.14, cz = -0.04
    const sx = cx + (gx - cx) * shrink
    const sy = cy + (gy - cy) * shrink
    const sz = cz + (gz - cz) * shrink
    return toBlenderCoord(sx, sy, sz, part)
  }

  function buildMeshObject(name, faceLists, options = {}) {
    const remap = new Map()
    const coords = []
    const baseCoords = options.morphMode ? [] : null
    const colors = []
    const uvs = options.eyeUvs ? [] : null
    const outFaces = []

    for (const face of faceLists) {
      const mappedFace = []
      for (const vi of face) {
        let localIdx = remap.get(vi)
        if (localIdx === undefined) {
          localIdx = remap.size
          remap.set(vi, localIdx)
          const off = vi * STRIDE
          const gx = vertices[off], gy = vertices[off + 1], gz = vertices[off + 2]
          const part = Math.round(vertices[off + 9])
          coords.push(toBlenderCoord(gx, gy, gz, part))
          if (options.morphMode === 'head') {
            baseCoords.push(toBlockingHeadCoord(gx, gy, gz))
          } else if (options.morphMode === 'submerge') {
            baseCoords.push(toSubmergedCoord(gx, gy, gz, part, options.shrink ?? 0.72))
          }
          colors.push(computeVertexLinearRgb(vi, part))
          if (uvs) {
            const u = vertices[off + 6] / 255
            const v = vertices[off + 7] / 255
            uvs.push([gx < 0 ? u * 0.5 : 0.5 + u * 0.5, v])
          }
        }
        mappedFace.push(localIdx)
      }
      outFaces.push(mappedFace)
    }

    return { name, vertCount: coords.length, faceCount: outFaces.length, coords, baseCoords, colors, uvs, faces: outFaces }
  }

  const hairComps = splitComponents(quadsByPart.get(3) ?? []).sort((a, b) => b.length - a.length)
  const hairCapFaces = hairComps[0] ?? []
  const lockComps = hairComps.slice(1)

  const parts = [
    buildMeshObject('Head_Base', quadsByPart.get(2) ?? [], { morphMode: 'head' }),
    buildMeshObject('Neck_Skin', quadsByPart.get(1) ?? []),
    buildMeshObject('Shirt_Collar', quadsByPart.get(0) ?? []),
    buildMeshObject('Lips_Mouth', [...(quadsByPart.get(9) ?? []), ...(quadsByPart.get(10) ?? [])], { morphMode: 'submerge', shrink: 0.78 }),
    buildMeshObject('Eyes_Brows', [...(quadsByPart.get(5) ?? []), ...(quadsByPart.get(7) ?? []), ...(quadsByPart.get(8) ?? [])], { morphMode: 'submerge', shrink: 0.78 }),
    buildMeshObject('Eyes_Iris', quadsByPart.get(6) ?? [], { eyeUvs: true, morphMode: 'submerge', shrink: 0.78 }),
    buildMeshObject('Hair_Cap', hairCapFaces, { morphMode: 'submerge', shrink: 0.72 }),
    buildMeshObject('Hair_Locks_Front', lockComps.slice(0, 5).flat(), { morphMode: 'submerge', shrink: 0.62 }),
    buildMeshObject('Hair_Locks_Crown', lockComps.slice(5, 10).flat(), { morphMode: 'submerge', shrink: 0.62 }),
    buildMeshObject('Hair_Locks_Sides', lockComps.slice(10).flat(), { morphMode: 'submerge', shrink: 0.64 }),
    buildMeshObject('Beard_Trim', quadsByPart.get(4) ?? [], { morphMode: 'submerge', shrink: 0.76 }),
  ]

  // Curved 3D anatomical stroke curves (in raw head-space converted through toBlenderCoord!)
  const pt = (gx, gy, gz, part = 2) => toBlenderCoord(gx, gy, gz, part)
  const curves = {
    // 1. Jaw & cheekbones (left side -> X-mirrored onto right side!)
    jawCheek: [pt(-0.74, 0.08, 0.45), pt(-0.60, -0.18, 0.78), pt(-0.46, -0.56, 0.76), pt(-0.18, -0.94, 0.68)],
    // 2. Brow arch & eye socket carving (X-mirrored!)
    browSocket: [pt(-0.16, 0.25, 0.92), pt(-0.36, 0.30, 0.88), pt(-0.56, 0.16, 0.76), pt(-0.38, 0.02, 0.86), pt(-0.22, 0.05, 0.90)],
    // 3. Nose bridge down to tip & nostrils (center)
    noseBridge: [pt(0.0, 0.18, 0.98), pt(0.0, -0.06, 1.04), pt(0.0, -0.25, 1.08), pt(-0.11, -0.28, 1.02), pt(0.11, -0.28, 1.02)],
    // 4. Ears (X-mirrored!)
    ears: [pt(-0.88, 0.14, 0.06), pt(-0.96, -0.06, 0.05), pt(-0.90, -0.32, 0.05)],
    // 5. Lips & mouth line (left -> right across smile)
    lips: [pt(-0.29, -0.52, 0.86, 9), pt(-0.10, -0.54, 0.92, 9), pt(0.10, -0.54, 0.92, 9), pt(0.29, -0.52, 0.86, 9)],
    // 6. Eyes & eyebrows emergence (X-mirrored!)
    eyesBrows: [pt(-0.18, 0.28, 0.92, 5), pt(-0.48, 0.24, 0.82, 5), pt(-0.46, 0.02, 0.85, 6), pt(-0.22, 0.03, 0.89, 6)],
    // 7. Swept hair locks (4 real brush sweeps following the lock growth direction!)
    hairFrontLeft: [pt(-0.58, 0.80, 0.48, 3), pt(-0.44, 1.12, 0.60, 3), pt(-0.18, 1.40, 0.36, 3)],
    hairCenterPompadour: [pt(-0.18, 0.82, 0.62, 3), pt(-0.04, 1.18, 0.72, 3), pt(0.24, 1.46, 0.34, 3)],
    hairCrownRight: [pt(0.18, 0.88, 0.60, 3), pt(0.42, 1.18, 0.52, 3), pt(0.58, 1.35, 0.22, 3)],
    hairSides: [pt(-0.70, 0.68, 0.34, 3), pt(-0.76, 0.96, 0.14, 3), pt(-0.68, 1.14, -0.14, 3)],
    // 8. Moustache + Jawline trimmed beard (X-mirrored!)
    beardStroke: [pt(-0.05, -0.42, 0.93, 4), pt(-0.34, -0.46, 0.82, 4), pt(-0.76, -0.22, 0.44, 4), pt(-0.62, -0.62, 0.62, 4), pt(-0.20, -0.94, 0.66, 4)],
    // 9. Quick Smooth polish across cheek/forehead
    smoothPolish: [pt(-0.42, 0.42, 0.82), pt(0.0, 0.46, 0.88), pt(0.42, 0.42, 0.82)],
  }

  const clicks = {
    cheek: pt(-0.38, -0.20, 0.88, 2),
    eye: pt(-0.34, 0.04, 0.86, 6),
    hair: pt(0.0, 1.15, 0.52, 3),
    shirt: pt(0.0, -1.78, 0.80, 0),
  }

  // Exact head symmetry axis in Blender world space (used to project X-mirrored brush ring!)
  writeFileSync(TMP_PARTS_JSON, JSON.stringify({ parts }))
  console.log(
    `   Exported ${parts.length} meshes (${parts.reduce((a, p) => a + p.vertCount, 0)} verts, ${parts.reduce((a, p) => a + p.faceCount, 0)} quads).`,
  )

  // Bake crisp 512x256 eye iris texture from render.ts eyeball() shader
  const W = 512, H = 256
  const rgba = Buffer.alloc(W * H * 4)
  for (let py = 0; py < H; py++) {
    const v = 1 - py / (H - 1)
    for (let px = 0; px < W; px++) {
      const side = px < W / 2 ? -1 : 1
      const u = side < 0 ? (px / (W / 2 - 1)) : ((px - W / 2) / (W / 2 - 1))
      const t = -Math.cos(Math.PI * u)
      const x = 0.341 + 0.184 * t
      const arc = Math.sqrt(Math.max(0, 1 - t * t))
      const yLo = 0.013 + 0.019 * t + arc * -0.087
      const yHi = 0.013 + 0.019 * t + arc * 0.127
      const y = (1 - v) * yLo + v * yHi
      const z = eyeCenter[2] + Math.sqrt(Math.max(0, eyeRadius * eyeRadius - (x - eyeCenter[0]) ** 2 - (y - eyeCenter[1]) ** 2))

      let ax = side * x - side * eyeCenter[0], ay = y - eyeCenter[1], az = z - eyeCenter[2]
      const alen = Math.hypot(ax, ay, az) || 1
      ax /= alen; ay /= alen; az /= alen
      const a1 = -side * 0.399 - 0.009
      const c1 = Math.cos(a1), s1 = Math.sin(a1)
      const ax1 = c1 * ax + s1 * az
      const az1 = -s1 * ax + c1 * az
      const c2 = Math.cos(-0.01), s2 = Math.sin(-0.01)
      const ay2 = c2 * ay + s2 * az1

      const uvx = ax1 * eyeRadius * 0.917
      const uvy = ay2 * eyeRadius
      const r = Math.hypot(uvx, uvy)

      let iris = mix3([0.172, 0.092, 0.063], [0.59, 0.343, 0.215], smoothstep(-0.074, 0.095, -uvy))
      const ring = 0.84 + 0.16 * Math.exp(-(((r - 0.086) / 0.016) ** 2))
      iris = [iris[0] * ring, iris[1] * ring, iris[2] * ring]
      iris = mix3(iris, [0.145, 0.076, 0.059], smoothstep(0.091, 0.109, r))
      iris = mix3([0.059, 0.047, 0.048], iris, smoothstep(0.064, 0.07, r))

      const edge = smoothstep(0, 0.18, Math.min(u, 1 - u))
      const wf = (0.792 + 0.208 * edge) * (0.804 + 0.196 * smoothstep(0, 0.36, v))
      const white = [0.986 * wf, 0.956 * wf, 0.93 * wf]
      let col = mix3(iris, white, smoothstep(0.106, 0.111, r))
      const lidShadow = 1 - 0.423 * Math.pow(v, 3.8)
      col = [col[0] * lidShadow, col[1] * lidShadow, col[2] * lidShadow]
      const sheen = smoothstep(0.63, 0.86, v)
      col = [col[0] + 0.065 * sheen, col[1] + 0.067 * sheen, col[2] + 0.068 * sheen]

      const sh1 = 1 - smoothstep(0.023, 0.031, Math.hypot(uvx + 0.037, uvy - 0.04))
      const sh2 = 0.78 * (1 - smoothstep(0.007, 0.012, Math.hypot(uvx - 0.039, uvy + 0.029)))
      col = mix3(col, [1, 1, 1], clamp(sh1 + sh2))

      const idx = (py * W + px) * 4
      rgba[idx] = Math.round(clamp(col[0]) * 255)
      rgba[idx + 1] = Math.round(clamp(col[1]) * 255)
      rgba[idx + 2] = Math.round(clamp(col[2]) * 255)
      rgba[idx + 3] = 255
    }
  }
  writeFileSync(TMP_EYES_RAW, rgba)
  execFileSync('ffmpeg', [
    '-nostdin', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba',
    '-s', `${W}x${H}`, '-i', TMP_EYES_RAW, TMP_EYES_PNG,
  ], { stdio: 'ignore' })

  // Helper to mirror a tilted head point across Marc's tilted symmetry plane for exact dual brush rings!
  function mirrorHeadPoint(bpt) {
    // Inverse roll (+0.122) around head pivot (0.052, 0, 2.12), flip X, re-apply roll
    const cx = 0.052, cz = 2.12
    const dx = bpt[0] - cx, dz = bpt[2] - cz
    const c = Math.cos(-REST_ROLL), s = Math.sin(-REST_ROLL)
    const lx = c * dx - s * dz
    const lz = s * dx + c * dz
    const mx = -lx
    const c2 = Math.cos(REST_ROLL), s2 = Math.sin(REST_ROLL)
    return [cx + c2 * mx - s2 * lz, bpt[1], cz + s2 * mx + c2 * lz]
  }

  return { curves, clicks, mirrorHeadPoint }
}

// ---------------------------------------------------------------------------
// 2. Real TCP JSON-RPC Client for Blender MCP
// ---------------------------------------------------------------------------
class BlenderMcpClient {
  constructor(port) {
    this.port = port
    this.socket = null
    this.buf = ''
    this.pending = []
  }

  async connect(timeoutMs = 15000) {
    const start = Date.now()
    while (Date.now() - start < timeoutMs) {
      try {
        await new Promise((resolve, reject) => {
          const sock = net.createConnection({ host: '127.0.0.1', port: this.port }, () => {
            this.socket = sock
            resolve()
          })
          sock.once('error', reject)
        })
        this.socket.setEncoding('utf8')
        this.socket.on('data', (chunk) => {
          this.buf += chunk
          while (this.buf.includes('\n')) {
            const idx = this.buf.indexOf('\n')
            const line = this.buf.slice(0, idx).trim()
            this.buf = this.buf.slice(idx + 1)
            if (!line) continue
            const next = this.pending.shift()
            if (next) {
              try { next.resolve(JSON.parse(line)) } catch (err) { next.reject(err) }
            }
          }
        })
        return
      } catch {
        await new Promise((r) => setTimeout(r, 250))
      }
    }
    throw new Error(`Timed out connecting to Blender MCP server on port ${this.port}`)
  }

  call(type, params = {}) {
    return new Promise((resolve, reject) => {
      this.pending.push({ resolve, reject })
      this.socket.write(`${JSON.stringify({ type, params })}\n`)
    }).then((resp) => {
      if (resp.status !== 'success') {
        throw new Error(`MCP ${type} error: ${resp.message}\n${resp.traceback ?? ''}`)
      }
      return resp.result
    })
  }

  execute(code) {
    return this.call('execute_code', { code })
  }

  close() {
    this.socket?.end()
  }
}

// ---------------------------------------------------------------------------
// 3. Drive real Blender 5.0.1 via MCP across 4 chapters (24.0s @ 20 fps)
// ---------------------------------------------------------------------------
async function recordSession({ curves, clicks, mirrorHeadPoint }) {
  console.log('2/4 Launching Xvfb + real Blender 5.0.1 MCP server...')
  const xvfb = spawn(
    'Xvfb',
    [DISPLAY, '-screen', '0', `${WIDTH}x${HEIGHT}x24`, '+extension', 'GLX', '+render', '-noreset'],
    { stdio: 'ignore' },
  )
  await new Promise((r) => setTimeout(r, 700))

  const blenderEnv = {
    ...process.env,
    DISPLAY,
    LIBGL_ALWAYS_SOFTWARE: '1',
    BLENDER_MCP_PORT: String(PORT),
    BLENDER_RAW_VIDEO: TMP_RAW_MKV,
    BLENDER_CAPTURE_WIDTH: String(WIDTH),
    BLENDER_CAPTURE_HEIGHT: String(HEIGHT),
    BLENDER_CAPTURE_FPS: String(FPS),
    BLENDER_CURSOR_LABEL: 'chatGPT 6.3 astra',
  }

  const blender = spawn(
    'blender',
    ['--factory-startup', '-W', '--python', join(ROOT, 'scripts/blender-mcp/server.py')],
    { env: blenderEnv, stdio: ['ignore', 'pipe', 'pipe'] },
  )

  let blenderLog = ''
  blender.stdout.on('data', (d) => { blenderLog += d.toString() })
  blender.stderr.on('data', (d) => { blenderLog += d.toString() })

  const mcp = new BlenderMcpClient(PORT)
  try {
    await mcp.connect(20000)
    const info = await mcp.call('get_scene_info')
    console.log(`   Connected to real Blender ${info.blender_version} (${info.object_count} default objects).`)

    console.log('   Loading progressive clay morph targets & pre-warming EEVEE shaders...')
    await mcp.execute(`
import bpy, json, math
import numpy as np
from mathutils import Euler, Vector
from bpy_extras.view3d_utils import location_3d_to_region_2d

with open(${JSON.stringify(TMP_PARTS_JSON)}, "r") as f:
    BUST_DATA = {p["name"]: p for p in json.load(f)["parts"]}

MORPH_STATE = {}

def get_view3d():
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            win_reg = next(r for r in area.regions if r.type == 'WINDOW')
            return area, win_reg, area.spaces.active, area.spaces.active.region_3d
    raise RuntimeError("VIEW_3D not found")

def project_3d_to_x11(pt3d):
    area, reg, _, r3d = get_view3d()
    p2 = location_3d_to_region_2d(reg, r3d, Vector(pt3d))
    if p2 is None:
        return (515, 360)
    x11_x = int(round(reg.x + p2.x))
    x11_y = int(round(${HEIGHT} - (reg.y + p2.y)))
    return (max(10, min(${WIDTH} - 10, x11_x)), max(10, min(${HEIGHT} - 10, x11_y)))

def set_props_tab(tab):
    bpy.context.view_layer.update()
    bpy.ops.wm.redraw_timer(type='DRAW_WIN_SWAP', iterations=1)
    for area in bpy.context.screen.areas:
        if area.type == 'PROPERTIES':
            try:
                area.spaces.active.context = tab
            except TypeError:
                pass

def set_camera(yaw_deg, pitch_deg, dist, target=(0.04, 0.0, 2.28), lens=65.0):
    _, _, space, r3d = get_view3d()
    space.lens = lens
    r3d.view_perspective = 'PERSP'
    r3d.view_location = Vector(target)
    r3d.view_distance = dist
    r3d.view_rotation = Euler((math.radians(pitch_deg), 0.0, math.radians(yaw_deg)), 'XYZ').to_quaternion()

def aim_at(obj, target=(0.04, 0.0, 2.20)):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()

scene = bpy.context.scene
scene.frame_start = 1
scene.frame_end = 250
scene.frame_current = 1
scene.view_settings.view_transform = 'AgX'
try:
    scene.view_settings.look = 'None'
except Exception:
    pass
scene.view_settings.exposure = 0.28

def make_mesh_object(name, use_base=False, material=None):
    spec = BUST_DATA[name]
    coords = spec["baseCoords"] if (use_base and spec["baseCoords"]) else spec["coords"]
    me = bpy.data.meshes.new(name + "_Mesh")
    me.from_pydata(coords, [], spec["faces"])
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))

    col_attr = me.color_attributes.new(name="Col", type='FLOAT_COLOR', domain='POINT')
    flat_cols = []
    for c in spec["colors"]:
        flat_cols.extend((c[0], c[1], c[2], 1.0))
    col_attr.data.foreach_set("color", flat_cols)

    if spec["uvs"]:
        uv_layer = me.uv_layers.new(name="UVMap")
        uvs = spec["uvs"]
        loop_uvs = []
        for poly in me.polygons:
            for li in poly.loop_indices:
                vi = me.loops[li].vertex_index
                loop_uvs.extend(uvs[vi])
        uv_layer.data.foreach_set("uv", loop_uvs)

    me.update()
    obj = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(obj)
    if material is not None:
        me.materials.append(material)

    if spec["baseCoords"]:
        MORPH_STATE[name] = {
            "base": np.array(spec["baseCoords"], dtype=np.float32),
            "final": np.array(spec["coords"], dtype=np.float32),
            "w": np.zeros(len(spec["coords"]), dtype=np.float32) if use_base else np.ones(len(spec["coords"]), dtype=np.float32),
        }
    return obj

def sculpt_dab_targets(targets, pt3d, mirror_pt3d=None, radius=0.52, strength=0.42):
    """Progressively sculpt / emerge target meshes ONLY within radius of the live 3D brush!"""
    p = np.array(pt3d, dtype=np.float32)
    pm = np.array(mirror_pt3d, dtype=np.float32) if mirror_pt3d is not None else None
    for name in targets:
        st = MORPH_STATE.get(name)
        obj = bpy.data.objects.get(name)
        if st is None or obj is None:
            continue
        d1 = np.linalg.norm(st["final"] - p, axis=1)
        w = np.clip(1.0 - d1 / radius, 0.0, 1.0)
        w = w * w * (3.0 - 2.0 * w) * strength
        if pm is not None:
            d2 = np.linalg.norm(st["final"] - pm, axis=1)
            wm = np.clip(1.0 - d2 / radius, 0.0, 1.0)
            wm = wm * wm * (3.0 - 2.0 * wm) * strength
            w = np.maximum(w, wm)
        st["w"] = np.clip(st["w"] + w, 0.0, 1.0)
        co = st["base"] + (st["final"] - st["base"]) * st["w"][:, None]
        obj.data.vertices.foreach_set("co", co.ravel())
        obj.data.update()

def sculpt_settle(targets, floor_w=1.0):
    for name in targets:
        st = MORPH_STATE.get(name)
        obj = bpy.data.objects.get(name)
        if st is None or obj is None:
            continue
        st["w"] = np.maximum(st["w"], np.float32(floor_w))
        co = st["base"] + (st["final"] - st["base"]) * st["w"][:, None]
        obj.data.vertices.foreach_set("co", co.ravel())
        obj.data.update()

def make_vcol_material(name, roughness=0.5, specular=0.3, sss=0.0, coat=0.0, sheen=0.0):
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    vcol = nt.nodes.new("ShaderNodeVertexColor")
    vcol.layer_name = "Col"
    vcol.location = (-320, 260)
    nt.links.new(vcol.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = specular
    if sss > 0 and "Subsurface Weight" in bsdf.inputs:
        bsdf.inputs["Subsurface Weight"].default_value = sss
        if "Subsurface Scale" in bsdf.inputs:
            bsdf.inputs["Subsurface Scale"].default_value = 0.035
    if coat > 0 and "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    if sheen > 0 and "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = sheen
    return mat

def make_eye_material(name):
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    img = bpy.data.images.load(${JSON.stringify(TMP_EYES_PNG)})
    img.pack()
    tex.image = img
    tex.location = (-340, 260)
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.42
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.18
    return mat

def make_clay_material():
    mat = bpy.data.materials.new("M_Clay_Base")
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.42, 0.28, 0.22, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.62
    return mat

MAT_CLAY = make_clay_material()
MAT_SKIN = make_vcol_material("M_Skin_SSS", roughness=0.84, specular=0.22, sss=0.14)
MAT_HAIR = make_vcol_material("M_Hair_Aniso", roughness=0.56, specular=0.28, coat=0.04)
MAT_BEARD = make_vcol_material("M_Beard_Velvet", roughness=0.72, specular=0.18, sheen=0.25)
MAT_SHIRT = make_vcol_material("M_Shirt_Oxford", roughness=0.86, specular=0.10, sheen=0.25)
MAT_EYE = make_eye_material("M_Eye_Cornea")

# Pre-warm EEVEE shaders before recording
_, _, space, _ = get_view3d()
space.overlay.show_stats = True
space.shading.type = 'MATERIAL'
space.shading.studio_light = 'studio.exr'
bpy.ops.wm.redraw_timer(type='DRAW_WIN_SWAP', iterations=2)
space.shading.type = 'RENDERED'
bpy.ops.wm.redraw_timer(type='DRAW_WIN_SWAP', iterations=2)

# Reset cleanly to factory opening view (Default Cube)
space.shading.type = 'SOLID'
space.shading.light = 'STUDIO'
space.shading.color_type = 'MATERIAL'
space.overlay.show_wireframes = False
space.overlay.show_stats = True
set_camera(-34.0, 62.0, 7.6, (0.0, 0.0, 0.35), 50.0)
set_props_tab('OBJECT')
`)

    const project3d = async (pt) => {
      const res = await mcp.execute(`print(json.dumps(project_3d_to_x11(${JSON.stringify(pt)})))`)
      return JSON.parse(res.stdout.trim())
    }

    let curPos = [690, 445]
    let camYaw = -34, camPitch = 62, camDist = 7.6, camTarget = [0.0, 0.0, 0.35], camLens = 50.0
    let frameIdx = 0
    let activeClick = null // { x, y, frame, duration }

    console.log(`3/4 Recording ${TOTAL_FRAMES} real Blender 5.0.1 MCP frames (${(TOTAL_FRAMES / FPS).toFixed(1)}s @ ${FPS} fps)...`)
    await mcp.call('start_recording')

    const stepFrame = async (pos, opts = {}) => {
      curPos = [pos[0], pos[1]]
      const timelineFrame = Math.max(1, Math.min(250, Math.round(1 + (frameIdx / (TOTAL_FRAMES - 1)) * 249)))
      const camLine = `set_camera(${camYaw.toFixed(2)}, ${camPitch.toFixed(2)}, ${camDist.toFixed(2)}, (${camTarget[0].toFixed(3)}, ${camTarget[1].toFixed(3)}, ${camTarget[2].toFixed(3)}), ${camLens.toFixed(1)})`
      await mcp.execute(`bpy.context.scene.frame_current = ${timelineFrame}\n${camLine}\n${opts.code ?? ''}`)

      let clickPayload = null
      if (activeClick) {
        const age = frameIdx - activeClick.frame
        if (age >= 0 && age <= activeClick.duration) {
          clickPayload = { x: activeClick.x, y: activeClick.y, progress: age / activeClick.duration }
        } else {
          activeClick = null
        }
      }

      // Park native OS cursor out of the viewport during Sculpt strokes so Blender doesn't draw a conflicting brush circle
      const warpX = opts.parkNativeCursor ? 1279 : Math.round(curPos[0])
      const warpY = opts.parkNativeCursor ? 719 : Math.round(curPos[1])

      await mcp.call('grab_frame', {
        cursor_x: curPos[0],
        cursor_y: curPos[1],
        warp_x: warpX,
        warp_y: warpY,
        redraws: opts.redraws ?? 1,
        draw_cursor: true,
        cursor_label: 'chatGPT 6.3 astra',
        click: clickPayload,
        brush: opts.brush ?? null,
      })
      if (frameIdx % 40 === 0 || frameIdx === TOTAL_FRAMES - 1) {
        console.log(`   frame ${String(frameIdx + 1).padStart(3, '0')} / ${TOTAL_FRAMES} (t=${(frameIdx / FPS).toFixed(1)}s)`)
      }
      frameIdx += 1
    }

    const moveCursor = async (targetPos, n, bend = 16, opts = {}) => {
      const start = [...curPos]
      for (let i = 1; i <= n; i++) {
        await stepFrame(bezier2d(start, targetPos, i / n, bend), opts)
      }
    }

    const hold = async (n, codeOnFirst = '', opts = {}) => {
      for (let i = 0; i < n; i++) {
        await stepFrame(curPos, { ...opts, code: i === 0 ? codeOnFirst : '' })
      }
    }

    const clickUi = async (targetPos, moveFrames, actionCode, bend = 14) => {
      await moveCursor(targetPos, moveFrames, bend)
      await hold(2)
      activeClick = { x: curPos[0], y: curPos[1], frame: frameIdx, duration: 5 }
      await stepFrame(curPos, { code: actionCode, redraws: 2 })
      await hold(2)
    }

    const orbitDrag = async (startPos, endPos, toYaw, toPitch, toDist, toTarget, n, parkNative = false) => {
      await moveCursor(startPos, 5, -14, { parkNativeCursor: parkNative })
      const y0 = camYaw, p0 = camPitch, d0 = camDist, t0 = [...camTarget]
      for (let i = 1; i <= n; i++) {
        const u = minJerk(i / n)
        camYaw = mix(y0, toYaw, u)
        camPitch = mix(p0, toPitch, u)
        camDist = mix(d0, toDist, u)
        camTarget = [mix(t0[0], toTarget[0], u), mix(t0[1], toTarget[1], u), mix(t0[2], toTarget[2], u)]
        await stepFrame([mix(startPos[0], endPos[0], u), mix(startPos[1], endPos[1], u)], { parkNativeCursor: parkNative })
      }
      await hold(1, '', { parkNativeCursor: parkNative })
    }

    /**
     * Curved 3D-locked Sculpt Brush stroke:
     * - Moves smoothly onto start of anatomical curve with idle brush ring
     * - Presses down and traces the 3D curve while live dual X-symmetry rings + fading ribbon track exact 3D points
     * - Progressively sculpts / emerges only the target vertices within `radius` of the brush!
     */
    const sculptCurveStroke = async ({
      curve,
      targets,
      frames,
      radius = 0.56,
      strength = 0.36,
      radiusPx = 30,
      mirrorX = true,
      color = [56, 189, 248],
      settleAfter = false,
      setupCode = '',
    }) => {
      const firstPt = curve[0]
      const first2d = await project3d(firstPt)
      const firstMirror2d = mirrorX ? await project3d(mirrorHeadPoint(firstPt)) : null

      // Glide onto stroke entry point with subtle idle brush ring
      const start = [...curPos]
      const moveN = 4
      for (let i = 1; i <= moveN; i++) {
        const p = bezier2d(start, first2d, i / moveN, 10)
        await stepFrame(p, {
          code: i === 1 ? setupCode : '',
          parkNativeCursor: true,
          brush: { radius_px: radiusPx, active: false, color, mirror_pos: i === moveN ? firstMirror2d : null },
        })
      }

      const trail = []
      const mirrorTrail = []
      for (let i = 0; i < frames; i++) {
        const u = frames > 1 ? i / (frames - 1) : 1
        const pt3 = sampleCurve3d(curve, minJerk(u))
        const p2d = await project3d(pt3)
        trail.push(p2d)
        if (trail.length > 9) trail.shift()

        let mPt3 = null
        let m2d = null
        if (mirrorX) {
          mPt3 = mirrorHeadPoint(pt3)
          m2d = await project3d(mPt3)
          mirrorTrail.push(m2d)
          if (mirrorTrail.length > 9) mirrorTrail.shift()
        }

        const dabCode = targets.length
          ? `sculpt_dab_targets(${JSON.stringify(targets)}, ${JSON.stringify(pt3)}, ${mPt3 ? JSON.stringify(mPt3) : 'None'}, radius=${radius}, strength=${strength})`
          : ''

        await stepFrame(p2d, {
          code: dabCode,
          parkNativeCursor: true,
          brush: {
            radius_px: radiusPx,
            active: true,
            color,
            mirror_pos: m2d,
            trail: [...trail],
            mirror_trail: mirrorX ? [...mirrorTrail] : [],
          },
        })
      }

      if (settleAfter && targets.length) {
        await stepFrame(curPos, {
          code: `sculpt_settle(${JSON.stringify(targets)}, 1.0)`,
          parkNativeCursor: true,
          brush: { radius_px: radiusPx, active: false, color },
        })
      }
    }

    // =======================================================================
    // CHAPTER 1: 0.0s – 3.5s (70 frames, f 0..69) · 01 · Malla base
    // =======================================================================
    await clickUi(UI.CUBE_CENTER, 7, `
for name in ["Cube", "Light", "Camera"]:
    obj = bpy.data.objects.get(name)
    if obj:
        bpy.data.objects.remove(obj, do_unlink=True)
`, -12)

    camYaw = -32; camPitch = 82; camDist = 7.9; camTarget = [0.04, 0.0, 2.28]; camLens = 65.0
    await clickUi(UI.SHADE_WIRE, 8, `
_, _, space, _ = get_view3d()
space.shading.type = 'WIREFRAME'
space.shading.show_xray_wireframe = True
space.shading.xray_alpha_wireframe = 0.72
head = make_mesh_object("Head_Base", use_base=True, material=MAT_CLAY)
neck = make_mesh_object("Neck_Skin", use_base=False, material=MAT_CLAY)
shirt = make_mesh_object("Shirt_Collar", use_base=False, material=MAT_CLAY)
bpy.ops.object.select_all(action='DESELECT')
head.select_set(True)
bpy.context.view_layer.objects.active = head
set_props_tab('DATA')
`, -18)

    await clickUi(UI.MODE_DROP, 8, `
head = bpy.data.objects["Head_Base"]
bpy.context.view_layer.objects.active = head
bpy.ops.object.mode_set(mode='EDIT')
bpy.context.tool_settings.mesh_select_mode = (False, True, False)
bpy.ops.mesh.select_all(action='DESELECT')
`, -16)

    const ch1Orbit = Math.max(14, 70 - frameIdx - 6)
    await orbitDrag([320, 380], [635, 365], 16, 86, 7.5, [0.04, 0.0, 2.34], ch1Orbit)
    if (frameIdx < 70) await hold(70 - frameIdx)
    console.log(`   -> Ch 2 Esculpido starts at frame ${frameIdx} (t=${(frameIdx / FPS).toFixed(2)}s)`)

    // =======================================================================
    // CHAPTER 2: 3.5s – 14.5s (220 frames = 11.0s HERO SCULPTING!, f 70..289)
    // =======================================================================
    // 2.1 Click Solid sphere -> clean warm Clay MatCap + strong ridge/valley cavity (NO blurry wireframe!)
    await clickUi(UI.SHADE_SOLID, 7, `
if bpy.context.mode != 'OBJECT':
    bpy.ops.object.mode_set(mode='OBJECT')
_, _, space, _ = get_view3d()
space.shading.type = 'SOLID'
space.shading.light = 'MATCAP'
space.shading.studio_light = 'clay_warm.exr'
space.shading.color_type = 'SINGLE'
space.shading.show_cavity = True
space.shading.cavity_type = 'BOTH'
space.shading.cavity_ridge_factor = 1.35
space.shading.cavity_valley_factor = 1.35
space.overlay.show_wireframes = False
`, -16)

    // 2.2 Frame close-up on Marc's clay head & click Mode -> enter real SCULPT MODE!
    camYaw = -4; camPitch = 88; camDist = 5.45; camTarget = [0.04, 0.0, 2.58]
    await clickUi(UI.MODE_DROP, 8, `
head = bpy.data.objects["Head_Base"]
bpy.ops.object.select_all(action='DESELECT')
head.select_set(True)
bpy.context.view_layer.objects.active = head
bpy.ops.object.mode_set(mode='SCULPT')
set_props_tab('TOOL')
`, -16)

    // PASS 1: Cheekbones & Jawline sculpting (broad radius avoids any center-line pinch!)
    await sculptCurveStroke({
      curve: curves.jawCheek,
      targets: ['Head_Base'],
      frames: 15,
      radius: 1.05,
      strength: 0.44,
      radiusPx: 34,
      mirrorX: true,
    })

    // PASS 2: Brow Ridge & Eye Sockets (dual X-symmetry brush arcing brow & carving sockets!)
    await sculptCurveStroke({
      curve: curves.browSocket,
      targets: ['Head_Base'],
      frames: 15,
      radius: 0.54,
      strength: 0.45,
      radiusPx: 28,
      mirrorX: true,
    })

    // PASS 3: Nose Bridge, Tip & Nostrils (center single brush building nose!)
    await sculptCurveStroke({
      curve: curves.noseBridge,
      targets: ['Head_Base'],
      frames: 14,
      radius: 0.46,
      strength: 0.48,
      radiusPx: 22,
      mirrorX: false,
    })

    // PASS 4: Ears (dual X-symmetry brush pulling ears smoothly out of the clay!)
    await sculptCurveStroke({
      curve: curves.ears,
      targets: ['Head_Base'],
      frames: 12,
      radius: 0.65,
      strength: 0.52,
      radiusPx: 26,
      mirrorX: true,
      settleAfter: true,
    })

    // PASS 5A: Lips & Mouth — tucked inside face, literally swells out left->right behind brush!
    await sculptCurveStroke({
      curve: curves.lips,
      targets: ['Lips_Mouth'],
      frames: 13,
      radius: 0.38,
      strength: 0.65,
      radiusPx: 20,
      mirrorX: false,
      settleAfter: true,
      setupCode: `make_mesh_object("Lips_Mouth", use_base=True, material=MAT_CLAY)`,
    })

    // PASS 5B: Eyes, Eyelids & Eyebrows — emerge smoothly under dual X-symmetry brushes!
    await sculptCurveStroke({
      curve: curves.eyesBrows,
      targets: ['Eyes_Brows', 'Eyes_Iris'],
      frames: 14,
      radius: 0.48,
      strength: 0.62,
      radiusPx: 26,
      mirrorX: true,
      settleAfter: true,
      setupCode: `
make_mesh_object("Eyes_Brows", use_base=True, material=MAT_CLAY)
make_mesh_object("Eyes_Iris", use_base=True, material=MAT_CLAY)
`,
    })

    // Gentle 3/4 tilt-up orbit drag to hero-frame crown for Hair Sculpting!
    await orbitDrag([560, 400], [450, 385], -16, 84, 5.75, [0.04, 0.0, 2.66], 9, true)

    // PASS 6: SWEPT HAIR LOCKS (4 upward/backward brush strokes literally growing the hair out of clay!)
    await sculptCurveStroke({
      curve: curves.hairFrontLeft,
      targets: ['Hair_Cap', 'Hair_Locks_Front'],
      frames: 11,
      radius: 0.62,
      strength: 0.58,
      radiusPx: 32,
      mirrorX: false,
      setupCode: `
make_mesh_object("Hair_Cap", use_base=True, material=MAT_CLAY)
make_mesh_object("Hair_Locks_Front", use_base=True, material=MAT_CLAY)
`,
    })
    await sculptCurveStroke({
      curve: curves.hairCenterPompadour,
      targets: ['Hair_Cap', 'Hair_Locks_Front', 'Hair_Locks_Crown'],
      frames: 12,
      radius: 0.66,
      strength: 0.62,
      radiusPx: 34,
      mirrorX: false,
      setupCode: `make_mesh_object("Hair_Locks_Crown", use_base=True, material=MAT_CLAY)`,
    })
    await sculptCurveStroke({
      curve: curves.hairCrownRight,
      targets: ['Hair_Cap', 'Hair_Locks_Crown', 'Hair_Locks_Sides'],
      frames: 11,
      radius: 0.68,
      strength: 0.62,
      radiusPx: 32,
      mirrorX: false,
      setupCode: `make_mesh_object("Hair_Locks_Sides", use_base=True, material=MAT_CLAY)`,
    })
    await sculptCurveStroke({
      curve: curves.hairSides,
      targets: ['Hair_Cap', 'Hair_Locks_Front', 'Hair_Locks_Crown', 'Hair_Locks_Sides'],
      frames: 10,
      radius: 0.72,
      strength: 0.65,
      radiusPx: 28,
      mirrorX: true,
      settleAfter: true,
    })

    // PASS 7: TRIMMED MOUSTACHE & BEARD (dual X-symmetry brushes sweeping upper lip & jawline!)
    await sculptCurveStroke({
      curve: curves.beardStroke,
      targets: ['Beard_Trim'],
      frames: 16,
      radius: 0.56,
      strength: 0.65,
      radiusPx: 26,
      mirrorX: true,
      settleAfter: true,
      setupCode: `make_mesh_object("Beard_Trim", use_base=True, material=MAT_CLAY)`,
    })

    // PASS 8: Brief mint-green Smooth brush polish across forehead & exit Sculpt Mode -> 3/4 pullback orbit!
    await sculptCurveStroke({
      curve: curves.smoothPolish,
      targets: [],
      frames: 8,
      radiusPx: 30,
      mirrorX: false,
      color: [52, 211, 153],
    })

    await clickUi(UI.MODE_DROP, 6, `
if bpy.context.mode != 'OBJECT':
    bpy.ops.object.mode_set(mode='OBJECT')
set_props_tab('OBJECT')
`, -14)

    const ch2Orbit = Math.max(10, 340 - frameIdx - 6)
    await orbitDrag([610, 385], [440, 370], -26, 86, 7.35, [0.04, 0.0, 2.34], ch2Orbit)
    if (frameIdx < 340) await hold(340 - frameIdx)
    console.log(`   -> Ch 3 Materiales starts at frame ${frameIdx} (t=${(frameIdx / FPS).toFixed(2)}s)`)

    // =======================================================================
    // CHAPTER 3: 14.5s – 19.5s (100 frames, f 290..389) · 03 · Materiales
    // =======================================================================
    await clickUi(UI.SHADE_MAT, 7, `
_, _, space, _ = get_view3d()
space.shading.type = 'MATERIAL'
space.shading.studio_light = 'studio.exr'
space.shading.studiolight_intensity = 1.25
space.shading.studiolight_rotate_z = math.radians(32)
`, -14)

    await clickUi(UI.TAB_MAT, 6, `set_props_tab('MATERIAL')`, 14)

    // Cheek -> M_Skin_SSS + drag Roughness slider (0.84 -> 0.62)
    await clickUi(await project3d(clicks.cheek), 6, `
bpy.ops.object.select_all(action='DESELECT')
bpy.data.objects["Head_Base"].select_set(True)
bpy.context.view_layer.objects.active = bpy.data.objects["Head_Base"]
`, -10)
    await clickUi(UI.MAT_SLOT, 5, `
for name in ["Head_Base", "Neck_Skin", "Lips_Mouth", "Eyes_Brows"]:
    obj = bpy.data.objects[name]
    obj.data.materials.clear()
    obj.data.materials.append(MAT_SKIN)
`, 10)
    await moveCursor(UI.MAT_ROUGH_HI, 4, 4)
    for (let i = 1; i <= 7; i++) {
      const u = minJerk(i / 7)
      await stepFrame([mix(UI.MAT_ROUGH_HI[0], UI.MAT_ROUGH_LO[0], u), UI.MAT_ROUGH_HI[1]], {
        code: `MAT_SKIN.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = ${mix(0.84, 0.62, u).toFixed(3)}`,
      })
    }

    // Eye -> M_Eye_Cornea
    await clickUi(await project3d(clicks.eye), 5, `
obj = bpy.data.objects["Eyes_Iris"]
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True)
bpy.context.view_layer.objects.active = obj
`, -8)
    await clickUi(UI.MAT_SLOT, 5, `
obj = bpy.data.objects["Eyes_Iris"]
obj.data.materials.clear()
obj.data.materials.append(MAT_EYE)
`, 10)

    // Hair -> M_Hair_Aniso + M_Beard_Velvet
    await clickUi(await project3d(clicks.hair), 5, `
obj = bpy.data.objects["Hair_Locks_Front"]
bpy.ops.object.select_all(action='DESELECT')
obj.select_set(True)
bpy.context.view_layer.objects.active = obj
`, -8)
    await clickUi(UI.MAT_SLOT, 5, `
for name in ["Hair_Cap", "Hair_Locks_Front", "Hair_Locks_Crown", "Hair_Locks_Sides"]:
    obj = bpy.data.objects[name]
    obj.data.materials.clear()
    obj.data.materials.append(MAT_HAIR)
bd = bpy.data.objects["Beard_Trim"]
bd.data.materials.clear()
bd.data.materials.append(MAT_BEARD)
`, 10)

    // Shirt -> M_Shirt_Oxford
    await clickUi(await project3d(clicks.shirt), 5, `
sh = bpy.data.objects["Shirt_Collar"]
bpy.ops.object.select_all(action='DESELECT')
sh.select_set(True)
bpy.context.view_layer.objects.active = sh
`, 10)
    await clickUi(UI.MAT_SLOT, 5, `
sh = bpy.data.objects["Shirt_Collar"]
sh.data.materials.clear()
sh.data.materials.append(MAT_SHIRT)
`, 10)

    // Orbit drag inspecting materials cleanly to frame 470 = 23.5s!
    const ch3Orbit = Math.max(8, 470 - frameIdx - 6)
    await orbitDrag([340, 395], [585, 385], 16, 86, 7.6, [0.04, 0.0, 2.30], ch3Orbit)
    if (frameIdx < 470) await hold(470 - frameIdx)
    console.log(`   -> Ch 4 Luz y salida starts at frame ${frameIdx} (t=${(frameIdx / FPS).toFixed(2)}s)`)

    // =======================================================================
    // CHAPTER 4: 19.5s – 24.0s (90 frames, f 390..479) · 04 · Luz y salida
    // =======================================================================
    await clickUi(UI.SHADE_REN, 8, `
world = bpy.context.scene.world
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs[0].default_value = (0.16, 0.165, 0.18, 1.0)
    bg.inputs[1].default_value = 0.45

def add_area_light(name, loc, energy, size, color, spec=1.0, target=(0.04, 0.0, 2.20)):
    ldata = bpy.data.lights.new(name=name, type='AREA')
    ldata.energy = energy
    ldata.size = size
    ldata.color = color
    if hasattr(ldata, "specular_factor"):
        ldata.specular_factor = spec
    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    lobj.location = loc
    bpy.context.collection.objects.link(lobj)
    aim_at(lobj, target)
    return lobj

KEY_LIGHT = add_area_light("Key_Light_4200K", (-3.1, -4.4, 4.7), 140.0, 3.6, (1.0, 0.94, 0.88), spec=0.55)
RIM_LIGHT = add_area_light("Rim_Light_Cool", (3.6, 2.0, 4.1), 160.0, 2.6, (0.71, 0.81, 0.95), spec=0.75)
FILL_LIGHT = add_area_light("Fill_Soft", (3.4, -4.2, 2.6), 80.0, 4.2, (0.95, 0.96, 1.0), spec=0.0)

_, _, space, _ = get_view3d()
space.shading.type = 'RENDERED'
space.shading.use_scene_lights_render = True
space.shading.use_scene_world_render = True

bpy.ops.object.select_all(action='DESELECT')
KEY_LIGHT.select_set(True)
bpy.context.view_layer.objects.active = KEY_LIGHT
set_props_tab('DATA')
`, -14)

    // Drag real Light Power slider (140 W -> 440 W) with live lighting ramp!
    await moveCursor(UI.LIGHT_POWER_LO, 7, 12)
    await hold(2)
    for (let i = 1; i <= 20; i++) {
      const u = minJerk(i / 20)
      await stepFrame([mix(UI.LIGHT_POWER_LO[0], UI.LIGHT_POWER_HI[0], u), UI.LIGHT_POWER_LO[1]], {
        code: `
KEY_LIGHT.data.energy = ${mix(140, 440, u).toFixed(1)}
FILL_LIGHT.data.energy = ${mix(80, 270, u).toFixed(1)}
RIM_LIGHT.data.energy = ${mix(160, 260, u).toFixed(1)}
bpy.context.scene.world.node_tree.nodes["Background"].inputs[1].default_value = ${mix(0.45, 0.85, u).toFixed(3)}
`,
      })
    }
    await hold(2)

    // Final viewport orbit drag into EXACT straight-on homepage portrait pose!
    await orbitDrag([570, 415], [450, 405], -1.5, 89.5, 7.6, [0.04, 0.0, 2.30], 18)

    // Deselect overlays & glide chatGPT 6.3 astra cursor calmly to rest for clean hero hold!
    await stepFrame(curPos, {
      code: `
bpy.ops.object.select_all(action='DESELECT')
_, _, space, _ = get_view3d()
space.overlay.show_relationship_lines = False
space.overlay.show_extras = False
`,
      redraws: 2,
    })
    await moveCursor(UI.REST_SIDE, 8, 12)
    if (frameIdx < TOTAL_FRAMES) {
      await hold(TOTAL_FRAMES - frameIdx)
    }

    const done = await mcp.call('quit')
    console.log(`   Captured ${done.frames} real Blender 5.0.1 frames -> ${TMP_RAW_MKV}`)
  } finally {
    mcp.close()
    await new Promise((r) => setTimeout(r, 800))
    blender.kill('SIGTERM')
    xvfb.kill('SIGTERM')
    if (blenderLog.includes('Traceback')) {
      console.error('Blender stderr/stdout excerpt:\n', blenderLog.slice(-1500))
    }
  }
}

// ---------------------------------------------------------------------------
// 4. Encode crisp 2-pass VP9 WebM (24.0s <= ~465 KiB) + WebP poster within G3 5 MiB cap
// ---------------------------------------------------------------------------
function encodeOutputs() {
  console.log('4/4 Encoding crisp 2-pass VP9 WebM & WebP poster...')
  mkdirSync(OUT_DIR, { recursive: true })

  // High-efficiency 2-pass VP9 for 28.0s with generous VBR headroom (maxrate 360k) so Sculpt strokes stay crisp!
  const commonVp9 = [
    '-nostdin', '-y', '-i', TMP_RAW_MKV,
    '-c:v', 'libvpx-vp9',
    '-b:v', '128k',
    '-maxrate', '360k',
    '-bufsize', '600k',
    '-crf', '28',
    '-pix_fmt', 'yuv420p',
    '-g', '40',
    '-auto-alt-ref', '1',
    '-lag-in-frames', '25',
    '-arnr-maxframes', '7',
    '-arnr-strength', '4',
    '-tile-columns', '2',
    '-row-mt', '1',
    '-an',
  ]

  execFileSync('ffmpeg', [
    ...commonVp9,
    '-pass', '1',
    '-passlogfile', TMP_PASSLOG,
    '-speed', '4',
    '-f', 'null', '/dev/null',
  ], { stdio: 'ignore' })

  execFileSync('ffmpeg', [
    ...commonVp9,
    '-pass', '2',
    '-passlogfile', TMP_PASSLOG,
    '-speed', '1',
    '-deadline', 'good',
    OUT_WEBM,
  ], { stdio: 'ignore' })

  execFileSync('ffmpeg', [
    '-nostdin', '-y', '-ss', '27.4', '-i', TMP_RAW_MKV,
    '-vframes', '1', TMP_POSTER_PNG,
  ], { stdio: 'ignore' })

  execFileSync('ffmpeg', [
    '-nostdin', '-y', '-i', TMP_POSTER_PNG,
    '-c:v', 'libwebp', '-quality', '80', '-compression_level', '6',
    OUT_POSTER,
  ], { stdio: 'ignore' })

  const webmBytes = statSync(OUT_WEBM).size
  const posterBytes = statSync(OUT_POSTER).size
  console.log(`   ${OUT_WEBM}: ${(webmBytes / 1024).toFixed(1)} KiB`)
  console.log(`   ${OUT_POSTER}: ${(posterBytes / 1024).toFixed(1)} KiB`)
  console.log(`   Combined: ${((webmBytes + posterBytes) / 1024).toFixed(1)} KiB (headroom budget: ~527 KiB)`)

  for (const suffix of ['-0.log']) {
    if (existsSync(`${TMP_PASSLOG}${suffix}`)) unlinkSync(`${TMP_PASSLOG}${suffix}`)
  }
}

const data = await exportBustData()
await recordSession(data)
encodeOutputs()
