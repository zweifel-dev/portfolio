import { forwardRef, useEffect, useRef, useState } from 'react'
import { Button } from '../button/index.js'
import './ClipboardButton.css'

function CopyMark() {
  return (
    <svg
      className="fox-clipboard__mark"
      width="1.35em"
      height="1.35em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        className="fox-clipboard__back"
        d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1"
      />
      <g className="fox-clipboard__page">
        <path d="M10 7h7l5 5v8a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
        <path d="M17 7v4a1 1 0 0 0 1 1h4" />
      </g>
      <path
        className="fox-clipboard__check"
        pathLength="1"
        d="m4 12 5 5L20 6"
        strokeWidth="2.75"
      />
      <path
        className="fox-clipboard__rays"
        d="M12 1v-3 M5 5 2 2 M19 19l3 3 M12 23v3 M23 12h3 M1 12h-3"
        strokeWidth="1.7"
      />
      <path
        className="fox-clipboard__retry"
        d="M20 8a9 9 0 1 0 .5 7M20 3v6h-6"
      />
    </svg>
  )
}

export const ClipboardButton = /* @__PURE__ */ forwardRef(
  function ClipboardButton(
    {
      text,
      children = 'Copy',
      className,
      pending = false,
      iconOnly = false,
      onClick,
      onCopied,
      onCopyError,
      ...props
    },
    ref,
  ) {
    const [result, setResult] = useState(null)
    const [writing, setWriting] = useState(false)
    const inFlight = useRef(false)
    const state = result?.text === text ? result?.state : undefined

    useEffect(() => {
      if (result?.state !== 'copied') return
      const timer = setTimeout(() => setResult(null), 1600)
      return () => clearTimeout(timer)
    }, [result])

    async function copy(event) {
      if (inFlight.current) return
      onClick?.(event)
      if (event.defaultPrevented) return
      inFlight.current = true
      setResult(null)
      setWriting(true)
      try {
        if (typeof text !== 'string') throw new TypeError('Copy requires text')
        // Keep this call on the activating event's stack for browser permissions.
        await navigator.clipboard.writeText(text)
      } catch (error) {
        setResult({ text, state: 'error' })
        onCopyError?.(error)
        return
      } finally {
        inFlight.current = false
        setWriting(false)
      }
      setResult({ text, state: 'copied' })
      onCopied?.(text)
    }

    return (
      <>
        <Button
          {...props}
          ref={ref}
          className={['fox-clipboard', className].filter(Boolean).join(' ')}
          iconOnly={iconOnly}
          pending={pending || writing}
          aria-disabled={state === 'copied' || props['aria-disabled']}
          aria-label={props['aria-label'] ?? (iconOnly ? 'Copy' : undefined)}
          data-copy-state={writing ? 'writing' : (state ?? 'idle')}
          onClick={copy}
        >
          <CopyMark />
          {!iconOnly && (
            <span className="fox-clipboard__caption">
              <span>{children}</span>
              <span aria-hidden="true">Copied</span>
              <span aria-hidden="true">Retry copy</span>
            </span>
          )}
        </Button>
        <span
          className="fox-clipboard__status"
          role="status"
          aria-atomic="true"
        >
          {state === 'copied' && 'Copied to clipboard.'}
          {state === 'error' &&
            'Copy failed. Try again or select the text manually.'}
        </span>
      </>
    )
  },
)
