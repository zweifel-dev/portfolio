import { forwardRef, useId, useEffect, useRef } from 'react'
import { Magnifier } from './Magnifier.jsx'
import './GlassSurface.css'
const clamp = (n, l, h) => Math.min(h, Math.max(l, n))

// Encode inward normals in red and green. Only the curved shoulder
// displaces light. The scene itself never enters the canvas.
function texture(width, height, radius) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 480 / Math.max(width, height))
  const w = (canvas.width = Math.max(1, Math.round(width * scale)))
  const h = (canvas.height = Math.max(1, Math.round(height * scale)))
  const ctx = canvas.getContext('2d')
  if (!ctx?.createImageData) return null
  const image = ctx.createImageData(w, h)
  const r = clamp(radius * scale, 0, Math.min(w, h) / 2)
  const lip = Math.min(w * 0.29, h * 0.29, 32 * scale)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = i + 0.5,
        y = j + 0.5,
        k = (j * w + i) * 4
      let dx = clamp(x, r, w - r) - x,
        dy = clamp(y, r, h - r) - y
      const n = Math.hypot(dx, dy)
      let d = r - n
      if (n) {
        dx /= n
        dy /= n
      } else {
        d = Math.min(x, y, w - x, h - y)
        dx = d === x ? 1 : d === w - x ? -1 : 0
        dy = d === y ? 1 : d === h - y ? -1 : 0
      }
      const bend = Math.max(0, 1 - Math.max(0, d) / lip) ** 1.85
      image.data[k] = 128 + 126 * dx * bend
      image.data[k + 1] = 128 + 126 * dy * bend
      image.data[k + 2] = 128
      image.data[k + 3] = 255
    }
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL()
}

