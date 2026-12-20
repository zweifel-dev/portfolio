import {
  forwardRef,
  useState,
  useRef,
  useId,
  useEffect,
  useLayoutEffect,
  useImperativeHandle,
} from 'react'
import './FlipCard.css'
const usePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect
const clamp = (v) => Math.max(-1, Math.min(1, v))
const preference = '(prefers-reduced-motion: reduce), (forced-colors: active)'

export const FlipCard = /* @__PURE__ */ forwardRef(function FlipCard(
  {
    front,
    back,
    flipped,
    defaultFlipped = false,
    onFlippedChange,
    frontLabel = 'Show front',
    backLabel = 'Show back',
    motion = true,
    duration = 620,
    className,
    style,
    disabled = false,
    ...props
  },
  ref,
) {
  const [local, set] = useState(Boolean(defaultFlipped))
  const shown = Boolean(flipped ?? local)
  const key = useRef(null),
    faces = useRef([]),
    grab = useRef(null),
    skip = useRef(false)
  const position = useRef(shown ? 1 : 0)
  const [turn, paint] = useState(position.current)
  const [dragging, hold] = useState(false)
  const id = useId()
  useImperativeHandle(ref, () => key.current, [])
  const cosine = Math.cos(turn * Math.PI)
  const visible = dragging || Math.abs(cosine) < 0.21 ? -1 : cosine < 0 ? 1 : 0
  function draw(value) {
    position.current = value
    paint(value)
  }
  usePaint(() => {
    for (const [i, node] of faces.current.entries()) {
      if (i !== visible && node.contains(node.ownerDocument.activeElement))
        key.current.focus({ preventScroll: true })
      node.toggleAttribute('inert', i !== visible)
    }
  }, [visible])
  usePaint(() => {
    if (dragging) return
    const from = position.current
    // Choose the nearest matching face on an unwrapped turn axis.
    const base = shown ? 1 : 0
    const goal = base + 2 * Math.round((from - base) / 2)
    const delta = goal - from
    const quiet = window.matchMedia?.(preference)
    const start = performance.now()
    const travel = duration * Math.max(0.27, Math.abs(delta))
    let frame,
      stopped = false
    function release() {
      stopped = true
      if (frame != null) cancelAnimationFrame(frame)
      quiet?.removeEventListener?.('change', finish)
      document.removeEventListener('visibilitychange', finish)
    }
    function finish() {
      release()
      draw(goal)
    }
    function tick(now) {
      if (stopped) return
      const t = Math.max(0, (now - start) / travel)
      if (t >= 1) return finish()
      const u = Math.min(1, t / 0.88)
      const overshoot =
        t < 0.88 ? 0 : 0.018 * Math.sin(((t - 0.88) * Math.PI) / 0.12) ** 2
      draw(from + delta * (u * u * (3 - 2 * u) + overshoot))
      frame = requestAnimationFrame(tick)
    }
    if (
      !motion ||
      !delta ||
      !Number.isFinite(duration) ||
      duration <= 0 ||
      quiet?.matches ||
      document.hidden ||
      !window.requestAnimationFrame
    ) {
      finish()
      return
    }
    quiet?.addEventListener?.('change', finish)
    document.addEventListener('visibilitychange', finish)
    frame = requestAnimationFrame(tick)
    return release
  }, [shown, dragging, motion, duration])
  function request(next) {
    if (next === shown || disabled) return
    if (flipped == null) set(next)
    onFlippedChange?.(next)
  }
  function cancel() {
    if (!grab.current) return
    grab.current = null
    hold(false)
    skip.current = true
  }
  usePaint(() => {
    if (disabled) cancel()
  }, [disabled])
  function move(event) {
    const g = grab.current
    if (!g || g.id !== event.pointerId) return
    const dx = event.clientX - g.x
    if (!g.moved && Math.abs(dx) < 5) return
    g.moved = true
    const offset = clamp(dx / (g.width * 0.74))
    if (motion && !window.matchMedia?.(preference).matches)
      draw(g.start + offset)
    return Math.abs(offset)
  }
  const arc = Math.sin(turn * Math.PI)
  return (
    <div
      className={['fox-turn', className].filter(Boolean).join(' ')}
      data-pulling={dragging}
      data-resting={!dragging && Math.abs(arc) < 0.000001}
      style={{
        ...style,
        '--angle': turn * 180 + 'deg',
        '--arc': arc,
        '--lift': Math.abs(arc),
      }}
    >
      <button
        type="button"
        {...props}
        ref={key}
        className="fox-turn__key"
        disabled={disabled}
        aria-label={shown ? frontLabel : backLabel}
        aria-controls={id}
        onPointerDown={(event) => {
          if (
            event.button > 0 ||
            event.isPrimary === false ||
            grab.current ||
            disabled
          )
            return
          skip.current = false
          grab.current = {
            x: event.clientX,
            id: event.pointerId,
            start: position.current,
            width: Math.max(
              1,
              event.currentTarget.getBoundingClientRect().width,
            ),
          }
          event.currentTarget.setPointerCapture?.(event.pointerId)
          hold(true)
        }}
        onPointerMove={move}
        onPointerUp={(event) => {
          if (event.pointerId !== grab.current?.id) return
          const distance = move(event)
          const moved = grab.current.moved
          grab.current = null
          hold(false)
          if (moved) {
            skip.current = true
            if (distance >= 0.4) request(!shown)
          }
        }}
        onPointerCancel={(event) => {
          if (event.pointerId === grab.current?.id) cancel()
        }}
        onLostPointerCapture={(event) => {
          if (event.pointerId === grab.current?.id) cancel()
        }}
        onClick={(event) => {
          if (skip.current && event.detail) {
            skip.current = false
            return
          }
          props.onClick?.(event)
          if (!event.defaultPrevented) request(!shown)
        }}
        onKeyDown={(event) => {
          props.onKeyDown?.(event)
          if (event.defaultPrevented) return
          if (event.key === 'Escape' && grab.current) {
            event.preventDefault()
            event.stopPropagation()
            cancel()
          } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault()
            request(event.key === 'ArrowRight')
          }
        }}
      >
        <svg
          viewBox="0 0 32 32"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 15A11 11 0 0 1 25 10L27 14M27 7V14H20M27 17A11 11 0 0 1 7 22L5 18M5 25V18H12" />
        </svg>
      </button>
      <div className="fox-turn__plate" id={id}>
        {[front, back].map((face, i) => (
          <div
            key={i}
            className="fox-turn__face"
            data-side={i ? 'back' : 'front'}
            aria-hidden={visible !== i}
            ref={(node) => {
              faces.current[i] = node
            }}
          >
            {face}
          </div>
        ))}
      </div>
    </div>
  )
})
