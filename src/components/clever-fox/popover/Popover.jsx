import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import './Popover.css'

const usePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect
const clamp = (n, min, max) => Math.min(Math.max(n, min), Math.max(min, max))
const focusable =
  'button:enabled, input:enabled:not([type=hidden]), select:enabled, textarea:enabled, a[href], [tabindex]:not([tabindex="-1"])'

function place(trigger, panel, preferred, ratio) {
  const rect = trigger.getBoundingClientRect()
  const viewport = window.visualViewport
  const left = viewport?.offsetLeft ?? 0
  const top = viewport?.offsetTop ?? 0
  const width = viewport?.width ?? document.documentElement.clientWidth
  const height = viewport?.height ?? document.documentElement.clientHeight
  const gap = 12
  panel.style.maxWidth = Math.max(0, width - 2 * gap) + 'px'
  const anchor = rect.left + rect.width * ratio
  const boxWidth = panel.offsetWidth
  const x = clamp(
    rect.left + (rect.width - boxWidth) / 2,
    left + gap,
    left + width - gap - boxWidth,
  )
  const [head, content] = panel.firstElementChild.children
  const natural =
    head.offsetHeight + Math.max(content.offsetHeight, content.scrollHeight + 2)
  const below = top + height - rect.bottom - 2 * gap
  const above = rect.top - top - 2 * gap
  const up =
    preferred === 'top'
      ? above >= natural || above >= below
      : below < natural && above > below
  const available = Math.max(0, up ? above : below)
  panel.dataset.side = up ? 'top' : 'bottom'
  panel.style.setProperty(
    '--fox-fold-pin',
    clamp(anchor - x, 18, boxWidth - 18) + 'px',
  )
  panel.style.setProperty(
    '--fox-fold-room',
    Math.max(0, available - head.offsetHeight) + 'px',
  )
  panel.style.left = x + 'px'
  panel.style.top =
    clamp(
      up ? rect.top - gap - panel.offsetHeight : rect.bottom + gap,
      top + gap,
      top + height - gap - panel.offsetHeight,
    ) + 'px'
}

// Both folds share a single timeline so a second press can reverse at the
// current joint angle. The body counter-rotates relative to the lid.
function play(panel, timeline, opening, motion, finished) {
  const media = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let frame
  const goal = opening ? 1 : 0
  const start = timeline.current
  const epoch = performance.now()
  function paint(t) {
    timeline.current = t
    const lift = 1 - Math.pow(1 - t, 2.5)
    const angle = t === 1 ? 0 : 78 * (1 - lift) - 4 * Math.sin(Math.PI * t) ** 2
    panel.style.setProperty('--fox-fold-angle', angle + 'deg')
    panel.style.setProperty('--fox-fold-width', String(0.48 + 0.52 * lift))
    panel.style.setProperty('--fox-fold-shade', String(Math.abs(angle) / 190))
    panel.style.opacity = String(Math.min(1, 6 * t))
  }
  function stop() {
    cancelAnimationFrame(frame)
    media?.removeEventListener?.('change', finish)
  }
  function finish() {
    stop()
    paint(goal)
    if (!opening) finished()
  }
  function advance(now) {
    const delta = Math.max(0, now - epoch) / (opening ? 470 : 290)
    if (delta >= Math.abs(goal - start)) return finish()
    paint(start + (opening ? delta : -delta))
    frame = requestAnimationFrame(advance)
  }
  if (
    !motion ||
    media?.matches ||
    !window.requestAnimationFrame ||
    goal === start
  ) {
    paint(goal)
    if (!opening) finished()
    return
  }
  paint(start)
  frame = requestAnimationFrame(advance)
  media?.addEventListener?.('change', finish)
  return stop
}