function glass(plane, filter, id, radius, strength, blur, motion) {
  const host = plane.parentElement
  const media = window.matchMedia?.(
    '(prefers-reduced-motion: reduce), (forced-colors: active)',
  )
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    frame = 0,
    last = 0,
    disposed = false
  const source = filter.querySelector('feImage')
  const map = filter.querySelector('feDisplacementMap')
  function measure() {
    if (disposed) return
    const w = plane.offsetWidth,
      h = plane.offsetHeight
    const url = 'url(#' + id + ')'
    plane.dataset.optics = 'blur'
    plane.style.setProperty(
      '--glass-optics',
      'blur(' + blur + 'px) saturate(1.24)',
    )
    if (
      !strength ||
      !w ||
      !h ||
      !window.CSS?.supports?.('backdrop-filter', url)
    )
      return
    const data = texture(w, h, radius)
    if (!data) return
    source.setAttribute('width', w)
    source.setAttribute('height', h)
    source.setAttribute('href', data)
    map.setAttribute('scale', strength * 2)
    plane.style.setProperty(
      '--glass-optics',
      'blur(' + blur + 'px) saturate(1.24) ' + url,
    )
    plane.dataset.optics = 'refract'
  }
  function paint() {
    plane.style.setProperty('--glass-x', 50 + 40 * x + '%')
    plane.style.setProperty('--glass-y', 50 + 40 * y + '%')
    plane.style.setProperty('--glass-roll', x * 6 + 'deg')
    plane.style.setProperty('--glass-light', 135 + x * 63 - y * 29 + 'deg')
  }
  function tick(time) {
    frame = 0
    const k = 1 - Math.exp(-Math.min(64, last ? time - last : 16) / 83)
    last = time
    x += (tx - x) * k
    y += (ty - y) * k
    if (Math.hypot(x - tx, y - ty) > 0.002) frame = requestAnimationFrame(tick)
    else {
      x = tx
      y = ty
      last = 0
    }
    paint()
  }
  function reset() {
    if (frame) cancelAnimationFrame(frame)
    frame = last = 0
    x = tx = y = ty = 0
    paint()
  }
  function move(e) {
    if (
      !motion ||
      media?.matches ||
      document.hidden ||
      !window.requestAnimationFrame
    )
      return
    const box = host.getBoundingClientRect()
    if (!box.width || !box.height) return
    if (e.type === 'pointermove' || e.type === 'pointerdown') {
      tx = clamp(((e.clientX - box.left) * 2) / box.width - 1, -1, 1)
      ty = clamp(((e.clientY - box.top) * 2) / box.height - 1, -1, 1)
    } else {
      tx = ty = 0
    }
    if (!frame) frame = requestAnimationFrame(tick)
  }
  const resize =
    typeof ResizeObserver !== 'undefined' && new ResizeObserver(measure)
  if (resize) resize.observe(plane)
  else window.addEventListener('resize', measure)
  const gestures = [
    'pointermove',
    'pointerdown',
    'pointerleave',
    'pointercancel',
  ]
  for (const name of gestures) host.addEventListener(name, move)
  media?.addEventListener?.('change', reset)
  document.addEventListener('visibilitychange', reset)
  measure()
  paint()
  return () => {
    disposed = true
    if (frame) cancelAnimationFrame(frame)
    for (const name of gestures) host.removeEventListener(name, move)
    window.removeEventListener('resize', measure)
    document.removeEventListener('visibilitychange', reset)
    media?.removeEventListener?.('change', reset)
    resize && resize.disconnect()
  }
}
// A lens travels inside its positioned parent. Its target lives in
// normalized scene coordinates so resize and shape edits preserve the aim.
function travel(host, motion) {
  const stage = host.parentElement
  if (!stage) return
  let x = 0.5,
    y = 0.5,
    tx = x,
    ty = y,
    vx = 0,
    vy = 0,
    frame = 0,
    last = 0
  const query = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  function paint() {
    const w = stage.clientWidth,
      h = stage.clientHeight
    const dx = Math.max(0, (w - host.offsetWidth) / 2),
      dy = Math.max(0, (h - host.offsetHeight) / 2)
    host.style.transform =
      'translate3d(' +
      clamp((x - 0.5) * w, -dx, dx) +
      'px,' +
      clamp((y - 0.5) * h, -dy, dy) +
      'px,0)'
  }
  function tick(now) {
    frame = 0
    const dt = Math.min(48, last ? now - last : 16) / 4000
    last = now
    for (let i = 0; i < 4; i++) {
      vx += ((tx - x) * 195 - vx * 24) * dt
      vy += ((ty - y) * 195 - vy * 24) * dt
      x += vx * dt
      y += vy * dt
    }
    if (Math.hypot(tx - x, ty - y, vx, vy) > 0.003)
      frame = requestAnimationFrame(tick)
    else {
      x = tx
      y = ty
      vx = vy = last = 0
    }
    paint()
  }
  function sync() {
    if (
      !motion ||
      query?.matches ||
      document.hidden ||
      !window.requestAnimationFrame
    ) {
      if (frame) cancelAnimationFrame(frame)
      frame = last = vx = vy = 0
      x = tx
      y = ty
      paint()
    } else if (!frame) frame = requestAnimationFrame(tick)
  }
  function point(e) {
    if (
      e.isPrimary === false ||
      (e.target.closest('input,button,a') && !host.contains(e.target))
    )
      return
    const r = stage.getBoundingClientRect()
    if (!r.width || !r.height) return
    tx = clamp((e.clientX - r.left) / r.width, 0, 1)
    ty = clamp((e.clientY - r.top) / r.height, 0, 1)
    sync()
  }
  function key(e) {
    const pair = {
      ArrowLeft: [tx - 0.13, ty],
      ArrowRight: [tx + 0.13, ty],
      ArrowUp: [tx, ty - 0.13],
      ArrowDown: [tx, ty + 0.13],
      Home: [0.5, 0.5],
    }[e.key]
    if (!pair) return
    e.preventDefault()
    tx = clamp(pair[0], 0, 1)
    ty = clamp(pair[1], 0, 1)
    sync()
  }
  const resize =
    typeof ResizeObserver !== 'undefined' && new ResizeObserver(paint)
  if (resize) {
    resize.observe(stage)
    resize.observe(host)
  }
  host.addEventListener('keydown', key)
  stage.addEventListener('pointermove', point)
  stage.addEventListener('pointerdown', point)
  document.addEventListener('visibilitychange', sync)
  query?.addEventListener?.('change', sync)
  paint()
  return () => {
    if (frame) cancelAnimationFrame(frame)
    resize && resize.disconnect()
    host.removeEventListener('keydown', key)
    stage.removeEventListener('pointermove', point)
    stage.removeEventListener('pointerdown', point)
    document.removeEventListener('visibilitychange', sync)
    query?.removeEventListener?.('change', sync)
  }
}
export const GlassSurface = /* @__PURE__ */ forwardRef(function GlassSurface(
  {
    children,
    variant = 'panel',
    rendering = 'auto',
    as: Host = variant === 'icon' ? 'button' : 'div',
    radius = variant === 'magnifier' ? 98 : variant === 'icon' ? 22 : 32,
    strength = variant === 'icon' ? 13 : 23,
    blur = 1.5,
    motion = true,
    className,
    style,
    ...props
  },
  ref,
) {
  if (![radius, strength, blur].every((n) => Number.isFinite(n) && n >= 0))
    throw new RangeError('GlassSurface expects nonnegative optical settings.')
  const id = 'fox-glass-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const filter = useRef(null),
    plane = useRef(null)
  useEffect(() => {
    if (variant !== 'magnifier')
      return glass(
        plane.current,
        filter.current,
        id,
        radius,
        strength,
        blur,
        motion,
      )
  }, [Host, variant, id, radius, strength, blur, motion])
  useEffect(() => {
    if (variant === 'lens') return travel(plane.current.parentElement, motion)
  }, [variant, motion, Host])
  if (variant === 'magnifier')
    return (
      <Magnifier
        key={typeof Host === 'string' ? Host : undefined}
        hostRef={ref}
        Host={Host}
        rendering={rendering}
        radius={radius}
        strength={strength}
        blur={blur}
        motion={motion}
        className={className}
        style={style}
        {...props}
      >
        {children}
      </Magnifier>
    )
  return (
    <Host
      data-motion={motion}
      data-variant={variant}
      tabIndex={variant === 'lens' ? 0 : undefined}
      type={Host === 'button' ? 'button' : undefined}
      {...props}
      ref={ref}
      className={['fox-glass-surface', className].filter(Boolean).join(' ')}
      style={{ ...style, borderRadius: radius }}
    >
      <svg
        aria-hidden="true"
        className="fox-glass-surface__defs"
        width="0"
        height="0"
        focusable="false"
      >
        <defs>
          <filter
            id={id}
            ref={filter}
            x="0"
            y="0"
            width="100%"
            height="100%"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              x="0"
              y="0"
              width="100%"
              height="100%"
              preserveAspectRatio="none"
              result="surfaceMap"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="surfaceMap"
              xChannelSelector="R"
              yChannelSelector="G"
              scale={strength * 2}
            />
          </filter>
        </defs>
      </svg>
      <span
        className="fox-glass-surface__plane"
        ref={plane}
        style={{
          backdropFilter: 'var(--glass-optics,blur(8px))',
          WebkitBackdropFilter: 'var(--glass-optics,blur(8px))',
        }}
        aria-hidden="true"
      />
      <span className="fox-glass-surface__content">{children}</span>
    </Host>
  )
})
