import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useId,
} from 'react'
import './PillNav.css'

const usePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect

const rates = [7.5, 9.2, 11.1, 14.2, 17, 21, 26]

function Pool() {
  const id = useId()
  return (
    <svg
      className="fox-pill-nav__pool"
      width="100%"
      height="100%"
      aria-hidden="true"
    >
      <defs>
        <filter
          id={id + '-blend'}
          x="-50%"
          y="-80%"
          width="200%"
          height="260%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="3.5" />
          <feColorMatrix
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
          />
        </filter>
        <linearGradient id={id + '-tint'} x2="0%" y2="100%">
          <stop stopColor="#e1fbff" />
          <stop offset=".25" stopColor="#8de4ff" />
          <stop offset=".72" stopColor="#87adff" />
          <stop offset=".94" stopColor="#b497fe" />
          <stop offset="1" stopColor="#e7dfff" />
        </linearGradient>
        <mask
          id={id + '-mask'}
          maskUnits="userSpaceOnUse"
          width="100%"
          height="100%"
        >
          <g fill="white" filter={'url(#' + id + '-blend)'}>
            <rect className="fox-pill-nav__mass" rx="21" y="7" height="42" />
            {rates.map((rate) => (
              <circle className="fox-pill-nav__drop" key={rate} />
            ))}
          </g>
        </mask>
      </defs>
      <rect
        width="100%"
        height="100%"
        fill={'url(#' + id + '-tint)'}
        mask={'url(#' + id + '-mask)'}
      />
    </svg>
  )
}

// Each satellite retains its own velocity. A common alpha threshold gives
// their silhouettes a neck as they pull apart or join the destination.
function fluid(track) {
  const pool = track.querySelector('.fox-pill-nav__pool')
  if (!pool) return null
  const mass = pool.querySelector('.fox-pill-nav__mass')
  const drops = Array.from(
    pool.querySelectorAll('.fox-pill-nav__drop'),
    (node) => ({ node, x: 0, v: 0 }),
  )
  return (body, target, dt) => {
    pool.style.visibility = target ? 'visible' : 'hidden'
    if (!target) return 0
    const energy = Math.min(1, Math.abs(body.speed) / 460)
    const width = body.w * (1 - 0.51 * energy)
    mass.setAttribute('x', body.x - width / 2)
    mass.setAttribute('width', width)
    mass.setAttribute('height', 42 - 11 * energy)
    mass.setAttribute('y', 7 + 5.5 * energy)
    let remaining = 0
    drops.forEach((point, i) => {
      const rate = rates[i]
      const error = point.x - target.x
      const impulse = point.v + rate * error
      const decay = Math.exp(-rate * dt)
      point.x =
        dt != null ? target.x + (error + impulse * dt) * decay : target.x
      point.v = dt != null ? (point.v - rate * impulse * dt) * decay : 0
      remaining = Math.max(remaining, Math.abs(point.x - target.x))
      const lift = Math.min(1, Math.abs(point.v) / 285)
      const y = 28 + lift * [13, -11, 6, -4, 11, -14, 6][i]
      point.node.setAttribute('cx', point.x)
      point.node.setAttribute('cy', y)
      point.node.setAttribute('r', [7, 10, 13, 11, 8, 6, 9][i])
    })
    return remaining
  }
}

