import { forwardRef, useRef, useEffect, useMemo } from 'react'
import './LetterReveal.css'

const clamp = (x) => Math.min(1, Math.max(0, x))
function split(text, unit) {
  if (!Intl.Segmenter) return null
  const granularity = unit === 'word' || unit === 'line' ? 'word' : 'grapheme'
  const groups = new Intl.Segmenter(undefined, { granularity })
  return text
    .split(/(\s+)/u)
    .map((token) =>
      token.trim()
        ? Array.from(groups.segment(token), (part) => part.segment)
        : token,
    )
}

export const LetterReveal = /* @__PURE__ */ forwardRef(function LetterReveal(
  {
    children = '',
    variant = 'arc',
    unit = variant === 'dia'
      ? 'line'
      : variant === 'generate' || variant === 'blur'
        ? 'word'
        : 'grapheme',
    duration = variant === 'dia' ? 770 : variant === 'blur' ? 840 : 610,
    delay = 0,
    stagger = variant === 'dia'
      ? 228
      : variant === 'generate'
        ? 122
        : variant === 'blur'
          ? 137
          : 48,
    progress,
    paused = false,
    replay = 0,
    motion = true,
    as: Host = 'span',
    className,
    ...props
  },
  ref,
) {
  if (typeof children !== 'string')
    throw new TypeError('LetterReveal expects a string.')
  if (
    ![duration, delay, stagger].every(Number.isFinite) ||
    duration <= 0 ||
    delay < 0 ||
    stagger < 0
  )
    throw new RangeError(
      'Expected a positive duration and nonnegative timing values.',
    )
  const groups = useMemo(() => split(children, unit), [children, unit])
  const surface = useRef(null)
  const elapsed = useRef(0)
  useEffect(() => {
    elapsed.current = 0
  }, [replay, groups, variant])
  useEffect(() => {
    if (!groups) return
    const node = surface.current
    const cells = Array.from(node.querySelectorAll('.fox-letter-reveal__cell'))
    const query = window.matchMedia?.(
      '(prefers-reduced-motion: reduce), (forced-colors: active)',
    )
    const waitForEntry =
      variant === 'blur' &&
      !Number.isFinite(progress) &&
      motion &&
      typeof window.IntersectionObserver === 'function'
    let inView = !waitForEntry
    let frame = 0,
      last = 0,
      indices = [],
      total = 0
    function draw() {
      cells.forEach((cell, i) => {
        const p = clamp(
          (elapsed.current - delay - indices[i] * stagger) / duration,
        )
        const coast = 1 - Math.pow(1 - p, 3)
        const tilt = (1 - coast) * 87
        const rise = (1 - coast) * 0.95 - Math.sin(p * Math.PI) * 0.065
        const flash = Math.sin(p * Math.PI)
        const glyph = cell.firstElementChild
        if (variant === 'blur') {
          const focus = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2
          const radius = (1 - focus) * 0.39
          glyph.style.filter =
            p === 1
              ? 'none'
              : 'blur(' + radius + 'em) brightness(' + (1 + flash * 0.32) + ')'
          glyph.style.opacity = clamp(0.08 + coast * 0.92)
          glyph.style.transform =
            p === 1
              ? 'none'
              : 'scale(' + (1 + 0.095 * (1 - focus) - 0.025 * flash) + ')'
          glyph.style.setProperty('--foil', flash)
          glyph.style.removeProperty('--focus-edge')
          return
        }
        if (variant === 'dia') {
          const focus = p * p * (3 - 2 * p)
          const altitude = (1 - coast) * 0.55 - 0.065 * Math.sin(Math.PI * p)
          glyph.style.filter =
            p === 1 ? 'none' : 'blur(' + 0.29 * (1 - focus) + 'em)'
          glyph.style.transform =
            p === 1
              ? 'none'
              : 'perspective(7em) translate3d(0,' +
                altitude +
                'em,' +
                0.065 * flash +
                'em) rotateX(' +
                (1 - coast) * 19 +
                'deg)'
          glyph.style.opacity = clamp(coast * 1.12)
          glyph.style.setProperty('--foil', flash)
          glyph.style.removeProperty('--focus-edge')
          return
        }
        if (variant === 'generate') {
          const haze = (1 - p) ** 2
          glyph.style.filter = p === 1 ? 'none' : 'blur(' + haze * 0.34 + 'em)'
          glyph.style.transform =
            p === 1
              ? 'none'
              : 'translateX(' +
                -haze * 0.17 +
                'em) scale(' +
                (1 + 0.065 * haze) +
                ')'
          glyph.style.opacity = clamp(p * 2.7)
          glyph.style.setProperty('--foil', flash)
          glyph.style.setProperty('--focus-edge', -26 + 152 * p + '%')
          return
        }
        glyph.style.removeProperty('filter')
        glyph.style.removeProperty('--focus-edge')
        glyph.style.transform =
          p === 1
            ? 'none'
            : 'perspective(4em) translate3d(' +
              (coast - 1) * 0.21 +
              'em,' +
              rise +
              'em,' +
              0.28 * flash +
              'em) rotateX(' +
              tilt +
              'deg) rotateZ(' +
              -7 * (1 - coast) +
              'deg)'
        glyph.style.opacity = clamp(p * 3.5)
        glyph.style.setProperty('--foil', flash)
      })
      if (variant !== 'arc')
        node.dataset.progress = String(clamp(elapsed.current / total))
      node.dataset.phase =
        elapsed.current >= total
          ? 'complete'
          : !inView
            ? 'waiting'
            : paused || Number.isFinite(progress)
              ? 'paused'
              : 'playing'
    }
    function tick(time) {
      frame = 0
      elapsed.current = Math.min(
        total,
        elapsed.current + Math.max(0, time - last),
      )
      last = time
      draw()
      if (elapsed.current < total) frame = requestAnimationFrame(tick)
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      let top = -Infinity,
        line = -1
      indices = cells.map((cell, i) => {
        if (unit !== 'line') return i
        // Measure stationary wrappers, never their animated children.
        const next = cell.getBoundingClientRect().top
        if (Math.abs(next - top) > 1) {
          top = next
          line++
        }
        return line
      })
      total = delay + duration + (indices.at(-1) ?? 0) * stagger
      const still = !motion || query?.matches || !window.requestAnimationFrame
      if (still) elapsed.current = total
      else if (Number.isFinite(progress))
        elapsed.current = clamp(progress) * total
      draw()
      if (
        inView &&
        !document.hidden &&
        !paused &&
        !Number.isFinite(progress) &&
        elapsed.current < total
      ) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    const resize =
      unit === 'line' &&
      typeof ResizeObserver !== 'undefined' &&
      new ResizeObserver(sync)
    if (resize) resize.observe(node)
    const intersection =
      waitForEntry &&
      new window.IntersectionObserver((entries) => {
        const visible = entries.at(-1)?.isIntersecting ?? false
        if (visible !== inView) {
          inView = visible
          sync()
        }
      })
    if (intersection) intersection.observe(node)
    sync()
    document.addEventListener('visibilitychange', sync)
    query?.addEventListener?.('change', sync)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', sync)
      query?.removeEventListener?.('change', sync)
      resize && resize.disconnect()
      intersection && intersection.disconnect()
    }
  }, [
    groups,
    unit,
    variant,
    duration,
    delay,
    stagger,
    paused,
    progress,
    motion,
    replay,
    Host,
  ])
  return (
    <Host
      {...props}
      ref={ref}
      data-variant={variant}
      className={['fox-letter-reveal', className].filter(Boolean).join(' ')}
    >
      <span className={groups ? 'fox-letter-reveal__source' : undefined}>
        {children}
      </span>
      {groups && (
        <span
          ref={surface}
          aria-hidden="true"
          className="fox-letter-reveal__surface"
        >
          {groups.map((group, i) =>
            typeof group === 'string' ? (
              group
            ) : (
              <span className="fox-letter-reveal__word" key={i}>
                {group.map((part, j) => (
                  <span className="fox-letter-reveal__cell" key={j}>
                    <span>{part}</span>
                  </span>
                ))}
              </span>
            ),
          )}
        </span>
      )}
    </Host>
  )
})
