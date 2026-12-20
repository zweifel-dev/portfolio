import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import './NumberTicker.css'

const usePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect
const clamp = (n, a, b) => Math.max(a, Math.min(n, b))
function formatting(locale, digits, useGrouping, currency) {
  const options = {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping,
    ...(typeof currency === 'string' && /^[A-Za-z]{3}$/.test(currency)
      ? { style: 'currency', currency }
      : {}),
  }
  let formatter
  try {
    formatter = new Intl.NumberFormat(locale, options)
  } catch {
    formatter = new Intl.NumberFormat('en-US', options)
  }
  const { locale: resolved, numberingSystem } = formatter.resolvedOptions()
  const alphabet = new Intl.NumberFormat(resolved, {
    numberingSystem,
    useGrouping: false,
  })
  const glyphs = Array.from({ length: 10 }, (_, i) => alphabet.format(i))
  return { formatter, glyphs }
}

// The least significant drum rolls continuously. Each higher gear engages
// only near its carry point, centered on the formatter's rounding boundary.
function phase(scaled, place, speed) {
  if (!Number.isSafeInteger(Math.floor(scaled))) return 0
  if (!place) return scaled - Math.round(scaled)
  const period = 10 ** place
  const distance = (scaled + 0.5) % period
  const radius = clamp(speed * 55, 0.5, period * 0.135)
  if (distance < radius) return -0.5 * (1 - distance / radius)
  if (period - distance < radius)
    return 0.5 * (1 - (period - distance) / radius)
  return 0
}
// Index by place from the right so grouping and currency marks never turn.
function places(format, amount) {
  return format.formatter
    .formatToParts(amount)
    .filter((part) => part.type === 'integer' || part.type === 'fraction')
    .flatMap((part) => Array.from(part.value, (c) => format.glyphs.indexOf(c)))
    .reverse()
}
function wheelTrack(start, goal, direction) {
  return goal.map((digit, place) => {
    const from = start[place] ?? 0
    const near = digit + 10 * Math.round((from - digit) / 10)
    const distance = near - from
    const span =
      Math.abs(distance) < 0.25 || direction * distance >= 0
        ? distance
        : distance + direction * 10
    return { from, span }
  })
}
function turn(track, t) {
  return track.map(({ from, span }, place) => {
    if (!span) return from
    const delay = Math.min(place, 5) * 0.026
    const progress = clamp((t - delay) / (1 - delay), 0, 1)
    // The detent catches once. Its overshoot never exceeds a tenth of a face.
    const u = Math.min(1, progress / 0.8)
    const recoil =
      progress < 0.8
        ? 0
        : Math.sign(span) *
          Math.min(0.1, Math.abs(span) * 0.11) *
          Math.sin((progress - 0.8) * Math.PI * 5) ** 2
    return from + span * u * u * (3 - 2 * u) + recoil
  })
}
// Snapshot the visible ink at each place. Reversing a fade can bring a
// departing digit back without replacing it or resetting its opacity.
function inkTrack(format, from, target, previous) {
  const initial =
    previous ?? places(format, from).map((digit) => ({ [digit]: 1 }))
  return places(format, target).map((digit, place) => ({
    start: initial[place] ?? {},
    digit,
  }))
}
function ink(track, t) {
  return track.map(({ start, digit }, place) => {
    const delay = Math.min(place, 4) * 0.045
    const u = clamp((t - delay) / (1 - delay), 0, 1)
    // Let the incoming numeral dominate early to keep carries readable.
    const mix = 1 - (1 - u) ** 4
    const weights = {}
    for (const [glyph, opacity] of Object.entries(start)) {
      if (opacity * (1 - mix) > 0.001) weights[glyph] = opacity * (1 - mix)
    }
    weights[digit] = (weights[digit] ?? 0) + mix
    return weights
  })
}
function Drums({
  amount,
  format,
  digits,
  moving,
  speed,
  direction,
  turns,
  subtle,
  layers,
}) {
  const { formatter, glyphs } = format
  const parts = formatter.formatToParts(amount)
  let place = parts.reduce(
    (n, part) =>
      n +
      (['integer', 'fraction'].includes(part.type)
        ? Array.from(part.value).length
        : 0),
    0,
  )
  const leading = place - 1
  const scaled = Math.abs(amount) * 10 ** digits
  return parts.map(({ type, value }, index) => {
    if (type !== 'integer' && type !== 'fraction')
      return (
        <span key={'mark' + index} className="fox-ticker__mark">
          {value}
        </span>
      )
    return Array.from(value).map((char) => {
      const position = --place
      if (subtle) {
        const weights = layers?.[position] ?? { [glyphs.indexOf(char)]: 1 }
        return (
          <span
            key={'place' + position}
            className="fox-ticker__window"
            data-place={position}
          >
            {Object.entries(weights).map(([digit, weight]) => (
              <span
                key={digit}
                className="fox-ticker__digit"
                style={{
                  opacity: weight,
                  '--bloom': 4 * weight * (1 - weight),
                }}
              >
                {glyphs[digit] ?? char}
              </span>
            ))}
          </span>
        )
      }
      const rotation = turns?.[position]
      const wheel =
        rotation == null
          ? glyphs.indexOf(char)
          : ((Math.round(rotation) % 10) + 10) % 10
      const shift =
        rotation != null
          ? rotation - Math.round(rotation)
          : moving && wheel >= 0
            ? phase(scaled, position, speed)
            : 0
      return (
        <span
          key={'place' + position}
          className="fox-ticker__window"
          data-place={position}
          style={
            direction
              ? {
                  '--rush': Math.min(1, (speed * 9) / 10 ** position),
                  '--trail': direction,
                }
              : undefined
          }
        >
          <span
            className="fox-ticker__drum"
            style={{
              transform: 'translateZ(-1.49em) rotateX(' + shift * 36 + 'deg)',
            }}
          >
            {(shift ? [-1, 0, 1] : [0]).map((step) => {
              const angle = -step * 36
              const pitch = Math.abs(shift - step)
              return (
                <span
                  className="fox-ticker__digit"
                  key={step}
                  style={{
                    transform: 'rotateX(' + angle + 'deg) translateZ(1.49em)',
                    opacity: clamp(1 - pitch * 0.49, 0.1, 1),
                  }}
                >
                  {rotation == null &&
                  step === -1 &&
                  wheel === 1 &&
                  position === leading &&
                  position > digits
                    ? null
                    : step === 0 && rotation == null
                      ? char
                      : glyphs[(wheel + step + 10) % 10]}
                </span>
              )
            })}
          </span>
        </span>
      )
    })
  })
}

