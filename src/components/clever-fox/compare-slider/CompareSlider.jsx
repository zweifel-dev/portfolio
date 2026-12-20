import {
  forwardRef,
  useRef,
  useState,
  useEffect,
  useId,
  useLayoutEffect,
} from 'react'
import './CompareSlider.css'
const clamp = (n) => Math.min(100, Math.max(0, n))
const usePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect
function useLag(target, motion) {
  const [end, set] = useState(target)
  const pose = useRef(target)
  usePaint(() => {
    const quiet = window.matchMedia?.(
      '(prefers-reduced-motion: reduce), (forced-colors: active)',
    )
    const start = performance.now(),
      from = pose.current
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
      pose.current = target
      set(target)
    }
    function tick(now) {
      if (stopped) return
      const t = Math.max(0, (now - start) / 365)
      if (t >= 1) return finish()
      pose.current = target + (from - target) * Math.cos(t * 5.6) * (1 - t) ** 3
      set(pose.current)
      frame = requestAnimationFrame(tick)
    }
    if (
      !motion ||
      from === target ||
      !window.requestAnimationFrame ||
      quiet?.matches ||
      document.hidden
    ) {
      finish()
      return
    }
    quiet?.addEventListener?.('change', finish)
    document.addEventListener('visibilitychange', finish)
    frame = requestAnimationFrame(tick)
    return release
  }, [target, motion])
  return motion ? clamp(end) : target
}
export const CompareSlider = /* @__PURE__ */ forwardRef(function CompareSlider(
  {
    before,
    after,
    beforeLabel = 'Before',
    afterLabel = 'After',
    label = 'Compare views',
    value,
    defaultValue = 50,
    onValueChange,
    motion = true,
    step = 1,
    className,
    style,
    ...props
  },
  ref,
) {
  const [local, set] = useState(defaultValue)
  const [grab, move] = useState(null)
  const drag = useRef(null)
  const id = useId()
  const x = Number.isFinite(value ?? local) ? clamp(value ?? local) : 50
  const y = grab ?? 50
  const trailing = useLag(x, motion)
  const end = x + Math.max(-14, Math.min(14, trailing - x))
  const part = (a, b) => a / 100 + ' ' + b / 100
  const seam =
    'M' +
    part(end, 0) +
    ' C' +
    part(end, y * 0.57) +
    ' ' +
    part(x, y * 0.46) +
    ' ' +
    part(x, y) +
    ' S' +
    part(end, y + (100 - y) * 0.43) +
    ' ' +
    part(end, 100)
  function select(next) {
    const n = clamp(next)
    if (n === x) return
    if (value == null) set(n)
    onValueChange?.(n)
  }
  function scrub(e) {
    const r = e.currentTarget.getBoundingClientRect()
    if (!r.width || !r.height) return
    move(Math.min(84, Math.max(16, (100 * (e.clientY - r.top)) / r.height)))
    select(Math.round((100 * (e.clientX - r.left)) / r.width))
  }
  function release(e) {
    if (drag.current !== e.pointerId) return
    drag.current = null
    move(null)
  }
  return (
    <div
      {...props}
      ref={ref}
      className={['fox-compare', className].filter(Boolean).join(' ')}
      data-motion={motion}
      data-grab={grab != null}
      role="slider"
      aria-label={label}
      tabIndex={0}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={x}
      aria-valuetext={
        beforeLabel + ' ' + x + '%, ' + afterLabel + ' ' + (100 - x) + '%'
      }
      style={{ ...style, '--split-x': x + 'cqw', '--grip': y + '%' }}
      onKeyDown={(e) => {
        props.onKeyDown?.(e)
        const n = Number.isFinite(step) && step > 0 ? step : 1
        const actions = {
          ArrowLeft: x - n,
          ArrowDown: x - n,
          ArrowRight: x + n,
          ArrowUp: x + n,
          Home: 0,
          End: 100,
          PageDown: x - 10,
          PageUp: x + 10,
        }
        if (!Object.hasOwn(actions, e.key) || e.defaultPrevented) return
        e.preventDefault()
        select(actions[e.key])
      }}
      onPointerDown={(e) => {
        props.onPointerDown?.(e)
        if (e.defaultPrevented || e.button > 0 || e.isPrimary === false) return
        drag.current = e.pointerId
        e.currentTarget.focus({ preventScroll: true })
        e.currentTarget.setPointerCapture?.(e.pointerId)
        scrub(e)
      }}
      onPointerMove={(e) => {
        props.onPointerMove?.(e)
        if (drag.current === e.pointerId) scrub(e)
      }}
      onPointerCancel={(e) => {
        release(e)
        props.onPointerCancel?.(e)
      }}
      onLostPointerCapture={(e) => {
        release(e)
        props.onLostPointerCapture?.(e)
      }}
      onPointerUp={(e) => {
        release(e)
        props.onPointerUp?.(e)
      }}
    >
      {[after, before].map((view, i) => (
        <div
          key={i}
          className="fox-compare__scene"
          aria-hidden="true"
          style={i ? { clipPath: 'url(#' + id + ')' } : undefined}
        >
          {typeof view === 'string' ? (
            <img alt="" src={view} draggable={false} />
          ) : (
            view
          )}
        </div>
      ))}
      <svg
        className="fox-compare__wire"
        aria-hidden="true"
        viewBox="0 0 1 1"
        preserveAspectRatio="none"
      >
        <defs>
          <clipPath id={id} clipPathUnits="objectBoundingBox">
            <path d={seam + ' L0 1L0 0Z'} />
          </clipPath>
        </defs>
        <path
          d={seam}
          fill="none"
          vectorEffect="non-scaling-stroke"
          stroke="#102f48"
          strokeWidth="5"
          opacity=".48"
        />
        <path
          d={seam}
          fill="none"
          vectorEffect="non-scaling-stroke"
          stroke="#cffcff"
          strokeWidth="2"
        />
      </svg>
      <div aria-hidden="true" className="fox-compare__legend">
        <span>{beforeLabel}</span>
        <span>{afterLabel}</span>
      </div>
      <span aria-hidden="true" className="fox-compare__grip">
        <svg viewBox="0 0 36 36">
          <path
            d="M13 13L8 18L13 23M23 13L28 18L23 23"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </div>
  )
})
