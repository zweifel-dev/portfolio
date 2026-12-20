import { Popover } from '../popover/index.js'
import { forwardRef, useState, useRef } from 'react'
import './PreviewLink.css'

function Print({ src, alt = '', fallback }) {
  const [failed, fail] = useState(null)
  return (
    <span className="fox-print__paper">
      {src && src !== failed ? (
        <img draggable={false} alt={alt} src={src} onError={() => fail(src)} />
      ) : (
        <span className="fox-print__missing">
          {fallback || 'Preview unavailable'}
        </span>
      )}
      <span className="fox-print__flare" aria-hidden="true" />
    </span>
  )
}

export const PreviewLink = /* @__PURE__ */ forwardRef(function PreviewLink(
  {
    children,
    href,
    src,
    preview,
    current = false,
    motion = true,
    className,
    onPointerMove,
    onPointerLeave,
    ...props
  },
  ref,
) {
  const print = useRef(null)
  function steer(e) {
    onPointerMove?.(e)
    if (!motion || e.defaultPrevented || e.pointerType === 'touch') return
    const box = e.currentTarget.getBoundingClientRect()
    const unit = (n) => Math.min(1, Math.max(-1, n * 2 - 1))
    const x = unit((e.clientX - box.left) / box.width)
    const y = unit((e.clientY - box.top) / box.height)
    print.current.style.setProperty('--fox-print-x', x)
    print.current.style.setProperty('--fox-print-y', y)
  }
  const link = (
    <a
      {...props}
      ref={ref}
      href={href}
      className={['fox-print', className].filter(Boolean).join(' ')}
      aria-current={current ? 'page' : props['aria-current']}
      data-motion={motion ? 'auto' : 'off'}
      onPointerMove={steer}
      onPointerLeave={(e) => {
        print.current.style.removeProperty('--fox-print-x')
        print.current.style.removeProperty('--fox-print-y')
        onPointerLeave?.(e)
      }}
    >
      <span className="fox-print__name">{children}</span>
      <span className="fox-print__stage" aria-hidden="true" ref={print}>
        <span className="fox-print__negative" />
        <Print src={src} fallback="—" />
      </span>
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <path d="M3 15 15 3M4 3h11v11" />
      </svg>
    </a>
  )
  if (!preview) return link
  return (
    <div className="fox-print-pair">
      {link}
      <Popover
        label={preview.label ?? 'Preview'}
        heading={preview.title ?? 'Link preview'}
        motion={motion}
      >
        <div className="fox-proof" data-motion={motion ? 'auto' : 'off'}>
          <Print src={src} alt={preview.alt} fallback={preview.fallback} />
          {preview.description && <span>{preview.description}</span>}
        </div>
      </Popover>
    </div>
  )
})
