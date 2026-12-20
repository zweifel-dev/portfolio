import {
  forwardRef,
  useId,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import './Accordion.css'

const usePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect

// Six equal leaves meet at alternating ridges. Each leaf has projected
// height h/6. The hypotenuse and angle keep its endpoints on those ridges.
function paint(row, h, turn, extent) {
  const fraction = extent ? Math.min(1, h / extent) : 1
  const angle = Math.acos(fraction)
  const depth = (Math.sin(angle) * extent) / 6
  const put = (key, value) =>
    row.style.setProperty('--fox-accordion-' + key, value)
  put('height', h + 'px')
  put('leaf', extent / 6 + 'px')
  put('depth', depth + 'px')
  put('angle', angle + 'rad')
  put('turn', turn * 180 + 'deg')
  put('light', Math.sin(angle))
  put('tilt', -angle * 0.42 + 'rad')
}

function useFold(row, button, body, expanded, motion) {
  const pose = useRef(null)
  usePaint(() => {
    const host = row.current
    const content = body.current
    const panel = content.parentElement
    if (!expanded && panel.contains(document.activeElement))
      button.current.focus()
    panel.toggleAttribute('inert', !expanded)
    if (expanded) panel.hidden = false
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let frame,
      previous = -1
    function update() {
      const goal = expanded ? content.offsetHeight : 0
      if (goal === previous) return
      previous = goal
      if (frame != null) cancelAnimationFrame(frame)
      const from = pose.current
      const turn = Number(expanded)
      const extent = Math.max(goal, from?.h ?? 0, content.offsetHeight)
      function settle() {
        delete host.dataset.moving
        const length = expanded ? goal : content.offsetHeight
        pose.current = { h: goal, turn, length }
        paint(host, goal, turn, length)
        panel.hidden = !expanded
      }
      if (
        !motion ||
        !from ||
        reduce?.matches ||
        document.hidden ||
        !window.requestAnimationFrame ||
        goal === from.h
      ) {
        settle()
        return
      }
      host.dataset.moving = goal > from.h ? 'down' : 'up'
      const start = performance.now()
      const duration =
        200 + 265 * Math.min(1, Math.abs(goal - from.h) / (extent || 1))
      const flex = turn === from.turn ? Math.sign(goal - from.h) * 0.095 : 0
      function draw(now) {
        const t = Math.max(0, (now - start) / duration)
        if (t >= 1) return settle()
        const k = t * t * (3 - 2 * t)
        const h = from.h + (goal - from.h) * k
        const degrees =
          from.turn + (turn - from.turn) * k + flex * Math.sin(Math.PI * k)
        // Feed a little extra material into a resize. Ease it back out at
        // the new height so the arrow, shadow and folds all settle together.
        const length =
          from.length +
          (contentHeight - from.length) * k +
          Math.abs(flex) * extent * 2 * Math.sin(Math.PI * k)
        pose.current = { h, turn: degrees, length }
        paint(host, h, degrees, length)
        frame = requestAnimationFrame(draw)
      }
      const contentHeight = content.offsetHeight
      draw(start)
    }
    function refresh() {
      previous = -1
      update()
    }
    update()
    const observer = window.ResizeObserver ? new ResizeObserver(update) : null
    if (expanded) observer?.observe(content)
    if (!observer) window.addEventListener('resize', update)
    reduce?.addEventListener?.('change', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      if (frame != null) cancelAnimationFrame(frame)
      observer?.disconnect()
      if (!observer) window.removeEventListener('resize', update)
      reduce?.removeEventListener?.('change', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [expanded, motion, row, body, button])
}

function Row({ item, expanded, toggle, motion, Heading }) {
  const uid = useId()
  const row = useRef(null),
    button = useRef(null),
    body = useRef(null)
  useFold(row, button, body, expanded, motion)
  function navigate(event) {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    const buttons = [
      ...row.current.parentElement.querySelectorAll(
        ':scope > .fox-accordion__row > .fox-accordion__heading > button:enabled',
      ),
    ]
    const index = buttons.indexOf(button.current)
    const n = buttons.length
    const targets = {
      Home: 0,
      End: n - 1,
      ArrowUp: (index + n - 1) % n,
      ArrowDown: (index + 1) % n,
    }
    if (!Object.hasOwn(targets, event.key)) return
    event.preventDefault()
    buttons[targets[event.key]].focus()
  }
  return (
    <div ref={row} className="fox-accordion__row" data-expanded={expanded}>
      <Heading className="fox-accordion__heading">
        <button
          type="button"
          ref={button}
          id={uid + '-header'}
          aria-expanded={expanded}
          aria-controls={uid + '-panel'}
          disabled={item.disabled}
          onClick={toggle}
          onKeyDown={navigate}
        >
          <span>{item.question}</span>
          <span className="fox-accordion__dial" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path
                d="M5 8L10 13L15 8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </button>
      </Heading>
      <div
        id={uid + '-panel'}
        role="region"
        aria-labelledby={uid + '-header'}
        aria-hidden={!expanded}
        className="fox-accordion__panel"
      >
        <div ref={body} className="fox-accordion__body">
          {item.answer}
        </div>
        <div aria-hidden="true" className="fox-accordion__pleats">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} style={{ top: (100 * i) / 6 + '%' }} />
          ))}
        </div>
      </div>
    </div>
  )
}

export const Accordion = /* @__PURE__ */ forwardRef(function Accordion(
  {
    items = [],
    open,
    defaultOpen = [],
    multiple = false,
    onOpenChange,
    motion = true,
    headingLevel = 3,
    className,
    ...props
  },
  ref,
) {
  const [value, setValue] = useState(defaultOpen)
  const selected = open ?? value
  const available = new Set(items.map((item) => item.id))
  const ids = [
    ...new Set(
      (Array.isArray(selected) ? selected : [selected]).filter((id) =>
        available.has(id),
      ),
    ),
  ]
  const active = multiple ? ids : ids.slice(0, 1)
  const Heading =
    'h' + ([1, 2, 3, 4, 5, 6].includes(headingLevel) ? headingLevel : 3)
  function toggle(id) {
    const next = active.includes(id)
      ? active.filter((v) => v !== id)
      : multiple
        ? [...active, id]
        : [id]
    if (open == null) setValue(next)
    onOpenChange?.(next)
  }
  return (
    <div
      {...props}
      ref={ref}
      className={['fox-accordion', className].filter(Boolean).join(' ')}
    >
      {items.map((item) => (
        <Row
          key={item.id}
          item={item}
          expanded={active.includes(item.id)}
          toggle={() => toggle(item.id)}
          Heading={Heading}
          motion={motion}
        />
      ))}
    </div>
  )
})
