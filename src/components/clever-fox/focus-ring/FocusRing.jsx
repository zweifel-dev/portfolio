import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from 'react'
import './FocusRing.css'

const usePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect

// Start at the top midpoint. Each successive edge midpoint is exactly
// one quarter of the perimeter, regardless of the control's aspect ratio.
function contour(width, height, radius) {
  const inset = Math.min(2.5, width / 4, height / 4)
  const a = inset,
    b = width - inset,
    c = height - inset
  const r = Math.max(0, Math.min(radius - inset, (b - a) / 2, (c - a) / 2))
  const bend = 'A' + r + ' ' + r + ' 0 0 1 '
  return (
    'M' +
    width / 2 +
    ' ' +
    a +
    'H' +
    (b - r) +
    bend +
    b +
    ' ' +
    (a + r) +
    'V' +
    (c - r) +
    bend +
    (b - r) +
    ' ' +
    c +
    'H' +
    (a + r) +
    bend +
    a +
    ' ' +
    (c - r) +
    'V' +
    (a + r) +
    bend +
    (a + r) +
    ' ' +
    a +
    'Z'
  )
}

function follow(root, ring, always) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  let active = null,
    surface = null,
    last = null,
    backwards = false,
    frame = 0
  const resize =
    typeof ResizeObserver === 'function'
      ? new ResizeObserver(() => place(false))
      : null
  const changes =
    typeof MutationObserver === 'function'
      ? new MutationObserver((records) => {
          if (records.some((record) => !ring.contains(record.target)))
            place(false)
        })
      : null
  function hide() {
    active = surface = null
    resize?.disconnect()
    changes?.disconnect()
    ring.removeAttribute('data-active')
  }
  function place(entering) {
    if (!active) return
    if (!root.contains(active) || !root.contains(surface)) {
      hide()
      return
    }
    const parent = root.getBoundingClientRect()
    const box = surface.getBoundingClientRect()
    const scaleX = parent.width / root.offsetWidth || 1
    const scaleY = parent.height / root.offsetHeight || 1
    const width = box.width / scaleX,
      height = box.height / scaleY
    const x =
      (box.left - parent.left) / scaleX - root.clientLeft + root.scrollLeft
    const y = (box.top - parent.top) / scaleY - root.clientTop + root.scrollTop
    const radius = win.getComputedStyle(surface).borderTopLeftRadius
    const curve =
      (parseFloat(radius) || 0) *
      (radius.endsWith('%') ? Math.min(width, height) / 100 : 1)
    const bounds = { x: box.left + box.width / 2, y: box.top + box.height / 2 }
    if (entering) {
      const dx = last ? bounds.x - last.x : 0
      const dy = last ? bounds.y - last.y : 0
      const edge =
        Math.abs(dx) > Math.abs(dy)
          ? dx > 0
            ? 3
            : 1
          : dy === 0
            ? backwards
              ? 2
              : 0
            : dy > 0
              ? 0
              : 2
      ring.dataset.edge = ['top', 'right', 'bottom', 'left'][edge]
      // Match both endpoints' units so Chromium interpolates the dash
      // continuously instead of treating a calculated endpoint as discrete.
      const start = -edge / 4
      ring.style.setProperty('--fox-ring-start', String(start))
      ring.style.setProperty('--fox-ring-forward', String(start - 0.5))
      ring.style.setProperty('--fox-ring-backward', String(start + 0.5))
    }
    last = bounds
    ring.style.left = x + 'px'
    ring.style.top = y + 'px'
    ring.style.width = width + 'px'
    ring.style.height = height + 'px'
    ring.style.borderRadius = radius
    const d = contour(width, height, curve)
    for (const path of ring.querySelectorAll('path')) path.setAttribute('d', d)
    ring.dataset.active = 'true'
  }
  function focus() {
    const target = doc.activeElement
    if (
      !target ||
      target === root ||
      !root.contains(target) ||
      target.closest('.fox-focus-ring') !== root ||
      (!always && !target.matches(':focus-visible'))
    ) {
      hide()
      return
    }
    if (active === target) {
      place(false)
      return
    }
    hide()
    active = target
    const owner = target.closest('[data-focus-ring-target]')
    surface = owner && root.contains(owner) ? owner : target
    place(true)
    resize?.observe(root)
    resize?.observe(surface)
    changes?.observe(root, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'disabled'],
    })
  }
  function refresh() {
    place(false)
  }
  function key(e) {
    if (e.key === 'Tab') backwards = e.shiftKey
    if (
      !active &&
      root.contains(e.target) &&
      !frame &&
      win.requestAnimationFrame
    ) {
      frame = win.requestAnimationFrame(() => {
        frame = 0
        focus()
      })
    }
  }
  root.addEventListener('focusin', focus)
  root.addEventListener('focusout', hide)
  root.addEventListener('transitionend', refresh, true)
  root.addEventListener('animationend', refresh, true)
  doc.addEventListener('keydown', key, true)
  doc.addEventListener('scroll', refresh, true)
  win.addEventListener('resize', refresh)
  focus()
  return () => {
    hide()
    if (frame) win.cancelAnimationFrame(frame)
    root.removeEventListener('focusin', focus)
    root.removeEventListener('focusout', hide)
    root.removeEventListener('transitionend', refresh, true)
    root.removeEventListener('animationend', refresh, true)
    doc.removeEventListener('keydown', key, true)
    doc.removeEventListener('scroll', refresh, true)
    win.removeEventListener('resize', refresh)
  }
}

export const FocusRing = /* @__PURE__ */ forwardRef(function FocusRing(
  {
    as: Tag = 'div',
    always = false,
    motion = true,
    className,
    children,
    ...props
  },
  ref,
) {
  const root = useRef(null),
    ring = useRef(null)
  useImperativeHandle(ref, () => root.current, [Tag])
  usePaint(() => follow(root.current, ring.current, always), [Tag, always])
  return (
    <Tag
      {...props}
      ref={root}
      className={['fox-focus-ring', className].filter(Boolean).join(' ')}
    >
      {children}
      <span
        ref={ring}
        aria-hidden="true"
        data-motion={motion ? 'auto' : 'off'}
        className="fox-focus-ring__frame"
      >
        <svg width="100%" height="100%" focusable="false">
          <path pathLength="1" />
          <path pathLength="1" />
        </svg>
      </span>
    </Tag>
  )
})
