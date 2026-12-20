import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import './RangeSlider.css'

// Range controls snap relative to min. Match the browser before the first
// paint, including the last valid stop when the step doesn't divide the span.
function snap(input, min, max, step) {
  const bounded = Math.max(min, Math.min(max, input))
  if (step === 'any') return bounded
  const last = Math.floor(+((max - min) / step).toPrecision(14))
  const nearest = Math.round(+((bounded - min) / step).toPrecision(14))
  return Math.min(max, +(min + Math.min(last, nearest) * step).toPrecision(14))
}

function Wake({ fraction }) {
  const root = useRef(null)
  const last = useRef({ fraction, time: 0 })
  useEffect(() => {
    const now = performance.now()
    const delta = fraction - last.current.fraction
    const elapsed = last.current.time
      ? Math.max(12, now - last.current.time)
      : 70
    last.current = { fraction, time: now }
    const node = root.current
    if (!delta || !node.animate) return
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce), (forced-colors: active)',
    )
    if (reduced?.matches) return
    // Velocity is expressed in track lengths per second. The moving crest
    // leans toward travel while the bars behind it take longer to settle.
    const velocity = Math.tanh((Math.abs(delta) * 440) / elapsed)
    const direction = Math.sign(delta)
    const bars = Array.from(node.children)
    const heights = bars.map((bar) => getComputedStyle(bar).transform)
    bars.forEach((bar, i) => {
      const d = (i / (bars.length - 1) - fraction) * direction
      const strength = Math.exp(-Math.pow(d / (0.063 + velocity * 0.065), 2))
      const wave = 1 + strength * (0.54 + velocity * 2.5)
      const start = heights[i]
      for (const a of bar.getAnimations()) a.cancel()
      if (strength < 0.005 && start === 'none') return
      const h = start === 'none' ? 1 : new DOMMatrix(start).d
      const crest = Math.max(wave, 1 + (h - 1) * 0.85)
      bar.animate(
        [
          { transform: start },
          {
            transform:
              'scaleY(' +
              crest +
              ') skewX(' +
              direction * strength * velocity * 11 +
              'deg)',
            offset: 0.21,
          },
          { transform: 'scaleY(.91)', offset: 0.77 },
          { transform: 'none' },
        ],
        { duration: 335 + Math.max(0, -d) * 200, easing: 'ease-out' },
      )
    })
  }, [fraction])
  useEffect(() => {
    const node = root.current
    const reduced = window.matchMedia?.(
      '(prefers-reduced-motion: reduce), (forced-colors: active)',
    )
    const stop = () =>
      node.getAnimations?.({ subtree: true }).forEach((a) => a.cancel())
    reduced?.addEventListener?.('change', stop)
    return () => {
      reduced?.removeEventListener?.('change', stop)
      stop()
    }
  }, [])
  return (
    <span ref={root} className="fox-range__wake">
      {Array.from({ length: 41 }, (_, i) => (
        <i key={i} data-lit={i <= fraction * 40 || undefined} />
      ))}
    </span>
  )
}

function prepareStops(stops, min, max) {
  if (stops == null) return null
  if (!Array.isArray(stops))
    throw new TypeError('RangeSlider stops must be an array.')
  const all = stops
    .map((item) => (typeof item === 'number' ? { value: item } : item))
    .sort((a, b) => a?.value - b?.value)
  if (
    all.some(
      (s, i) =>
        !Number.isFinite(s?.value) ||
        s.value < min ||
        s.value > max ||
        s.value === all[i - 1]?.value,
    )
  )
    throw new RangeError('Use unique numeric stops within the range.')
  const enabled = all.filter((s) => !s.disabled).map((s) => s.value)
  if (!enabled.length) throw new RangeError('Supply at least one enabled stop.')
  return {
    all,
    enabled,
    nearest: (n) =>
      enabled.reduce((a, b) => (Math.abs(n - b) <= Math.abs(n - a) ? b : a)),
  }
}

