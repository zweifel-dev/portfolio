import { useRef, useEffect } from 'react'
import { mountWeave, patterns } from './WeavePatterns.js'
import './DotWeave.css'

const safe = (n, base, min, max) =>
  Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : base
function attach(host, layer) {
  const quiet = window.matchMedia?.(
    '(prefers-reduced-motion: reduce), (forced-colors: active)',
  )
  let frame = 0,
    last = 0,
    tx = 50,
    ty = 50,
    x = 50,
    y = 50,
    energy = 0,
    target = 0,
    release = 0
  function paint() {
    layer.style.setProperty('--loom-x', x + '%')
    layer.style.setProperty('--loom-y', y + '%')
    layer.style.setProperty('--loom-light', String(energy))
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame)
    frame = last = target = energy = release = 0
    host.dataset.moving = 'false'
    paint()
  }
  function tick(t) {
    const k = 1 - Math.exp(-Math.min(64, Math.max(0, t - last)) / 86)
    last = t
    x += (tx - x) * k
    y += (ty - y) * k
    if (t > release) target = 0
    energy += (target - energy) * (target ? k : k * 0.45)
    if (!target && energy < 0.003) {
      stop()
      return
    }
    paint()
    frame = requestAnimationFrame(tick)
  }
  function point(e) {
    if (document.hidden || quiet?.matches || !window.requestAnimationFrame)
      return
    const box = host.getBoundingClientRect()
    if (!box.width || !box.height) return
    const key = e.type === 'focusin' || (e.type === 'click' && !e.detail)
    const rect = key && e.target.getBoundingClientRect()
    tx =
      ((key ? rect.left + rect.width / 2 - box.left : e.clientX - box.left) *
        100) /
      box.width
    ty =
      ((key ? rect.top + rect.height / 2 - box.top : e.clientY - box.top) *
        100) /
      box.height
    const time = performance.now()
    if (!frame) {
      x = tx
      y = ty
      host.dataset.moving = 'true'
      last = time
      frame = requestAnimationFrame(tick)
    }
    target = 1
    release = time + 260
    if (e.type === 'click' || e.type === 'pointerdown') energy = 1.5
  }
  const names = ['pointermove', 'pointerdown', 'focusin', 'click']
  for (const name of names) host.addEventListener(name, point)
  document.addEventListener('visibilitychange', stop)
  quiet?.addEventListener?.('change', stop)
  return () => {
    for (const name of names) host.removeEventListener(name, point)
    document.removeEventListener('visibilitychange', stop)
    quiet?.removeEventListener?.('change', stop)
    stop()
  }
}
export function DotWeave({
  children,
  variant = 'dots',
  spacing = 16,
  radius = 1.4,
  contrast = 0.42,
  color = '#bcddff',
  mask = 'none',
  motion = true,
  paused = false,
  stripeWidth = 9,
  angle = -32,
  offsetX = 0,
  offsetY = 0,
  direction = 'horizontal',
  blockWidth = 48,
  blockHeight = 22,
  gap = 4,
  skew = 31,
  lineSpacing,
  stroke = 1,
  focusX = 0.5,
  focusY = 0.5,
  focusRadius = 152,
  softness = 0.68,
  reverse = false,
  fade = 1,
  className = '',
  ...props
}) {
  const ref = useRef(null),
    pattern = useRef(null)
  const engine = useRef(null)
  const rendered = Object.prototype.hasOwnProperty.call(patterns, variant)
  useEffect(() => {
    if (!rendered) return
    engine.current = mountWeave(ref.current, pattern.current, variant)
    return () => {
      engine.current?.dispose()
      engine.current = null
    }
  }, [rendered, variant])
  useEffect(() => {
    if (!rendered && motion && !paused)
      return attach(ref.current, pattern.current)
  }, [rendered, motion, paused])
  const pitch = safe(spacing, 16, 5, 120)
  const size = safe(radius, 1.4, 0.5, pitch * 0.42)
  const opacity = safe(contrast, 0.42, 0, 1)
  useEffect(() => {
    engine.current?.configure({
      motion,
      paused,
      opacity,
      values: {
        spacing: pitch,
        radius: size,
        stripeWidth: safe(stripeWidth, Math.min(9, pitch), 0.5, pitch),
        angle: safe(angle, -32, -360, 360),
        offsetX: safe(offsetX, 0, -4096, 4096),
        offsetY: safe(offsetY, 0, -4096, 4096),
        orientation:
          direction === 'vertical' ? 90 : direction === 'diagonal' ? 45 : 0,
        blockWidth: safe(blockWidth, 48, 12, 240),
        blockHeight: safe(blockHeight, 22, 8, 160),
        gap: safe(gap, 4, 0, 64),
        skew: safe(skew, 31, -68, 68),
        lineSpacing: safe(lineSpacing, pitch, 4, 160),
        stroke: safe(stroke, 1, 0.35, 12),
        focusX: safe(focusX, 0.5, 0, 1),
        focusY: safe(focusY, 0.5, 0, 1),
        focusRadius: safe(focusRadius, 152, 8, 4096),
        softness: safe(softness, 0.68, 0.01, 1),
        reverse: reverse ? 1 : 0,
        fade: safe(fade, 1, 0.05, 1),
      },
    })
  })
  return (
    <div {...props} ref={ref} className={'fox-dot-weave ' + className}>
      <div
        aria-hidden="true"
        ref={pattern}
        className="fox-dot-weave__texture"
        data-pattern={rendered ? variant : variant === 'grid' ? 'grid' : 'dots'}
        style={{
          '--loom-pitch': pitch + 'px',
          '--loom-dot': size + 'px',
          '--loom-opacity': opacity,
          color,
          maskImage: mask,
        }}
      >
        {rendered && <canvas aria-hidden="true" />}
      </div>
      {children}
    </div>
  )
}
