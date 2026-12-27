// Exact critically damped spring, independent of display refresh rate.
export function spring(speed: number) {
  let position = 0,
    velocity = 0
  return (target: number, dt: number) => {
    const delta = position - target
    const rate = velocity + delta * speed
    const decay = Math.exp(-speed * dt)
    velocity = (velocity - rate * speed * dt) * decay
    return (position = target + (delta + rate * dt) * decay)
  }
}

export function blinkAt(time: number) {
  return Math.sin(Math.PI * 0.5 * Math.max(0, 1 - Math.abs(((time + 1.4) % 4.27) - 4) / 0.155)) ** 2
}

export function animate() {
  const horizontal = spring(6.5),
    vertical = spring(6.5),
    torso = spring(4.5)
  const eyesX = spring(14),
    eyesY = spring(14)
  return (x: number, y: number, dt: number, time: number, reduced: boolean) => {
    const blink = reduced ? 0 : blinkAt(time)
    return {
      yaw: -0.035 + (reduced ? 0 : 0.28 * horizontal(x, dt)),
      pitch: -0.01 + (reduced ? 0 : 0.115 * vertical(y, dt)),
      roll: 0.122,
      body: reduced ? 0 : 0.068 * torso(x, dt),
      eyeX: reduced ? 0 : 0.105 * eyesX(x, dt),
      eyeY: reduced ? 0 : 0.072 * eyesY(y, dt),
      blink,
    }
  }
}

export type Pose = ReturnType<ReturnType<typeof animate>>
