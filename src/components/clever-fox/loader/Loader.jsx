import { forwardRef, useEffect, useLayoutEffect, useRef, useState } from 'react'
import './Loader.css'

const fade = 230

const usePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect
const tau = Math.PI * 2

// Keep phase between play and pause, but own no animation frame when idle.
function useArtwork(playing, draw) {
  const node = useRef(null),
    clock = useRef(0),
    render = useRef(draw)
  usePaint(() => {
    render.current = draw
  })
  usePaint(() => {
    if (!playing) return
    const media = window.matchMedia?.(
      '(prefers-reduced-motion: reduce), (forced-colors: active)',
    )
    let frame, previous
    function step(now) {
      const dt = previous == null ? 0 : Math.min(60, now - previous)
      previous = now
      clock.current += dt
      render.current(node.current, clock.current, dt)
      frame = requestAnimationFrame(step)
    }
    function schedule() {
      if (frame != null) cancelAnimationFrame(frame)
      previous = null
      if (!media?.matches && !document.hidden && window.requestAnimationFrame)
        frame = requestAnimationFrame(step)
    }
    schedule()
    media?.addEventListener?.('change', schedule)
    document.addEventListener('visibilitychange', schedule)
    return () => {
      if (frame != null) cancelAnimationFrame(frame)
      media?.removeEventListener?.('change', schedule)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [playing])
  return node
}

const spiral = [0, 1, 2, 3, 11, 12, 13, 4, 10, 15, 14, 5, 9, 8, 7, 6]
function MatrixFace({ playing, pattern }) {
  const heights = useRef([])
  const ref = useArtwork(playing, (node, now, dt) => {
    Array.from(node.children).forEach((dot, i) => {
      const x = i % 4,
        y = Math.floor(i / 4)
      const lag =
        pattern === 'spiral'
          ? spiral[i] / 16
          : pattern === 'diagonal'
            ? (x + y) / 8
            : Math.hypot(x - 1.5, y - 1.5) / 2.5
      const target = (0.5 + 0.5 * Math.cos(tau * (now / 1550 - lag))) ** 3
      const previous = heights.current[i] ?? target
      const lift = previous + (target - previous) * (1 - Math.exp(-dt / 68))
      heights.current[i] = lift
      dot.style.setProperty('--pulse', lift.toFixed(3))
    })
  })
  return (
    <span ref={ref} className="fox-loader__matrix" data-pattern={pattern}>
      {spiral.map((_, i) => (
        <span className="fox-loader__socket" key={i}>
          <span />
        </span>
      ))}
    </span>
  )
}

// A row of twisting vanes. Easing angular velocity through zero avoids
// jumping to a different crest when the caller reverses direction.
function direction(reverse, speed, dt) {
  return speed + ((reverse ? -1 : 1) - speed) * (1 - Math.exp(-dt / 102))
}
function WaveFace({ playing, reverse }) {
  const phase = useRef(0),
    speed = useRef(reverse ? -1 : 1)
  const ref = useArtwork(playing, (node, now, dt) => {
    speed.current = direction(reverse, speed.current, dt)
    phase.current += (dt / 1520) * speed.current
    node.dataset.speed = speed.current.toFixed(3)
    Array.from(node.children).forEach((fin, i) => {
      const a = tau * (i / 18 - phase.current)
      const y = Math.sin(a) * 0.83 + Math.sin(a * 2 + 0.75) * 0.17
      const height = 33 + Math.cos(a - 0.76) * 12
      fin.style.setProperty('--crest', (y * 22).toFixed(2) + '%')
      fin.style.setProperty('--pitch', (Math.cos(a) * 49).toFixed(2) + 'deg')
      fin.style.setProperty('--depth', height.toFixed(2) + '%')
      fin.style.setProperty(
        '--shine',
        (0.52 + 0.48 * Math.cos(a + 0.34)).toFixed(3),
      )
    })
  })
  return (
    <span ref={ref} className="fox-loader__wave">
      {Array.from({ length: 21 }, (_, i) => (
        <span
          key={i}
          className="fox-loader__fin"
          style={{ '--crest': Math.round(Math.sin((i / 18) * tau) * 18) + '%' }}
        >
          <span />
        </span>
      ))}
    </span>
  )
}

// One continuous route visits every spoke, both hoops and the central hub.
// Pair the outward and return traces to keep the light on connected strands.
function webShape(tension) {
  const point = (n, r) => {
    const angle = (tau * n) / 8 - 0.32
    return [80 + r * Math.cos(angle), 80 + r * Math.sin(angle)]
  }
  const inner = [],
    outer = []
  for (let i = 0; i < 8; i++) {
    const radius = i % 2 ? 59 : 68
    outer.push(point(i, radius))
    inner.push(point(i, radius * (0.38 + tension * 0.21)))
  }
  let d = 'M80 80'
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8
    const a = point(i + 0.5, 39 + tension * 27)
    const b = point(i + 0.5, 11 + tension * 28)
    d +=
      'L' +
      outer[i] +
      'Q' +
      a +
      ' ' +
      outer[next] +
      'L' +
      inner[next] +
      'Q' +
      b +
      ' ' +
      inner[i] +
      'L80 80'
  }
  return { d, points: [[80, 80], ...inner, ...outer] }
}

function WebFace({ playing, reverse, tension }) {
  const phase = useRef(0),
    speed = useRef(reverse ? -1 : 1)
  const path = useRef(null),
    length = useRef(0)
  const pull = Number.isFinite(tension)
    ? Math.min(1, Math.max(0, tension))
    : 0.5
  const { d, points } = webShape(pull)
  function draw(svg, now, dt) {
    speed.current = direction(reverse, speed.current, dt)
    phase.current = (phase.current + (dt / 8800) * speed.current + 1) % 1
    const t = phase.current
    svg.dataset.progress = t.toFixed(5)
    if (!length.current) return
    const pulse = path.current.getPointAtLength(length.current * t)
    const packets = svg.querySelectorAll('.fox-loader__signal')
    packets.forEach((line, i) => {
      const head = (t + i * 0.5) % 1
      // Let the tail swing behind its tracer as velocity changes sign.
      line.setAttribute(
        'stroke-dashoffset',
        String(2.1 * (1 + speed.current) - head * 100),
      )
      const at = i
        ? path.current.getPointAtLength(length.current * head)
        : pulse
      line.nextElementSibling.setAttribute(
        'transform',
        'translate(' + at.x + ' ' + at.y + ')',
      )
    })
    svg.querySelectorAll('.fox-loader__node').forEach((circle) => {
      const x = Number(circle.getAttribute('cx')),
        y = Number(circle.getAttribute('cy'))
      const glow = Math.max(0, 1 - Math.hypot(x - pulse.x, y - pulse.y) / 21)
      circle.setAttribute('r', String(2.1 + glow * 2))
      circle.style.setProperty('--glow', glow.toFixed(2))
    })
  }
  const ref = useArtwork(playing, draw)
  usePaint(() => {
    length.current = path.current.getTotalLength?.() || 0
    // Keep stationary heads pinned to the new strands even with motion off.
    if (length.current) draw(ref.current, 0, 0)
  }, [d])
  return (
    <svg
      ref={ref}
      viewBox="0 0 160 160"
      className="fox-loader__web"
      data-tension={pull}
      fill="none"
    >
      <path className="fox-loader__shadow" d={d} transform="translate(0 5)" />
      <path className="fox-loader__threads" ref={path} d={d} />
      {points.map(([x, y], i) => (
        <circle className="fox-loader__node" key={i} cx={x} cy={y} r="2.1" />
      ))}
      <path
        className="fox-loader__signal"
        d={d}
        pathLength="100"
        strokeDasharray="4.2 95.8"
      />
      <g className="fox-loader__head" transform="translate(80 80)">
        <circle r="6" opacity=".36" />
        <circle r="2.5" fill="white" />
      </g>
      <path
        className="fox-loader__signal"
        d={d}
        pathLength="100"
        strokeDasharray="4.2 95.8"
        strokeDashoffset="-50"
      />
      <g className="fox-loader__head" transform="translate(80 80)">
        <circle r="5" opacity=".34" />
        <circle r="2" fill="white" />
      </g>
    </svg>
  )
}

export const Loader = /* @__PURE__ */ forwardRef(function Loader(
  {
    active = true,
    delay = 160,
    size = 32,
    label = 'Loading',
    motion = true,
    variant = 'orbit',
    pattern = 'ripple',
    reverse = false,
    tension = 0.5,
    style,
    className,
    ...props
  },
  ref,
) {
  const wait = Number.isFinite(delay) ? Math.max(delay, 0) : 160
  const [present, setPresent] = useState(() => active && wait === 0)
  useEffect(() => {
    if (active === present) return
    // Keep the same moving light alive through the exit. If work resumes,
    // cancelling this timer reverses the fade without restarting the orbit.
    const duration = active ? wait : motion ? fade : 0
    if (!duration) {
      setPresent(active)
      return
    }
    const timer = setTimeout(() => setPresent(active), duration)
    return () => clearTimeout(timer)
  }, [active, present, wait, motion])
  const lit = active && present
  const wave = variant === 'wave'
  const length = typeof size === 'number' ? size + 'px' : size
  const released = wave && !active && !present
  return (
    <span
      {...props}
      className={['fox-loader', className].filter(Boolean).join(' ')}
      ref={ref}
      role="status"
      aria-atomic="true"
      data-phase={
        lit ? 'lit' : present ? 'leaving' : active ? 'waiting' : 'idle'
      }
      data-variant={variant}
      data-motion={motion ? 'auto' : 'off'}
      style={{
        width: released ? 0 : size,
        height: released ? 0 : wave ? 'calc(' + length + ' * .52)' : size,
        '--fox-loader-fade': fade + 'ms',
        ...style,
      }}
    >
      <span className="fox-loader__label">{lit ? label : null}</span>
      <span className="fox-loader__light" aria-hidden="true">
        {variant === 'web' ? (
          <WebFace
            playing={lit && motion}
            reverse={reverse}
            tension={tension}
          />
        ) : wave ? (
          <WaveFace playing={lit && motion} reverse={reverse} />
        ) : variant === 'matrix' ? (
          <MatrixFace playing={lit && motion} pattern={pattern} />
        ) : (
          <span className="fox-loader__scene">
            <span className="fox-loader__pearl" />
            <span className="fox-loader__axis">
              <span className="fox-loader__orbit">
                <span className="fox-loader__tail" />
                <span className="fox-loader__bead" />
              </span>
            </span>
          </span>
        )}
      </span>
    </span>
  )
})
