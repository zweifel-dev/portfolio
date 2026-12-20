import { useEffect, useImperativeHandle, useRef } from 'react'

const unit = (x) => Math.max(0, Math.min(1, x))
const neutral = () => ({
  x: 0.5,
  y: 0.5,
  tx: 0.5,
  ty: 0.5,
  vx: 0,
  vy: 0,
  time: 0,
  pulse: 0,
  phase: 1,
  kick: 0,
})

// All movement stays behind the content. Observe bubbling interactions on
// the wrapper so a native child keeps its own focus and activation behavior.
export function useBackdrop(
  ref,
  draw,
  {
    motion = true,
    paused = false,
    ambient = true,
    speed = 1,
    interactive = true,
  },
) {
  const host = useRef(null)
  const state = useRef(null)
  useImperativeHandle(ref, () => host.current, [])
  useEffect(() => {
    const root = host.current
    const layer = root.firstElementChild
    const doc = root.ownerDocument,
      win = doc.defaultView
    const media = win.matchMedia?.(
      '(prefers-reduced-motion: reduce), (forced-colors: active)',
    )
    const rate = Number.isFinite(speed) ? Math.max(0, Math.min(4, speed)) : 1
    const scene = state.current ?? neutral()
    state.current = scene
    let frame,
      last,
      visible = true,
      allowed
    function paint() {
      layer.dataset.pulse = scene.pulse.toFixed(3)
      draw(layer, scene)
    }
    function stop() {
      if (frame != null) win.cancelAnimationFrame(frame)
      frame = null
      layer.dataset.running = 'false'
    }
    function start() {
      if (frame != null || !allowed) return
      last = win.performance.now()
      layer.dataset.running = 'true'
      frame = win.requestAnimationFrame(tick)
    }
    function tick(now) {
      const dt = Math.max(0, Math.min(60, now - last)) / 1000
      last = now
      scene.time += rate * dt
      scene.phase = Math.min(1, scene.phase + dt / 1.04)
      scene.pulse = Math.sin(Math.PI * scene.phase) * scene.kick
      for (let remaining = dt; remaining > 0; remaining -= 0.008) {
        const h = Math.min(0.008, remaining)
        scene.vx += ((scene.tx - scene.x) * 115 - 17 * scene.vx) * h
        scene.vy += ((scene.ty - scene.y) * 115 - 17 * scene.vy) * h
        scene.x += scene.vx * h
        scene.y += scene.vy * h
      }
      const idle =
        scene.phase === 1 &&
        Math.hypot(scene.vx, scene.vy, scene.tx - scene.x, scene.ty - scene.y) <
          0.0015
      if (idle) {
        scene.x = scene.tx
        scene.y = scene.ty
        scene.vx = scene.vy = scene.pulse = 0
      }
      paint()
      if (idle && (!ambient || !rate)) stop()
      else frame = win.requestAnimationFrame(tick)
    }
    function sync() {
      stop()
      allowed =
        motion &&
        !paused &&
        visible &&
        !doc.hidden &&
        !media?.matches &&
        win.requestAnimationFrame
      if (!motion || !visible || doc.hidden || media?.matches)
        Object.assign(scene, neutral())
      paint()
      if (
        (ambient && rate) ||
        scene.phase < 1 ||
        scene.tx !== scene.x ||
        scene.ty !== scene.y
      )
        start()
    }
    function react(event) {
      if (!interactive || !allowed || event.defaultPrevented) return
      const press = event.type === 'click',
        focus = event.type === 'focusin'
      let x = 0.5,
        y = 0.5
      if (
        (event.type.startsWith('pointer') &&
          event.type !== 'pointerleave' &&
          event.type !== 'pointercancel') ||
        (press && event.detail)
      ) {
        const box = root.getBoundingClientRect()
        if (!box.width || !box.height) return
        x = unit((event.clientX - box.left) / box.width)
        y = unit((event.clientY - box.top) / box.height)
      }
      scene.tx = x
      scene.ty = y
      if (press || focus) {
        // Re-trigger from the current brightness on the rising side of the
        // envelope instead of dropping to zero when activations overlap.
        const kick = press ? 1 : 0.38
        scene.kick = Math.min(1.28, kick + scene.pulse * 0.65)
        scene.kick = Math.max(scene.pulse, scene.kick)
        scene.phase = Math.asin(unit(scene.pulse / scene.kick)) / Math.PI
      }
      start()
    }
    const events = [
      'pointermove',
      'pointerdown',
      'pointerleave',
      'pointercancel',
      'focusin',
      'focusout',
      'click',
    ]
    const obs =
      win.IntersectionObserver &&
      new win.IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        sync()
      })
    obs?.observe(root)
    events.forEach((name) => root.addEventListener(name, react))
    media?.addEventListener?.('change', sync)
    doc.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      stop()
      obs?.disconnect()
      events.forEach((name) => root.removeEventListener(name, react))
      media?.removeEventListener?.('change', sync)
      doc.removeEventListener('visibilitychange', sync)
    }
  }, [draw, motion, paused, ambient, speed, interactive])
  return host
}