export const NumberTicker = /* @__PURE__ */ forwardRef(function NumberTicker(
  {
    value = 0,
    startValue = 0,
    variant = 'odometer',
    precision = 0,
    currency,
    grouping = true,
    useGrouping = grouping,
    locale = 'en-US',
    duration = variant === 'subtle' ? 460 : variant === 'wheel' ? 850 : 1450,
    motion = true,
    whenVisible = true,
    className,
    ...props
  },
  ref,
) {
  const digits = Number.isInteger(precision) ? clamp(precision, 0, 20) : 0
  const valid = Number.isFinite(value)
  const target = valid ? value : 0
  const format = useMemo(
    () => formatting(locale, digits, useGrouping, currency),
    [locale, digits, useGrouping, currency],
  )
  const element = useRef(null)
  useImperativeHandle(ref, () => element.current, [])
  const current = useRef(Number.isFinite(startValue) ? startValue : 0)
  const started = useRef(false)
  const velocity = useRef(0)
  const pose = useRef(null)
  const [view, paint] = useState({ amount: target, moving: false })
  usePaint(() => {
    const quiet = window.matchMedia?.(
      '(prefers-reduced-motion: reduce), (forced-colors: active)',
    )
    const from = current.current,
      entry = velocity.current
    const track =
      variant === 'wheel'
        ? wheelTrack(
            pose.current?.turns ?? places(format, from),
            places(format, target),
            Math.abs(target) < Math.abs(from) ? -1 : 1,
          )
        : null
    const wash =
      variant === 'subtle'
        ? inkTrack(format, from, target, pose.current?.layers)
        : null
    // A one-place correction is short. Longer runs gain time logarithmically,
    // so the peak roll rate still rises with distance.
    const distance = Math.abs(target - from) * 10 ** digits
    const travel =
      variant === 'speed'
        ? duration * Math.min(1, 0.27 + 0.1 * Math.log2(1 + distance))
        : duration
    let frame,
      observer,
      epoch,
      stopped = false
    function dispose() {
      stopped = true
      if (frame != null) cancelAnimationFrame(frame)
      observer?.disconnect()
      quiet?.removeEventListener?.('change', finish)
      document.removeEventListener('visibilitychange', finish)
    }
    function finish() {
      dispose()
      current.current = target
      velocity.current = 0
      pose.current = null
      paint({ amount: target, moving: false })
    }
    function tick(now) {
      if (stopped) return
      const t = clamp((now - epoch) / travel, 0, 1)
      if (t >= 1) return finish()
      const ease = t * t * (3 - 2 * t)
      const amount = from * (1 - ease) + target * ease
      current.current = amount
      // Blend the previous carry window through the first few frames after reversal.
      const speed =
        (Math.abs(target - from) * 6 * t * (1 - t)) / travel +
        entry * Math.max(0, 1 - (now - epoch) / 95)
      velocity.current = speed
      pose.current = track
        ? { turns: turn(track, t) }
        : wash
          ? { layers: ink(wash, t) }
          : null
      paint({
        ...pose.current,
        amount: track || wash ? target : amount,
        moving: true,
        speed,
        direction: Math.sign(Math.abs(target) - Math.abs(from)) || 1,
      })
      frame = requestAnimationFrame(tick)
    }
    function begin() {
      if (stopped || epoch != null) return
      observer?.disconnect()
      started.current = true
      epoch = performance.now()
      frame = requestAnimationFrame(tick)
    }
    if (
      !valid ||
      !motion ||
      !Number.isFinite(duration) ||
      duration <= 0 ||
      (from === target && !pose.current) ||
      document.hidden ||
      quiet?.matches ||
      !window.requestAnimationFrame
    ) {
      finish()
      return
    }
    if (!started.current) paint({ amount: from, moving: false })
    quiet?.addEventListener?.('change', finish)
    document.addEventListener('visibilitychange', finish)
    if (whenVisible && !started.current && window.IntersectionObserver) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) begin()
      })
      observer.observe(element.current)
    } else begin()
    return dispose
  }, [target, duration, valid, motion, whenVisible, variant, digits, format])
  const text = valid ? format.formatter.format(target) : '—'
  return (
    <span
      {...props}
      ref={element}
      className={['fox-ticker', className].filter(Boolean).join(' ')}
    >
      <span className="fox-ticker__spoken">{text}</span>
      <span
        className="fox-ticker__readout"
        aria-hidden="true"
        data-value={valid ? format.formatter.format(view.amount) : '—'}
        data-running={view.moving}
        data-variant={variant}
        data-speed={
          variant === 'speed' ? Math.round((view.speed ?? 0) * 1000) : undefined
        }
      >
        {valid ? (
          <Drums
            turns={view.turns}
            subtle={variant === 'subtle'}
            layers={view.layers}
            amount={view.amount}
            format={format}
            digits={digits}
            direction={variant === 'speed' ? view.direction : 0}
            moving={view.moving}
            speed={(view.speed ?? 0) * 10 ** digits}
          />
        ) : (
          text
        )}
      </span>
    </span>
  )
})
