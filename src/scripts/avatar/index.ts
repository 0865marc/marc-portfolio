import { animate, blinkAt } from './motion'
import { renderer } from './render'

export function mountAvatar(canvas: HTMLCanvasElement) {
  const viewport = canvas.parentElement!
  const stage = viewport.closest<HTMLElement>('[data-avatar-stage]')
  const fallback = viewport.querySelector<SVGSVGElement>('[data-avatar-fallback]')!
  const draw = renderer(canvas)
  if (!draw) return

  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const pose = animate()
  let activeUntil = 0
  let visible = true,
    lost = false,
    frame = 0,
    last = 0
  let x = 0,
    y = 0

  const paint = (now: number) => {
    const reduced = motion.matches
    const dt = Math.max(0, (now - last) / 1000)
    last = now
    const p = pose(x, y, dt, now / 1000, reduced)
    draw(p)
    const state = reduced ? 'static' : x || y ? 'tracking' : 'idle'
    if (canvas.dataset.avatarState !== state) canvas.dataset.avatarState = state
    const relYaw = p.yaw + 0.035
    const direction = relYaw < -0.08 ? 'left' : relYaw > 0.08 ? 'right' : 'center'
    if (canvas.dataset.avatarFacing !== direction) canvas.dataset.avatarFacing = direction
  }

  function tick(now: number) {
    const blinking = blinkAt(now / 1000) > 0 || blinkAt(last / 1000) > 0
    if (now - last >= 14 && (last < activeUntil || blinking)) paint(now)
    frame = requestAnimationFrame(tick)
  }

  function refresh() {
    cancelAnimationFrame(frame)
    if ((!visible && !canvas.hidden) || document.hidden || lost) return
    const size = Math.round(viewport.clientWidth * Math.min(devicePixelRatio, 2))
    if (size > 0 && canvas.width !== size) canvas.width = canvas.height = size
    paint(performance.now())
    fallback.style.display = 'none'
    canvas.hidden = false
    canvas.dataset.avatarReady = 'true'
    if (stage) stage.dataset.avatarWebgl = 'true'
    if (visible && !motion.matches) frame = requestAnimationFrame(tick)
  }

  // A new target starts moving now, even when the previous draw was seconds ago.
  function follow(nextX: number, nextY: number) {
    const now = performance.now()
    if (now > activeUntil) last = now
    activeUntil = Math.max(activeUntil, now + 1400)
    x = nextX
    y = nextY
  }

  function point(event: PointerEvent) {
    if (!visible || motion.matches || lost) return
    const box = viewport.getBoundingClientRect()
    follow(
      Math.tanh((event.clientX - box.left - box.width * 0.5) / (innerWidth * 0.42)),
      Math.tanh((box.top + box.height * 0.46 - event.clientY) / (innerHeight * 0.46)),
    )
  }

  function reset() {
    if (x || y) follow(0, 0)
  }

  window.addEventListener('pointermove', point, { passive: true })
  window.addEventListener('pointerdown', point, { passive: true })
  window.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'mouse') reset()
  })
  window.addEventListener('pointercancel', reset)
  document.documentElement.addEventListener('pointerleave', reset)
  document.addEventListener('visibilitychange', refresh)
  motion.addEventListener('change', () => {
    reset()
    refresh()
  })
  refresh()
  new ResizeObserver(() => {
    const size = Math.round(viewport.clientWidth * Math.min(devicePixelRatio, 2))
    if (size > 0 && size !== canvas.width) refresh()
  }).observe(viewport)
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === visible) return
    visible = entry.isIntersecting
    if (!visible) reset()
    refresh()
  }).observe(viewport)
  canvas.addEventListener('webglcontextlost', () => {
    lost = true
    cancelAnimationFrame(frame)
    canvas.dataset.avatarReady = 'false'
    canvas.hidden = true
    if (stage) delete stage.dataset.avatarWebgl
    fallback.style.display = ''
  })
}
