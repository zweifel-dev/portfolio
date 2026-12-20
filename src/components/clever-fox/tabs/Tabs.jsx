import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import './Tabs.css'

const usePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect

// One plate, two polished rails. Each rail has its own convergence rate.
// Every retarget starts at the current three positions, including reversals.
function mount(track) {
  const view = track.ownerDocument.defaultView
  const media = view.matchMedia?.(
    '(prefers-reduced-motion: reduce), (forced-colors: active)',
  )
  const plate = track.querySelector('.fox-tabs__plate')
  const strips = Array.from(plate.children)
  let frame, pose, goal, last
  const rate = [15, 11, 8.5]
  function paint() {
    const drift = pose[0].x - pose[2].x
    const tilt = Math.max(-1, Math.min(1, drift / 42))
    plate.style.setProperty('--bank', -tilt * 19 + 'deg')
    plate.style.setProperty('--light', 50 + tilt * 47 + '%')
    plate.style.setProperty('--charge', Math.abs(tilt))
    strips.forEach((part, i) => {
      part.style.width = pose[i].w + 'px'
      part.style.transform = 'translateX(' + pose[i].x + 'px)'
    })
  }
  function halt() {
    view.cancelAnimationFrame?.(frame)
    frame = null
    plate.removeAttribute('data-moving')
    if (!goal) return
    pose = rate.map(() => ({ ...goal }))
    paint()
  }
  function advance(now) {
    const dt = Math.max(0, now - last) / 1000
    last = now
    let far = 0
    pose.forEach((part, i) => {
      // Integrate smooth exponential pursuit with a separate lag on each rail.
      for (const field of ['x', 'w']) {
        const delta = goal[field] - part[field]
        part[field] += delta * (1 - Math.exp(-rate[i] * dt))
        far = Math.max(far, Math.abs(delta))
      }
    })
    if (far < 0.22) {
      halt()
      return
    }
    paint()
    frame = view.requestAnimationFrame(advance)
  }
  function sync() {
    const selected = track.querySelector('[aria-selected="true"]')
    if (!selected) {
      goal = null
      pose = null
      halt()
      plate.hidden = true
      return
    }
    plate.hidden = false
    const clip = track.getBoundingClientRect(),
      rect = selected.getBoundingClientRect()
    const scale = clip.width / track.offsetWidth || 1
    const width = rect.width / scale
    const x = (rect.left - clip.left) / scale
    const changed = !goal || goal.x !== x || goal.w !== width
    goal = { x, w: width }
    const viewport = track.parentElement
    if (changed && viewport.clientWidth) {
      const r = rect,
        outer = viewport.getBoundingClientRect()
      if (r.left < outer.left) viewport.scrollLeft += r.left - outer.left - 5
      else if (r.right > outer.right)
        viewport.scrollLeft += r.right - outer.right + 5
    }
    if (
      !pose ||
      media?.matches ||
      track.dataset.motion === 'off' ||
      !view.requestAnimationFrame ||
      track.ownerDocument.hidden
    ) {
      halt()
      return
    }
    if (!changed || frame != null) return
    last = view.performance.now()
    plate.setAttribute('data-moving', '')
    frame = view.requestAnimationFrame(advance)
  }
  const observer = view.ResizeObserver && new view.ResizeObserver(sync)
  function measure() {
    observer?.disconnect()
    observer?.observe(track)
    track
      .querySelectorAll('[role=tab]')
      .forEach((node) => observer?.observe(node))
    sync()
  }
  view.addEventListener('resize', sync)
  media?.addEventListener?.('change', halt)
  track.ownerDocument.addEventListener('visibilitychange', halt)
  return {
    measure,
    dispose() {
      observer?.disconnect()
      view.removeEventListener('resize', sync)
      media?.removeEventListener?.('change', halt)
      track.ownerDocument.removeEventListener('visibilitychange', halt)
      halt()
    },
  }
}

export const Tabs = /* @__PURE__ */ forwardRef(function Tabs(
  {
    label = 'Sections',
    items = [],
    value,
    defaultValue,
    onChange,
    motion = true,
    dir,
    className,
  },
  ref,
) {
  const uid = useId()
  const track = useRef(null)
  const drive = useRef(null)
  const [local, setLocal] = useState(defaultValue)
  const current = value === undefined ? local : value
  const enabled = items.filter((item) => !item.disabled)
  const active = enabled.find((item) => item.value === current) ?? enabled[0]
  usePaint(() => {
    drive.current = mount(track.current)
    return () => drive.current.dispose()
  }, [])
  usePaint(() => {
    drive.current.measure()
  })

  function select(item) {
    if (item === active || item.disabled) return
    if (value === undefined) setLocal(item.value)
    onChange?.(item.value)
  }
  function move(e, item) {
    if (e.altKey || e.metaKey || e.ctrlKey || !enabled.length) return
    const i = enabled.indexOf(item)
    const sign = getComputedStyle(track.current).direction === 'rtl' ? -1 : 1
    const dest = {
      ArrowLeft: i - sign,
      ArrowRight: i + sign,
      Home: 0,
      End: enabled.length - 1,
    }
    if (!Object.hasOwn(dest, e.key)) return
    e.preventDefault()
    const target = enabled[(dest[e.key] + enabled.length) % enabled.length]
    track.current
      .querySelectorAll('[role=tab]')
      [items.indexOf(target)]?.focus({ preventScroll: true })
    select(target)
  }
  const anchor = (item) => uid + '-' + encodeURIComponent(String(item.value))
  return (
    <div
      ref={ref}
      dir={dir}
      className={['fox-tabs', className].filter(Boolean).join(' ')}
      data-motion={motion ? 'on' : 'off'}
    >
      <div className="fox-tabs__window">
        <div
          className="fox-tabs__track"
          ref={track}
          role="tablist"
          aria-label={label}
          data-motion={motion ? 'on' : 'off'}
        >
          <span aria-hidden="true" className="fox-tabs__plate">
            <span className="fox-tabs__prism">
              <span />
            </span>
            <span className="fox-tabs__rail" />
            <span className="fox-tabs__rail" />
          </span>
          {items.map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              id={anchor(item)}
              disabled={item.disabled}
              aria-selected={active === item}
              aria-controls={'panel-' + anchor(item)}
              tabIndex={item === active ? 0 : -1}
              onClick={() => select(item)}
              onKeyDown={(e) => move(e, item)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      {items.map((item) => (
        <div
          key={item.value}
          className="fox-tabs__panel"
          role="tabpanel"
          id={'panel-' + anchor(item)}
          aria-labelledby={anchor(item)}
          hidden={item !== active}
          tabIndex={0}
        >
          {item.panel}
        </div>
      ))}
    </div>
  )
})