// The value of the real form control stays at the last accepted stop during
// pointer travel. Dispatch one native input event when a new stop is chosen.
function useMagnet(input, points, props, min, max, current, disabled) {
  const drag = useRef(null)
  const [preview, setPreview] = useState(null)
  function cancel() {
    const id = drag.current
    drag.current = null
    if (id != null && input.current?.hasPointerCapture?.(id))
      input.current.releasePointerCapture(id)
    setPreview(null)
  }
  const signature = points?.enabled.join(',')
  useEffect(() => {
    cancel()
    if (!signature) return
    const node = input.current
    const owner = node.form
    function suppress(event) {
      if (event.cancelable) event.preventDefault()
    }
    node.addEventListener('touchstart', suppress, { passive: false })
    owner?.addEventListener('reset', cancel)
    window.addEventListener('blur', cancel)
    return () => {
      node.removeEventListener('touchstart', suppress)
      owner?.removeEventListener('reset', cancel)
      window.removeEventListener('blur', cancel)
    }
  }, [signature, disabled, props.form, min, max])
  if (!points) return {}
  function commit(n) {
    if (
      n === current ||
      n == null ||
      disabled ||
      input.current.matches(':disabled')
    )
      return
    input.current.valueAsNumber = n
    input.current.dispatchEvent(new Event('input', { bubbles: true }))
  }
  const rtl = () => getComputedStyle(input.current).direction === 'rtl'
  function read(e) {
    const box = input.current.getBoundingClientRect()
    const x = Math.max(
      0,
      Math.min(1, (e.clientX - box.left - 11) / Math.max(1, box.width - 22)),
    )
    return rtl() ? 1 - x : x
  }
  const handle = (key, fn) => (event) => {
    props[key]?.(event)
    if (
      event.defaultPrevented ||
      disabled ||
      event.currentTarget.matches(':disabled')
    ) {
      cancel()
      return
    }
    fn(event)
  }
  return {
    preview,
    bindings: {
      onPointerDown: handle('onPointerDown', (e) => {
        if (e.isPrimary === false || e.button !== 0 || drag.current != null)
          return
        e.preventDefault()
        input.current.focus({ preventScroll: true })
        drag.current = e.pointerId
        input.current.setPointerCapture?.(e.pointerId)
        setPreview(read(e))
      }),
      onPointerMove: handle('onPointerMove', (e) => {
        if (drag.current === e.pointerId) setPreview(read(e))
      }),
      onPointerUp: handle('onPointerUp', (e) => {
        if (drag.current !== e.pointerId) return
        const next = points.nearest(min + (max - min) * read(e))
        cancel()
        commit(next)
      }),
      onPointerCancel: handle('onPointerCancel', cancel),
      onLostPointerCapture: handle('onLostPointerCapture', cancel),
      onBlur: handle('onBlur', cancel),
      onKeyDown: handle('onKeyDown', (e) => {
        if (e.key === 'Escape') {
          cancel()
          return
        }
        const choices = points.enabled
        const i = choices.indexOf(current)
        const keys = {
          ArrowUp: i + 1,
          ArrowDown: i - 1,
          ArrowRight: i + (rtl() ? -1 : 1),
          ArrowLeft: i + (rtl() ? 1 : -1),
          PageUp: i + 1,
          PageDown: i - 1,
          Home: 0,
          End: choices.length - 1,
        }
        if (!Object.hasOwn(keys, e.key)) return
        e.preventDefault()
        cancel()
        commit(choices[keys[e.key]])
      }),
    },
  }
}

