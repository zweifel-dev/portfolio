import { useRef, useState } from 'react'
import { useDrawable } from '../_shared/useDrawable.js'

const clamp = (x) => Math.max(0, Math.min(1, x))
const turn = 2 * Math.PI

// Resample the same frame through concentric apertures. Power increases
// through the glass shoulder, then stays constant across the reading area.
function refract(
  { ctx, width, height, snapshot, source },
  point,
  radius,
  strength,
  blur,
) {
  const selection = window.getSelection()
  if (
    !strength ||
    !radius ||
    source.querySelector(
      ':focus-visible, input:focus, textarea:focus, [contenteditable]:focus, :is(a,button,input,textarea,select,[tabindex]):hover',
    ) ||
    (!selection?.isCollapsed && selection?.containsNode(source, true))
  )
    return
  const ratio = width / source.offsetWidth
  const r = Math.min(Math.min(width, height) * 0.47, radius * ratio)
  if (r < 2) return
  const image = snapshot()
  const x = point.x * width,
    y = point.y * height
  ctx.save()
  ctx.translate(x, y)
  const shadow = ctx.createRadialGradient(
    0,
    r * 0.09,
    r * 0.82,
    0,
    r * 0.09,
    r * 1.28,
  )
  shadow.addColorStop(0, '#08082100')
  shadow.addColorStop(0.42, '#09072672')
  shadow.addColorStop(1, '#09062300')
  ctx.fillStyle = shadow
  ctx.fillRect(-1.3 * r, -1.3 * r, 2.6 * r, 2.7 * r)
  const power = Math.min(2, strength / 38)
  const steps = Math.min(40, Math.ceil(r * 0.25))
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const a = r * (1 - 0.25 * t)
    const zoom = 1 + power * (1 - (1 - t) ** 3)
    const crop = a / zoom
    ctx.save()
    ctx.beginPath()
    ctx.arc(0, 0, a, 0, turn)
    ctx.clip()
    if (i === 0 && blur)
      ctx.filter = 'blur(' + Math.min(6, blur * ratio) + 'px)'
    ctx.drawImage(
      image,
      x - crop,
      y - crop,
      2 * crop,
      2 * crop,
      -a,
      -a,
      2 * a,
      2 * a,
    )
    ctx.restore()
  }
  const rim = ctx.createRadialGradient(0, 0, r * 0.64, 0, 0, r)
  for (const [stop, color] of [
    [0, '#75fff900'],
    [0.55, '#81faff12'],
    [0.78, '#44127845'],
    [0.84, '#29eff660'],
    [0.92, '#fe84b077'],
    [0.97, '#fffedfa8'],
    [1, '#ffffff15'],
  ])
    rim.addColorStop(stop, color)
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, turn)
  ctx.fillStyle = rim
  ctx.fill()
  const glint = ctx.createRadialGradient(
    -0.42 * r,
    -0.66 * r,
    0,
    -0.42 * r,
    -0.66 * r,
    0.69 * r,
  )
  glint.addColorStop(0, '#ffffff55')
  glint.addColorStop(1, '#ffffff00')
  ctx.fillStyle = glint
  ctx.fill()
  ctx.strokeStyle = '#ffffffa8'
  ctx.lineWidth = ratio
  ctx.stroke()
  ctx.lineCap = 'round'
  for (const [start, end, weight] of [
    [-2.66, -1.84, 0.037],
    [-1.7, -1.61, 0.027],
    [0.28, 1.12, 0.018],
  ]) {
    ctx.beginPath()
    ctx.arc(0, 0, r * 0.915, start, end)
    ctx.lineWidth = weight * r
    ctx.strokeStyle = '#ffffffdd'
    ctx.stroke()
  }
  ctx.restore()
}

export function Magnifier({
  hostRef,
  Host,
  children,
  rendering,
  radius,
  strength,
  blur,
  motion,
  className,
  style,
  onKeyDown,
  onPointerMove,
  onPointerDown,
  ...props
}) {
  const point = useRef({ x: 0.5, y: 0.5 })
  const [active, setActive] = useState(false)
  const { content, invalidate } = useDrawable(
    rendering,
    (frame) => refract(frame, point.current, radius, strength, blur),
    setActive,
  )
  function place(x, y) {
    point.current = { x: clamp(x), y: clamp(y) }
    invalidate.current?.()
  }
  function move(event) {
    if (event.defaultPrevented || !invalidate.current || !strength || !radius)
      return
    if (
      event.type === 'pointermove' &&
      (!motion || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    )
      return
    const box = event.currentTarget.getBoundingClientRect()
    if (box.width && box.height)
      place(
        (event.clientX - box.left) / box.width,
        (event.clientY - box.top) / box.height,
      )
  }
  return (
    <Host
      ref={hostRef}
      data-variant="magnifier"
      className={['fox-glass-surface', className].filter(Boolean).join(' ')}
      style={style}
      role="group"
      aria-label="Magnifier"
      tabIndex={active && strength && radius ? 0 : undefined}
      {...props}
      onPointerDown={(e) => {
        onPointerDown?.(e)
        move(e)
      }}
      onPointerMove={(e) => {
        onPointerMove?.(e)
        move(e)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (
          e.defaultPrevented ||
          !strength ||
          !radius ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          e.target !== e.currentTarget ||
          !invalidate.current
        )
          return
        const { x, y } = point.current
        const target = {
          ArrowLeft: [x - 0.08, y],
          ArrowRight: [x + 0.08, y],
          ArrowUp: [x, y - 0.08],
          ArrowDown: [x, y + 0.08],
          Home: [0.5, 0.5],
        }[e.key]
        if (!target) return
        e.preventDefault()
        place(...target)
      }}
    >
      <div ref={content} className="fox-glass-surface__scene">
        {children}
      </div>
    </Host>
  )
}