// Keep the marker in track coordinates, including when the window scrolls.
// Its position and velocity survive retargets and asynchronous font changes.
function mount(track) {
  const win = track.ownerDocument.defaultView
  const marker = track.querySelector('.fox-pill-nav__marker')
  const quiet = win.matchMedia?.(
    '(prefers-reduced-motion: reduce), (forced-colors: active)',
  )
  let goal, current, frame, last
  const liquid = fluid(track)
  function paint() {
    const { x, w, speed } = current
    const lean = Math.max(-1, Math.min(1, speed / 820))
    marker.style.width = w + 'px'
    marker.style.transform = 'translate3d(' + (x - w / 2) + 'px,0,0)'
    marker.style.setProperty('--bank', -lean * 26 + 'deg')
    marker.style.setProperty('--glint', 50 + lean * 42 + '%')
    marker.style.setProperty('--bearing', 50 - lean * 31 + '%')
  }
  function settle() {
    if (frame != null) win.cancelAnimationFrame(frame)
    frame = null
    track.removeAttribute('data-moving')
    current = goal && { ...goal, speed: 0 }
    if (current) paint()
    liquid?.(current, goal, null)
  }
  function step(now) {
    const dt = Math.min(0.064, Math.max(0, now - last) / 1000)
    last = now
    const deviation = current.x - goal.x
    const rate = 13
    const impulse = current.speed + rate * deviation
    const decay = Math.exp(-rate * dt)
    current.x = goal.x + (deviation + dt * impulse) * decay
    current.speed = (current.speed - dt * impulse * rate) * decay
    current.w += (goal.w - current.w) * (1 - Math.exp(-13 * dt))
    const gap = liquid?.(current, goal, dt) || 0
    if (
      gap < 0.25 &&
      Math.abs(current.x - goal.x) +
        Math.abs(current.w - goal.w) +
        Math.abs(current.speed) * 0.05 <
        0.12
    ) {
      settle()
      return
    }
    paint()
    frame = win.requestAnimationFrame(step)
  }
  function align() {
    const link = track.querySelector('[aria-current=page]')
    marker.hidden = !link
    if (!link) {
      goal = null
      settle()
      return
    }
    const box = link.getBoundingClientRect(),
      base = track.getBoundingClientRect()
    const width = box.width,
      x = box.left - base.left + width / 2
    const changed = !goal || goal.x !== x || goal.w !== width
    goal = { x, w: width }
    if (changed) {
      const view = track.parentElement
      const bounds = view.getBoundingClientRect()
      if (box.left < bounds.left) view.scrollLeft += box.left - bounds.left - 5
      else if (box.right > bounds.right)
        view.scrollLeft += box.right - bounds.right + 5
    }
    if (
      !current ||
      track.dataset.motion === 'off' ||
      quiet?.matches ||
      !win.requestAnimationFrame ||
      document.hidden
    ) {
      settle()
      return
    }
    if (!changed || frame != null) return
    last = win.performance.now()
    track.setAttribute('data-moving', '')
    frame = win.requestAnimationFrame(step)
  }
  const resize = win.ResizeObserver && new win.ResizeObserver(align)
  win.addEventListener('resize', align)
  quiet?.addEventListener?.('change', settle)
  document.addEventListener('visibilitychange', settle)
  return {
    measure() {
      resize?.disconnect()
      resize?.observe(track)
      track.querySelectorAll('a').forEach((link) => resize?.observe(link))
      align()
    },
    stop() {
      resize?.disconnect()
      win.removeEventListener('resize', align)
      quiet?.removeEventListener?.('change', settle)
      document.removeEventListener('visibilitychange', settle)
      settle()
    },
  }
}

export const PillNav = /* @__PURE__ */ forwardRef(function PillNav(
  {
    label = 'Navigation',
    items = [],
    active,
    defaultActive,
    onNavigate,
    motion = true,
    gooey = false,
    dir,
    className,
  },
  ref,
) {
  const [local, setLocal] = useState(defaultActive)
  const value = active === undefined ? local : active
  const selected =
    items.find((item) => item.value === value) ??
    (active === undefined ? items[0] : undefined)
  const track = useRef(null),
    drive = useRef(null)
  usePaint(() => {
    drive.current = mount(track.current)
    return () => drive.current.stop()
  }, [gooey])
  usePaint(() => {
    drive.current.measure()
  })
  return (
    <nav
      className={['fox-pill-nav', className].filter(Boolean).join(' ')}
      dir={dir}
      aria-label={label}
      ref={ref}
    >
      <div
        ref={track}
        data-gooey={gooey || undefined}
        className="fox-pill-nav__track"
        data-motion={motion ? 'auto' : 'off'}
      >
        {gooey && <Pool />}
        <span className="fox-pill-nav__marker" aria-hidden="true">
          <span className="fox-pill-nav__shell">
            <i />
          </span>
        </span>
        {items.map((item) => (
          <a
            key={item.value}
            href={item.href}
            aria-label={item.label}
            aria-current={selected === item ? 'page' : undefined}
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.altKey ||
                event.shiftKey ||
                event.button !== 0
              )
                return
              if (active === undefined) setLocal(item.value)
              onNavigate?.(item.value, event)
            }}
          >
            <span className="fox-pill-nav__roll" aria-hidden="true">
              <span>{item.label}</span>
              <span data-copy={item.label} />
            </span>
          </a>
        ))}
      </div>
    </nav>
  )
})
