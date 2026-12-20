import { useEffect, useRef, useState } from 'react'
import './OrbitField.css'

const seed = [
  { icons: ['✦', '◇', '✳'], speed: 34, direction: 1 },
  { icons: ['○', '✸', '⌁', '△', '◆'], speed: 23, direction: -1 },
]
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const rad = Math.PI / 180

export function OrbitField({
  rings: supplied = seed,
  photos,
  path = 'M50 4 C79 4 96 26 96 51 S76 96 50 96 S4 76 4 51 S21 4 50 4 Z',
  speed = 22,
  direction = 1,
  label = 'Orbital display',
  children,
  motion = true,
  defaultPaused = false,
  className = '',
}) {
  const album = Array.isArray(photos)
  const rings = album
    ? [
        {
          speed,
          direction,
          icons: photos.map((photo) => (
            <img src={photo.src} alt={photo.alt ?? ''} draggable={false} />
          )),
        },
      ]
    : supplied
  const route = album ? path : null
  const stage = useRef(null),
    settings = useRef(rings),
    controller = useRef(null),
    attitude = useRef([0, 0]),
    angles = useRef([])
  const [paused, setPaused] = useState(defaultPaused)
  const [staticView, setStatic] = useState(!motion)
  const key = rings.map((item) => item.icons.length).join('/')
  useEffect(() => {
    settings.current = rings
  }, [rings])
  useEffect(() => {
    const board = stage.current
    const tracks = Array.from(board.querySelectorAll('.fox-orbit-field__track'))
    const curve = board.querySelector('.fox-orbit-field__track path')
    let length = 0
    try {
      length = curve?.getTotalLength?.() || 0
    } catch {
      // Detached or empty paths use circular spacing.
    }
    const badges = Array.from(board.querySelectorAll('.fox-orbit-field__icon'))
    const media = window.matchMedia?.(
      '(prefers-reduced-motion: reduce), (forced-colors: active)',
    )
    const still = () =>
      !motion || media?.matches || !window.requestAnimationFrame
    let aim = 0,
      bank = attitude.current[0],
      target = 0,
      pitch = attitude.current[1],
      frame = 0,
      last = 0,
      visible = !window.IntersectionObserver
    function paint(dt) {
      attitude.current = [bank, pitch]
      const width = board.clientWidth
      let index = 0
      for (const [i, ring] of settings.current.entries()) {
        const direction = ring.direction === -1 ? -1 : 1
        const speed = Number.isFinite(ring.speed) ? ring.speed : 24
        const phase =
          ((angles.current[i] ?? i * 36 + 8) + dt * speed * direction) % 360
        angles.current[i] = phase
        const radius =
          (curve ? 0.413 : 0.433) -
          (tracks.length - 1 - i) * (0.25 / Math.max(1, tracks.length - 1))
        const tilt = curve
          ? clamp(56 + pitch, 51, 73)
          : motion
            ? clamp(59 - i * 6 + pitch, 22, 77)
            : 0
        const spin = curve
          ? clamp(bank * 0.63 - 6, -18, 18)
          : motion
            ? bank - 12 + i * 13
            : 0
        const track = tracks[i]
        track.style.width = radius * 200 + '%'
        track.style.transform =
          'rotateZ(' + spin + 'deg) rotateX(' + tilt + 'deg)'
        for (let j = 0; j < ring.icons.length; j++) {
          const angle = (phase + (j * 360) / ring.icons.length) * rad
          // Arc length keeps travel uniform through the turns. Only the
          // center travels through the tilted plane, so every print faces out.
          const progress = (((angle / (2 * Math.PI)) % 1) + 1) % 1
          const pt = length ? curve.getPointAtLength(progress * length) : null
          const u = radius * width * (pt ? (pt.x - 50) / 50 : Math.cos(angle))
          const v = radius * width * (pt ? (pt.y - 50) / 50 : Math.sin(angle))
          const z = v * Math.sin(tilt * rad)
          const y = v * Math.cos(tilt * rad)
          const dx = u * Math.cos(spin * rad) - y * Math.sin(spin * rad)
          const dy = u * Math.sin(spin * rad) + y * Math.cos(spin * rad)
          const icon = badges[index++]
          icon.style.transform =
            'translate3d(' + dx + 'px,' + dy + 'px,' + z + 'px)'
          icon.style.setProperty(
            '--depth',
            String(0.5 + z / Math.max(1, width)),
          )
        }
      }
    }
    function tick(now) {
      frame = 0
      const dt = clamp((now - last) / 1000, 0, 0.05)
      last = now
      const ease = 1 - Math.exp(-dt * 8)
      bank += (aim - bank) * ease
      pitch += (target - pitch) * ease
      paint(paused ? 0 : dt)
      if (!paused || Math.abs(bank - aim) + Math.abs(pitch - target) > 0.025)
        wake()
    }
    function wake() {
      if (!frame && visible && !document.hidden && !still()) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    function sync() {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      if (still()) {
        aim = bank = target = pitch = 0
      }
      setStatic(Boolean(still()))
      paint(0)
      wake()
    }
    controller.current = {
      point(event) {
        if (still()) return
        if (!event) {
          aim = target = 0
        } else {
          const box = board.getBoundingClientRect()
          aim =
            clamp((event.clientX - box.left) / box.width - 0.5, -0.5, 0.5) * 48
          target =
            clamp((event.clientY - box.top) / box.height - 0.5, -0.5, 0.5) * 40
        }
        wake()
      },
      turn(amount) {
        for (let i = 0; i < tracks.length; i++)
          angles.current[i] = (angles.current[i] ?? 0) + amount
        paint(0)
      },
    }
    const observer = window.ResizeObserver && new ResizeObserver(() => paint(0))
    observer?.observe(board)
    const viewport =
      window.IntersectionObserver &&
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        sync()
      })
    viewport?.observe(board)
    window.addEventListener('resize', sync)
    document.addEventListener('visibilitychange', sync)
    media?.addEventListener?.('change', sync)
    sync()
    return () => {
      controller.current = null
      if (frame) cancelAnimationFrame(frame)
      observer?.disconnect()
      viewport?.disconnect()
      window.removeEventListener('resize', sync)
      document.removeEventListener('visibilitychange', sync)
      media?.removeEventListener?.('change', sync)
    }
  }, [motion, key, paused, route])
  return (
    <div
      className={'fox-orbit-field ' + className}
      data-photos={album || undefined}
      data-paused={paused || staticView}
    >
      <div
        role="img"
        aria-label={label}
        ref={stage}
        className="fox-orbit-field__stage"
        onPointerMove={(e) => controller.current?.point(e)}
        onPointerDown={(e) => controller.current?.point(e)}
        onPointerLeave={() => controller.current?.point(null)}
        onPointerCancel={() => controller.current?.point(null)}
      >
        {rings.map((_, i) => (
          <i key={i} className="fox-orbit-field__track">
            {album && (
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <path
                  d={route}
                  fill="none"
                  stroke="currentColor"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
          </i>
        ))}
        <span className="fox-orbit-field__core">{children}</span>
        {rings.flatMap((ring, i) =>
          ring.icons.map((icon, j) => (
            <span className="fox-orbit-field__icon" key={i + '-' + j}>
              {icon}
            </span>
          )),
        )}
      </div>
      <div className="fox-orbit-field__tools">
        <button
          type="button"
          aria-label="Turn left"
          onClick={() => controller.current?.turn(-24)}
        >
          ↶
        </button>
        {!staticView && (
          <button type="button" onClick={() => setPaused(!paused)}>
            {paused ? 'Resume' : 'Pause'}
          </button>
        )}
        <button
          type="button"
          aria-label="Turn right"
          onClick={() => controller.current?.turn(24)}
        >
          ↷
        </button>
      </div>
    </div>
  )
}
