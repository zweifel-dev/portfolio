import { useRef, useState, useEffect } from 'react'
const clamp = (n) => Math.min(1, Math.max(0, n))

// A single clock drives the material and its local input field. Factories
// retain their texture buffers across prop updates and pause/resume cycles.
export function useCanvasMotion(
  create,
  settings,
  motion,
  defaultPaused,
  surface,
) {
  const canvas = useRef(null)
  const options = useRef(settings)
  const refresh = useRef(null)
  const [paused, setPaused] = useState(defaultPaused)
  const [fixed, setFixed] = useState(!motion)
  const frozen = useRef({ motion, paused })
  useEffect(() => {
    options.current = settings
    frozen.current = { motion, paused }
    refresh.current?.()
  })
  useEffect(() => {
    const node = canvas.current,
      button = node.parentElement
    const ctx = window.CanvasRenderingContext2D && node.getContext('2d')
    const media = window.matchMedia?.(
      '(prefers-reduced-motion: reduce), (forced-colors: active)',
    )
    const point = { x: 0.5, y: 0.5, power: 0 }
    const aim = { ...point }
    const state = { point, time: 0, impulse: null, dt: 0, still: false }
    const engine = ctx && create(ctx, node)
    let frame = 0,
      last = 0,
      visible = !window.IntersectionObserver,
      dead = false
    function paint() {
      node.dataset.time = state.time.toFixed(3)
      node.dataset.power = point.power.toFixed(3)
      return engine?.draw(state, options.current)
    }
    function wake() {
      if (
        engine &&
        !dead &&
        !frame &&
        visible &&
        !document.hidden &&
        !frozen.current.paused &&
        !state.still
      )
        frame = requestAnimationFrame(tick)
    }
    function tick(now) {
      frame = 0
      if (last && now - last < 30) {
        wake()
        return
      }
      state.dt = last ? Math.min(0.08, (now - last) / 1000) : 0.016
      state.time += state.dt
      last = now
      const k = 1 - Math.exp(-state.dt * 11)
      for (const key of ['x', 'y', 'power'])
        point[key] += (aim[key] - point[key]) * k
      if (paint() !== false || Math.abs(point.power - aim.power) > 0.001) wake()
      else last = 0
    }
    function sync() {
      if (dead) return
      if (frame) cancelAnimationFrame(frame)
      frame = last = state.dt = 0
      state.still =
        !frozen.current.motion ||
        Boolean(media?.matches) ||
        !window.requestAnimationFrame
      setFixed(state.still)
      node.dataset.phase = state.still
        ? 'still'
        : frozen.current.paused
          ? 'paused'
          : !visible || document.hidden
            ? 'hidden'
            : 'active'
      if (state.still) {
        Object.assign(point, aim)
        state.impulse = null
      }
      paint()
      wake()
    }
    function steer(e) {
      const box = node.getBoundingClientRect()
      aim.x = clamp((e.clientX - box.left) / Math.max(1, box.width))
      aim.y = clamp((e.clientY - box.top) / Math.max(1, box.height))
      aim.power = 1
      if (state.still) sync()
      else wake()
    }
    function release() {
      aim.power = 0
      if (state.still) sync()
      else wake()
    }
    function pulse(e) {
      if (e.detail) steer(e)
      if (frozen.current.paused && !state.still) return
      aim.power = 1
      if (e.type !== 'keydown' || !options.current.steerOnlyOnArrows) {
        state.impulse = { x: aim.x, y: aim.y, time: state.time }
      }
      if (state.still) sync()
      else wake()
    }
    function key(e) {
      const x = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
      const y = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
      if (!x && !y) return
      e.preventDefault()
      aim.x = clamp(aim.x + x * 0.12)
      aim.y = clamp(aim.y + y * 0.12)
      pulse(e)
    }
    // A live foreground can be a sibling of the plate. Observe pointer input
    // across both without taking arrow keys from child controls.
    const target = surface?.current ?? button
    const events = {
      pointerdown: steer,
      pointermove: steer,
      pointerleave: release,
      pointercancel: release,
      click: pulse,
    }
    button.addEventListener('blur', release)
    button.addEventListener('keydown', key)
    for (const [name, fn] of Object.entries(events))
      target.addEventListener(name, fn)
    const io =
      window.IntersectionObserver &&
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        sync()
      })
    io && io.observe(node)
    media?.addEventListener?.('change', sync)
    document.addEventListener('visibilitychange', sync)
    refresh.current = sync
    sync()
    return () => {
      dead = true
      refresh.current = null
      engine?.dispose?.()
      if (frame) cancelAnimationFrame(frame)
      io && io.disconnect()
      media?.removeEventListener?.('change', sync)
      document.removeEventListener('visibilitychange', sync)
      button.removeEventListener('blur', release)
      button.removeEventListener('keydown', key)
      for (const [name, fn] of Object.entries(events))
        target.removeEventListener(name, fn)
    }
  }, [create, surface])
  return { canvas, fixed, paused, toggle: () => setPaused((value) => !value) }
}
