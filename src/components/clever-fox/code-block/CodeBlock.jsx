import { forwardRef, useRef, useEffect } from 'react'
import { ClipboardButton } from '../clipboard-button/index.js'
import './CodeBlock.css'

// A light lexical pass keeps JavaScript examples readable. Text nodes retain
// original whitespace and markup characters never become HTML.
const tokens =
  /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*|\b(?:const|let|var|function|async|await|return|export|default|import|from|if|else|new|true|false|null|class|throw)\b|\b\d+(?:\.\d+)?\b)/g
function paint(line, language) {
  if (!/^(js|jsx|javascript|ts|tsx|typescript|json)$/i.test(language))
    return line
  return line.split(tokens).map((part, i) => {
    if (i % 2 === 0) return part
    const kind = part.startsWith('//')
      ? 'note'
      : /^['"]/.test(part)
        ? 'string'
        : /^\d/.test(part)
          ? 'number'
          : 'key'
    return (
      <span key={i} data-token={kind}>
        {part}
      </span>
    )
  })
}

// Each translucent strip represents a visible line. Folding these independent
// pieces leaves selection, scroll offset and the source itself untouched.
function collect(layer, button, source) {
  const media = window.matchMedia?.(
    '(prefers-reduced-motion: reduce), (forced-colors: active)',
  )
  if (!layer.animate || media?.matches || document.hidden) return
  const box = layer.getBoundingClientRect(),
    sink = button.getBoundingClientRect(),
    viewport = source.getBoundingClientRect()
  const pieces = []
  function stop() {
    for (const animation of pieces) animation.cancel()
    layer.replaceChildren()
    media?.removeEventListener?.('change', stop)
    document.removeEventListener('visibilitychange', stop)
  }
  const rows = source.querySelectorAll('.fox-code-block__line')
  for (const row of rows) {
    const rect = row.getBoundingClientRect()
    if (rect.bottom <= viewport.top) continue
    if (rect.top >= viewport.bottom || pieces.length === 15) break
    const sheet = document.createElement('i')
    const x = viewport.left - box.left + 40,
      y = rect.top - box.top
    const width = Math.max(30, viewport.width - 56)
    const tx = sink.left + sink.width / 2 - box.left - (x + width / 2)
    const ty = sink.top + sink.height / 2 - box.top - (y + rect.height / 2)
    sheet.style.left = x + 'px'
    sheet.style.top = y + 'px'
    sheet.style.width = width + 'px'
    sheet.style.height = rect.height + 'px'
    layer.append(sheet)
    pieces.push(
      sheet.animate(
        [
          {
            opacity: 0,
            transform:
              'perspective(460px) translate3d(0,0,0) rotateX(0deg) scale(1)',
            offset: 0,
          },
          {
            opacity: 0.86,
            transform:
              'perspective(460px) translate3d(0,-4px,18px) rotateX(36deg) scale(.97)',
            offset: 0.19,
          },
          {
            opacity: 0.92,
            transform:
              'perspective(460px) translate3d(' +
              tx * 0.42 +
              'px,' +
              ty * 0.6 +
              'px,48px) rotateX(68deg) rotateZ(-9deg) scale(.6)',
            offset: 0.57,
          },
          {
            opacity: 0,
            transform:
              'perspective(460px) translate3d(' +
              tx +
              'px,' +
              ty +
              'px,0) rotateX(80deg) rotateZ(0deg) scale(.04)',
            offset: 1,
          },
        ],
        {
          duration: 640,
          delay: pieces.length * 34,
          easing: 'cubic-bezier(.36,.12,.18,1)',
          fill: 'both',
        },
      ),
    )
  }
  if (!pieces.length) return
  pieces[pieces.length - 1].onfinish = stop
  media?.addEventListener?.('change', stop)
  document.addEventListener('visibilitychange', stop)
  return stop
}

export const CodeBlock = /* @__PURE__ */ forwardRef(function CodeBlock(
  {
    code = '',
    language = 'Text',
    highlightLines = [],
    label = 'Code snippet',
    motion = true,
    onCopied,
    onCopyError,
    className,
  },
  ref,
) {
  const layer = useRef(null),
    button = useRef(null),
    source = useRef(null),
    cleanup = useRef(null)
  const lines = code.split(/(\r\n|\n|\r)/)
  const selected = new Set(highlightLines)
  useEffect(() => () => cleanup.current?.(), [code, motion])

  function success(text) {
    if (!source.current || source.current.textContent !== text) return
    cleanup.current?.()
    if (motion)
      cleanup.current = collect(layer.current, button.current, source.current)
    onCopied?.(text)
  }
  return (
    <div
      ref={ref}
      className={['fox-code-block', className].filter(Boolean).join(' ')}
      data-motion={motion ? 'on' : 'off'}
    >
      <div className="fox-code-block__header">
        <span>{language}</span>
        <ClipboardButton
          ref={button}
          text={code}
          disabled={!code}
          onCopied={success}
          onCopyError={onCopyError}
          iconOnly
          aria-label="Copy code"
          title="Copy code"
          emphasis="secondary"
        />
      </div>
      <pre ref={source} tabIndex={0} role="region" aria-label={label} dir="ltr">
        <code data-language={language}>
          {lines.map((line, index) => {
            if (index % 2) return line
            const number = index / 2 + 1
            return (
              <span
                className="fox-code-block__line"
                key={index}
                data-line={number}
                data-highlight={selected.has(number) || undefined}
              >
                {paint(line, language)}
              </span>
            )
          })}
        </code>
      </pre>
      <div ref={layer} className="fox-code-block__flight" aria-hidden="true" />
    </div>
  )
})