export const RangeSlider = /* @__PURE__ */ forwardRef(function RangeSlider(
  {
    label,
    elastic = false,
    stops,
    wake = false,
    id,
    min = 0,
    max = 100,
    step = 1,
    value,
    defaultValue = min,
    onChange,
    unit = '',
    formatValue,
    disabled,
    ...props
  },
  ref,
) {
  const uid = useId()
  const inputId = id ?? uid
  const input = useRef(null)
  const [initial] = useState(defaultValue)
  const [local, setLocal] = useState(initial)
  const controlled = value != null
  useImperativeHandle(ref, () => input.current, [])
  useEffect(() => {
    const form = input.current.form
    function reset(event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented && !controlled) setLocal(initial)
      })
    }
    form?.addEventListener('reset', reset)
    return () => form?.removeEventListener('reset', reset)
  }, [controlled, initial, props.form])

  // Let the range keep its native pointer handling. Only the decorative scale
  // follows excess travel. A bounded spring keeps the other endpoint pinned.
  useEffect(() => {
    if (!elastic || disabled || min === max) return
    const node = input.current
    const bed = node.parentElement
    const win = node.ownerDocument.defaultView
    const quiet = win.matchMedia?.(
      '(prefers-reduced-motion: reduce), (forced-colors: active)',
    )
    let active
    function end(event) {
      if (event?.pointerId != null && event.pointerId !== active) return
      active = undefined
      bed.removeAttribute('data-pulling')
      bed.style.removeProperty('--fox-range-lean')
      bed.style.removeProperty('--fox-range-left')
      bed.style.removeProperty('--fox-range-right')
      win.removeEventListener('pointermove', move, true)
      win.removeEventListener('pointercancel', end, true)
      win.removeEventListener('pointerup', end, true)
      win.removeEventListener('blur', end)
      node.form?.removeEventListener('reset', end)
    }
    function move(event) {
      if (event.pointerId !== active) return
      const box = node.getBoundingClientRect()
      const limit = Math.min(box.width * 0.09, 26)
      if (!limit) return
      const strain = (distance) =>
        limit * Math.tanh(Math.max(0, distance) / (limit * 2))
      bed.style.setProperty(
        '--fox-range-lean',
        (strain(box.left + 11 - event.clientX) -
          strain(event.clientX - box.right + 11)) *
          0.46 +
          'deg',
      )
      bed.style.setProperty(
        '--fox-range-left',
        strain(box.left + 11 - event.clientX) + 'px',
      )
      bed.style.setProperty(
        '--fox-range-right',
        strain(event.clientX - box.right + 11) + 'px',
      )
    }
    function begin(event) {
      if (
        event.button !== 0 ||
        event.isPrimary === false ||
        event.defaultPrevented ||
        quiet?.matches ||
        node.matches(':disabled')
      )
        return
      active = event.pointerId
      bed.dataset.pulling = 'true'
      win.addEventListener('pointermove', move, true)
      win.addEventListener('pointercancel', end, true)
      win.addEventListener('pointerup', end, true)
      win.addEventListener('blur', end)
      node.form?.addEventListener('reset', end)
      move(event)
    }
    node.addEventListener('pointerdown', begin)
    quiet?.addEventListener?.('change', end)
    return () => {
      end()
      node.removeEventListener('pointerdown', begin)
      quiet?.removeEventListener?.('change', end)
    }
  }, [elastic, disabled, min, max, props.form])
  if (
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    max < min ||
    (step !== 'any' && (!Number.isFinite(step) || step <= 0))
  ) {
    throw new RangeError(
      'RangeSlider expects finite ordered bounds and a positive step or "any".',
    )
  }
  const raw = controlled ? value : local
  const points = prepareStops(stops, min, max)
  const candidate = Number.isFinite(raw) ? raw : min
  const current = points
    ? points.nearest(candidate)
    : snap(candidate, min, max, step)
  const magnet = useMagnet(input, points, props, min, max, current, disabled)
  const ratio = (n) => (max === min ? 0 : (n - min) / (max - min))
  const fraction = magnet.preview ?? ratio(current)
  const near = points?.nearest(min + fraction * (max - min))
  const display = formatValue ? formatValue(current) : String(current) + unit
  return (
    <div
      dir={props.dir}
      className="fox-range"
      data-elastic={elastic || undefined}
      data-magnetic={points ? 'true' : undefined}
      data-scrubbing={magnet.preview != null || undefined}
      data-disabled={disabled || undefined}
    >
      <div className="fox-range__head">
        <label htmlFor={inputId}>{label}</label>
        <span aria-hidden="true">{display}</span>
      </div>
      <div className="fox-range__bed">
        <input
          {...props}
          {...magnet.bindings}
          ref={input}
          id={inputId}
          disabled={disabled}
          type="range"
          min={min}
          max={max}
          step={points ? 'any' : step}
          value={current}
          aria-valuetext={props['aria-valuetext'] ?? display}
          onChange={(event) => {
            if (points) {
              const next = points.nearest(event.currentTarget.valueAsNumber)
              event.currentTarget.valueAsNumber = next
              if (next === current) return
            }
            if (!controlled) setLocal(event.currentTarget.valueAsNumber)
            onChange?.(event)
          }}
        />
        <div
          aria-hidden="true"
          className="fox-range__scale"
          style={{ '--fox-range-position': fraction * 100 + '%' }}
        >
          {wake ? (
            <Wake fraction={fraction} />
          ) : (
            <div className="fox-range__fill" />
          )}
          {points?.all.map((s) => (
            <i
              className="fox-range__stop"
              key={s.value}
              style={{ insetInlineStart: ratio(s.value) * 100 + '%' }}
              data-disabled={s.disabled || undefined}
              data-near={s.value === near || undefined}
            />
          ))}
          <span className="fox-range__pin" />
        </div>
      </div>
    </div>
  )
})