export const Popover = /* @__PURE__ */ forwardRef(function Popover(
  {
    label = 'Settings',
    heading = label,
    children,
    open,
    defaultOpen = false,
    onOpenChange,
    placement = 'bottom',
    motion = true,
    disabled = false,
    className,
    onClick,
    ...props
  },
  ref,
) {
  const [inner, setInner] = useState(defaultOpen)
  const visible = !disabled && (open ?? inner)
  const [retained, setRetained] = useState(false)
  const present = visible || retained
  const id = useId()
  const panel = useRef(null)
  const pin = useRef(0.5)
  const time = useRef(0)
  const previous = useRef(false)
  const change = useRef(null)
  const trigger = useRef(null)
  useImperativeHandle(ref, () => trigger.current, [])
  function request(next) {
    if (open == null) setInner(next)
    onOpenChange?.(next)
  }
  usePaint(() => {
    change.current = request
  })

  usePaint(() => {
    if (!present) return
    const layer = panel.current
    const button = trigger.current
    if (layer.showPopover) {
      layer.setAttribute('popover', 'manual')
      if (!layer.matches(':popover-open')) layer.showPopover()
    }
    const sync = () => place(button, layer, placement, pin.current)
    sync()
    const observer = window.ResizeObserver && new ResizeObserver(sync)
    observer?.observe(button)
    observer?.observe(layer)
    window.addEventListener('scroll', sync, true)
    window.addEventListener('resize', sync)
    window.visualViewport?.addEventListener('resize', sync)
    window.visualViewport?.addEventListener('scroll', sync)
    return () => {
      observer?.disconnect()
      window.removeEventListener('scroll', sync, true)
      window.removeEventListener('resize', sync)
      window.visualViewport?.removeEventListener('resize', sync)
      window.visualViewport?.removeEventListener('scroll', sync)
    }
  }, [present, placement])

  usePaint(() => {
    if (!present) return
    const layer = panel.current,
      button = trigger.current
    if (visible) {
      setRetained(true)
      layer.removeAttribute('inert')
      if (!previous.current) {
        place(button, layer, placement, pin.current)
        const targets = layer
          .querySelector('.fox-fold__body')
          .querySelectorAll(focusable)
        for (const target of targets) {
          target.focus({ preventScroll: true })
          if (layer.contains(document.activeElement)) break
        }
        if (!layer.contains(document.activeElement))
          layer.querySelector('button').focus({ preventScroll: true })
      }
    } else {
      if (layer.contains(document.activeElement))
        button.focus({ preventScroll: true })
      layer.setAttribute('inert', '')
    }
    previous.current = visible
    return play(layer, time, visible, motion, () => setRetained(false))
  }, [present, visible, motion, placement])

  usePaint(() => {
    if (!visible) return
    function outside(e) {
      if (
        !panel.current.contains(e.target) &&
        !trigger.current.contains(e.target)
      )
        change.current(false)
    }
    function key(e) {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        e.preventDefault()
        change.current(false)
      }
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', key)
    }
  }, [visible])
  return (
    <>
      <button
        type="button"
        {...props}
        className={['fox-fold-button', className].filter(Boolean).join(' ')}
        ref={trigger}
        data-motion={motion ? 'auto' : 'off'}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={visible}
        aria-controls={present ? id : undefined}
        onClick={(e) => {
          onClick?.(e)
          if (e.defaultPrevented) return
          if (!visible && !retained) {
            const rect = e.currentTarget.getBoundingClientRect()
            pin.current =
              e.detail && rect.width
                ? clamp((e.clientX - rect.left) / rect.width, 0, 1)
                : 0.5
          }
          request(!visible)
        }}
      >
        <span className="fox-fold-button__fan" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>{label}</span>
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        >
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      {present && (
        <div
          id={id}
          ref={panel}
          role="dialog"
          aria-labelledby={id + '-title'}
          className="fox-fold"
          data-open={visible}
          aria-hidden={!visible || undefined}
        >
          <div className="fox-fold__lid">
            <div className="fox-fold__header">
              <strong id={id + '-title'}>{heading}</strong>
              <button
                className="fox-fold__close"
                type="button"
                aria-label="Close"
                onClick={() => request(false)}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <path d="m3 3 10 10m0-10L3 13" />
                </svg>
              </button>
            </div>
            <div className="fox-fold__body">{children}</div>
          </div>
        </div>
      )}
    </>
  )
})
