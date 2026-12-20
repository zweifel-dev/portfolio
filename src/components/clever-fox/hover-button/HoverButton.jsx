import { forwardRef } from 'react'
import { Button } from '../button/index.js'
import './HoverButton.css'

export const HoverButton = /* @__PURE__ */ forwardRef(function HoverButton(
  { children, indicator = 'dot', className, ...props },
  ref,
) {
  return (
    <Button
      {...props}
      ref={ref}
      className={['fox-hover', className].filter(Boolean).join(' ')}
      data-indicator={indicator}
    >
      <span className="fox-hover__label">{children}</span>
      <span className="fox-hover__indicator" aria-hidden="true">
        <span className="fox-hover__track" />
        <svg
          viewBox="0 0 56 40"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        >
          <circle
            className="fox-hover__dot"
            cx="28"
            cy="20"
            r="5"
            fill="currentColor"
            stroke="none"
          />
          <path className="fox-hover__shaft" d="M14 20H42" />
          <g className="fox-hover__head">
            <path className="fox-hover__wing" d="M28 20H16" />
            <path className="fox-hover__wing" d="M28 20H16" />
          </g>
        </svg>
      </span>
    </Button>
  )
})
