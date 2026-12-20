import { useEffect, useLayoutEffect, useState, useRef } from 'react'
import './PhysicalStage.css'

const centerAim = [0.5, 0.5]
const usePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect

export const fraction = (value) =>
  Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))

// Keep short labels large and reserve extra width for wide capitals.
export function typeSize(word) {
  if (typeof word !== 'string') return
  let width = 0
  for (const char of word)
    width += /[ilI1 .]/.test(char)
      ? 0.35
      : /[a-zA-Z0-9]/.test(char) && !/[MmWw]/.test(char)
        ? 0.72
        : 1
  return { '--fox-type-size': Math.min(26, 90 / width) + 'cqw' }
}

// Controlled progress and native scroll both drive the same reversible timeline.
// Only ambient backgrounds need an animation loop.
export function PhysicalStage({
  mode = 'interactive',
  progress,
  initial = 0.38,
  motion = true,
  inline = false,
  children,
  foreground,
  label,
  className = '',
  style,
  steer = true,
  scrub = steer ? 'right' : undefined,
  steps = 1,
  scrollDistance = 4,
  transport,
  onScrub,
  viewpoint,
}) {
  const root = useRef(null)
  const drag = useRef(null)
  const [position, set] = useState(initial)
  const [quiet, reduce] = useState(false)
  const [aim, point] = useState(centerAim)
  const controlled = Number.isFinite(progress)
  const pinned = mode === 'scroll' && !controlled && !inline
  const ambient = mode === 'background'
  const manual = !ambient && !pinned && !controlled
  const interactive = manual && motion && !quiet
  const running = motion && !quiet && !controlled && ambient
  const distance =
    Number.isFinite(scrollDistance) && scrollDistance > 0 ? scrollDistance : 4
  const phase = useRef(0)

  useEffect(() => {
    if (!pinned) set(initial)
    phase.current = 0
  }, [mode, pinned, initial])

  usePaint(() => {
    const media = window.matchMedia?.(
      '(prefers-reduced-motion: reduce), (forced-colors: active)',
    )
    const sync = () => reduce(!!media?.matches)
    media?.addEventListener('change', sync)
    sync()
    return () => media?.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    if (!pinned) return
    const node = root.current
    let frame
    function read() {
      frame = 0
      const rect = node.getBoundingClientRect()
      const pinnedFrame = node.firstElementChild
      const offset = parseFloat(getComputedStyle(pinnedFrame).top) || 0
      const travel = rect.height - pinnedFrame.offsetHeight
      set(fraction((offset - rect.top) / Math.max(1, travel)))
    }
    function request() {
      if (!frame) frame = requestAnimationFrame(read)
    }
    const resize = window.ResizeObserver && new ResizeObserver(request)
    resize?.observe(node)
    resize?.observe(node.firstElementChild)
    window.addEventListener('scroll', request, { passive: true, capture: true })
    window.addEventListener('resize', request)
    read()
    return () => {
      resize?.disconnect()
      window.removeEventListener('scroll', request, true)
      window.removeEventListener('resize', request)
      cancelAnimationFrame(frame)
    }
  }, [pinned])
  useEffect(() => {
    if (!running || !window.requestAnimationFrame) return
    let frame,
      last = 0,
      visible = !window.IntersectionObserver
    function tick(now) {
      if (!last || now - last >= 32) {
        if (last) {
          const dt = Math.min(100, now - last)
          phase.current += dt * 0.00032
          const center = Math.max(0.28, Math.min(0.72, initial))
          set(center + 0.28 * Math.sin(phase.current))
        }
        last = now
      }
      frame = requestAnimationFrame(tick)
    }
    function sync() {
      cancelAnimationFrame(frame)
      last = 0
      if (visible && !document.hidden) frame = requestAnimationFrame(tick)
    }
    const io =
      window.IntersectionObserver &&
      new IntersectionObserver(([e]) => {
        visible = e.isIntersecting
        sync()
      })
    io?.observe(root.current)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      io?.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [running, initial])
  const t = fraction(controlled ? progress : position)
  const percent = Math.round(100 * t) + '%'
  const p = (quiet || !motion) && pinned ? Math.round(t * steps) / steps : t

  // Steering and dragging share a single bounds read for the newest sample.
  const move = useRef({ frame: null })
  function cancelMove() {
    if (move.current.frame !== null) cancelAnimationFrame(move.current.frame)
    move.current.frame = null
  }
  usePaint(
    () => () => {
      cancelMove()
      drag.current = null
    },
    [interactive, scrub, steer],
  )
  function applyMove() {
    const sample = move.current
    sample.frame = null
    const { left, top, width, height } = sample.node.getBoundingClientRect()
    if (!width || !height) return
    if (steer)
      point([
        fraction((sample.x - left) / width),
        fraction((sample.y - top) / height),
      ])
    const start = drag.current
    if (!start) return
    const dx = (sample.x - start.x) / width
    const dy = (sample.y - start.y) / height
    const movement = start.touch
      ? dx
      : scrub === 'up'
        ? -dy
        : scrub === 'down'
          ? dy
          : dx
    // Dragging the scene advances roughly one chapter per frame width.
    // The keyboard-accessible slider still spans the entire sequence.
    set(fraction(start.t + (movement * 1.4) / steps))
  }
  function samplePointer(e) {
    if (!interactive || e.isPrimary === false) return
    if (
      !drag.current &&
      e.target.closest('input,button,a,textarea,select,[contenteditable]')
    )
      return
    if (e.type === 'pointerdown') {
      cancelMove()
      if (scrub && e.button === 0) {
        onScrub?.()
        e.currentTarget.setPointerCapture(e.pointerId)
        drag.current = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          t,
          // Reserve vertical swipes for native page scroll on touchscreens.
          touch: e.pointerType === 'touch',
        }
      }
      if (!steer) return
    }
    if (drag.current ? drag.current.id !== e.pointerId : !steer) return
    const sample = move.current
    sample.node = e.currentTarget
    sample.x = e.clientX
    sample.y = e.clientY
    if (e.type === 'pointerdown') applyMove()
    else if (sample.frame === null)
      sample.frame = requestAnimationFrame(applyMove)
  }
  function finishPointer(e) {
    if (drag.current?.id !== e.pointerId) return
    if (move.current.frame !== null) {
      cancelMove()
      if (e.type === 'pointerup') applyMove()
    }
    drag.current = null
  }
  return (
    <div
      ref={root}
      className={'fox-stage ' + className}
      data-mode={mode}
      data-pinned={pinned}
      style={
        pinned
          ? {
              '--fox-stage-travel':
                100 * steps * (quiet || !motion ? 1 : distance) + 'svh',
              ...style,
            }
          : style
      }
    >
      <div className="fox-stage__frame">
        <div
          className="fox-stage__art"
          data-progress={p.toFixed(4)}
          data-scrub={interactive ? scrub : undefined}
          onPointerMove={samplePointer}
          onPointerDown={samplePointer}
          onPointerUp={finishPointer}
          onPointerCancel={finishPointer}
          onLostPointerCapture={finishPointer}
          onPointerLeave={() => {
            if (drag.current) return
            cancelMove()
            if (steer && interactive) point(centerAim)
          }}
        >
          {children(
            p,
            viewpoint ?? (interactive ? aim : centerAim),
            quiet || !motion,
          )}
          {foreground != null && (
            <div className="fox-stage__foreground">{foreground}</div>
          )}
        </div>
        {manual && (
          <div className="fox-stage__controls">
            {transport?.({ position: t, seek: set, steps, interactive })}
            <input
              type="range"
              aria-label={label + ' progress'}
              aria-valuetext={percent}
              min="0"
              max="1000"
              step="1"
              value={Math.round(t * 1000)}
              onChange={(e) => {
                onScrub?.()
                set(e.target.valueAsNumber / 1000)
              }}
            />
            <span>{percent}</span>
          </div>
        )}
      </div>
    </div>
  )
}
