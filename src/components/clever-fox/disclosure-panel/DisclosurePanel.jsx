import {
  forwardRef,
  useRef,
  useImperativeHandle,
  useId,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react'
import './DisclosurePanel.css'

const usePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect
export const DisclosurePanel = /* @__PURE__ */ forwardRef(
  function DisclosurePanel(
    {
      label = 'Details',
      open,
      defaultOpen = false,
      onOpenChange,
      motion = true,
      disabled = false,
      summary,
      children,
      className,
      ...props
    },
    ref,
  ) {
    const [local, set] = useState(Boolean(defaultOpen))
    const expanded = Boolean(open ?? local)
    const id = useId()
    const key = useRef(null),
      region = useRef(null)
    useImperativeHandle(ref, () => key.current, [])
    usePaint(() => {
      const panel = region.current
      // Move focus before applying inert, including on externally controlled close.
      if (!expanded && panel.contains(panel.ownerDocument.activeElement))
        key.current.focus({ preventScroll: true })
      panel.toggleAttribute('inert', !expanded)
    }, [expanded])
    function request(next, event) {
      if (disabled || event.defaultPrevented) return
      if (open == null) set(next)
      onOpenChange?.(next, event)
    }
    return (
      <div
        {...props}
        className={['fox-reveal', className].filter(Boolean).join(' ')}
        data-motion={motion}
        data-open={expanded}
        onKeyDown={(event) => {
          props.onKeyDown?.(event)
          if (
            expanded &&
            event.key === 'Escape' &&
            !event.defaultPrevented &&
            !disabled
          ) {
            event.stopPropagation()
            request(false, event)
            event.preventDefault()
          }
        }}
      >
        <button
          type="button"
          id={id + '-key'}
          ref={key}
          disabled={disabled}
          className="fox-reveal__key"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={(event) => request(!expanded, event)}
        >
          <span className="fox-reveal__label">{label}</span>
          {summary != null && (
            <span className="fox-reveal__summary">{summary}</span>
          )}
          <span className="fox-reveal__latch" aria-hidden="true">
            <span />
          </span>
        </button>
        <div
          className="fox-reveal__gate"
          id={id}
          role="region"
          ref={region}
          aria-labelledby={id + '-key'}
          aria-hidden={!expanded}
        >
          <div className="fox-reveal__cut">
            <div className="fox-reveal__tray">
              <div className="fox-reveal__content">{children}</div>
              <div className="fox-reveal__lip" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    )
  },
)
