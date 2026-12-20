import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  useState,
} from 'react'
import './SegmentedControl.css'

const usePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect

export const SegmentedControl = /* @__PURE__ */ forwardRef(
  function SegmentedControl(
    {
      label,
      directional = false,
      rubber = false,
      options = [],
      name,
      form,
      value,
      defaultValue,
      onChange,
      disabled = false,
      required = false,
      className,
      ...props
    },
    ref,
  ) {
    const groupId = useId()
    const track = useRef(null)
    const [choice, setChoice] = useState({ value: defaultValue })
    const controlled = value !== undefined
    const items = options.map((item) =>
      typeof item === 'string' ? { value: item, label: item } : item,
    )
    const selected = controlled ? value : choice.value
    let index = items.findIndex((item) => item.value === selected)
    if (index === -1 && !controlled && selected !== null) {
      index = items.findIndex((item) => !item.disabled)
    }

    const previous = useRef(index)
    const remainder = useRef(null)
    usePaint(() => {
      const from = previous.current
      previous.current = index
      if (rubber) {
        const marker = track.current?.querySelector('.fox-segmented__indicator')
        const carry = remainder.current
        remainder.current = null
        if (from < 0 || from === index || !marker?.animate) return
        const quiet = window.matchMedia?.(
          '(prefers-reduced-motion: reduce), (forced-colors: active)',
        )
        if (quiet?.matches) return
        const sign = getComputedStyle(marker).direction === 'rtl' ? -1 : 1
        const start = carry?.x ?? sign * from
        const end = sign * index
        // Both ends of the band move independently. Its front reaches the new
        // segment before the back catches up and compresses the surface.
        function pose(x, width, height, offset) {
          return {
            transform:
              'translateX(' +
              x * 100 +
              '%) scale(' +
              width +
              ',' +
              height +
              ')',
            offset,
            easing: 'cubic-bezier(.36,0,.23,1)',
          }
        }
        const band = marker.animate(
          [
            pose(start, carry?.w ?? 1, carry?.h ?? 1, 0),
            pose(
              start + (end - start) * 0.56,
              1 + Math.abs(end - start) * 0.76,
              0.69,
              0.39,
            ),
            pose(end, 0.83, 1.075, 0.68),
            pose(end, 1.045, 0.97, 0.85),
            pose(end, 1, 1, 1),
          ],
          { duration: 520 },
        )
        const stop = () => band.cancel()
        quiet?.addEventListener?.('change', stop)
        return () => {
          if (band.playState === 'running' || band.playState === 'paused') {
            const style = getComputedStyle(marker)
            const matrix = new DOMMatrix(style.transform)
            const width = parseFloat(style.width)
            if (width > 0)
              remainder.current = {
                x: matrix.m41 / width,
                w: matrix.a,
                h: matrix.d,
              }
          }
          quiet?.removeEventListener?.('change', stop)
          stop()
        }
      }
      const slide = track.current?.querySelector('.fox-segmented__slide')
      if (!directional || from === index || from < 0 || !slide?.animate) return
      const quiet = window.matchMedia?.(
        '(prefers-reduced-motion: reduce), (forced-colors: active)',
      )
      if (quiet?.matches) return
      const sign =
        Math.sign(from - index) *
        (getComputedStyle(slide).direction === 'rtl' ? -1 : 1)
      // The selected segment clips the incoming plate. Its leading edge
      // carries a line of light that coasts past the center on arrival.
      const travel = slide.animate(
        [
          {
            transform:
              'translateX(' + sign * 100 + '%) skewX(' + sign * 14 + 'deg)',
          },
          {
            transform:
              'translateX(' + sign * 4 + '%) skewX(' + sign * 3 + 'deg)',
            offset: 0.68,
          },
          { transform: 'none' },
        ],
        { duration: 365, easing: 'cubic-bezier(.28,.73,.28,1)' },
      )
      const light = slide.firstElementChild.animate(
        [
          { transform: 'translateX(' + -sign * 125 + '%)', opacity: 1 },
          { transform: 'translateX(' + sign * 135 + '%)', opacity: 0 },
        ],
        { duration: 440, easing: 'ease-out' },
      )
      function stop() {
        travel.cancel()
        light.cancel()
      }
      quiet?.addEventListener?.('change', stop)
      return () => {
        quiet?.removeEventListener?.('change', stop)
        stop()
      }
    }, [index, directional, rubber])

    useEffect(() => {
      const owner = track.current?.querySelector('input')?.form
      if (!owner) return
      let mounted = true
      function reset(event) {
        // Wait for native reset, including cancellation, then reconcile every
        // radio with the current controlled value or the original default.
        queueMicrotask(() => {
          if (mounted && !event.defaultPrevented)
            setChoice({ value: defaultValue })
        })
      }
      owner.addEventListener('reset', reset)
      return () => {
        mounted = false
        owner.removeEventListener('reset', reset)
      }
    }, [defaultValue, form, options.length])

    if (!items.length) return null
    return (
      <div
        role="radiogroup"
        aria-label={label}
        aria-required={required || undefined}
        aria-disabled={disabled || undefined}
        {...props}
        ref={ref}
        className={['fox-segmented', className].filter(Boolean).join(' ')}
      >
        <div
          className="fox-segmented__track"
          ref={track}
          style={{ '--fox-segments': items.length, '--fox-selection': index }}
        >
          {index >= 0 && (
            <span
              aria-hidden="true"
              className="fox-segmented__indicator"
              data-rubber={rubber || undefined}
              data-directional={(!rubber && directional) || undefined}
            >
              {!rubber && directional && (
                <span className="fox-segmented__slide">
                  <span />
                </span>
              )}
            </span>
          )}
          {items.map((item, i) => (
            <label key={item.value} className="fox-segmented__option">
              <input
                type="radio"
                form={form}
                name={name || groupId}
                value={item.value}
                required={required}
                disabled={disabled || item.disabled}
                checked={i === index}
                onChange={(event) => {
                  if (!event.target.checked) return
                  if (!controlled) setChoice({ value: item.value })
                  onChange?.(item.value, event)
                }}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>
    )
  },
)
