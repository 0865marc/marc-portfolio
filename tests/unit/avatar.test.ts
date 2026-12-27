import { describe, expect, it } from 'vitest'
import { animate, blinkAt, spring } from '../../src/scripts/avatar/motion'
import { Part, stride } from '../../src/scripts/avatar/mesh'
import { eyeCenter, eyeRadius, sculpt } from '../../src/scripts/avatar/sculpt'

describe('portrait geometry and movement', () => {
  let geometry: ReturnType<typeof sculpt> | undefined
  const getGeometry = () => (geometry ??= sculpt())

  it('builds finite indexed triangle buffers within WebGL 1 unsigned short range', () => {
    const { vertices, indices } = getGeometry()
    const count = vertices.length / stride
    expect(count).toBeLessThan(65536)
    expect(vertices.every(Number.isFinite)).toBe(true)
    expect(indices.length % 3).toBe(0)
    expect(indices.every((index) => index < count)).toBe(true)
    expect(indices.reduce((a, b) => Math.max(a, b))).toBe(count - 1)
  })

  it('wraps the open eyes around their spheres and closes each to one curve', () => {
    const { vertices } = getGeometry()
    const closed = new Map<number, number>()
    let error = 0
    for (let k = 0; k < vertices.length; k += stride) {
      if (vertices[k + 9] !== Part.Eye) continue
      const x = vertices[k]
      const radius = Math.hypot(
        Math.abs(x) - eyeCenter[0],
        vertices[k + 1] - eyeCenter[1],
        vertices[k + 2] - eyeCenter[2],
      )
      const y = vertices[k + 11]
      error = Math.max(error, Math.abs(radius - eyeRadius), Math.abs(y - (closed.get(x) ?? y)))
      closed.set(x, y)
    }
    expect(closed.size).toBeGreaterThan(32)
    expect(error).toBeLessThan(0.00001)
  })

  it('keeps the same damping across refresh rates and lets the eyes lead gently', () => {
    const move = spring(6.5)
    move(1, 0.05)
    expect(move(1, 0.05)).toBeCloseTo(spring(6.5)(1, 0.1), 8)
    const pose = animate()
    const start = pose(0, 0, 0, 0, false)
    const look = pose(1, 1, 0.08, 0, false)
    const end = pose(1, 1, 4, 0, false)
    expect(look.eyeX / end.eyeX).toBeGreaterThan((look.yaw - start.yaw) / (end.yaw - start.yaw))
    expect(look.body / end.body).toBeLessThan((look.yaw - start.yaw) / (end.yaw - start.yaw))
    expect(look.pitch).toBeGreaterThan(start.pitch)
    expect(Math.abs(end.yaw - start.yaw)).toBeLessThanOrEqual(0.3)
    expect(Math.abs(end.pitch - start.pitch)).toBeLessThanOrEqual(0.12)
  })

  it('blinks naturally and stays completely static under reduced motion', () => {
    const pose = animate()
    expect(blinkAt(2.6)).toBeCloseTo(1)
    expect(pose(0, 0, 0, 2.6, false).blink).toBeCloseTo(1)
    expect(pose(0, 0, 0, 0, false).blink).toBe(0)

    const reducedRest = pose(1, 1, 0, 2.6, true)
    expect(reducedRest.blink).toBe(0)
    expect(pose(-1, -1, 0.2, 2.6, true)).toEqual(reducedRest)
  })
})
