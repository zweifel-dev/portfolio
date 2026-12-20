import { forwardRef, useEffect, useRef, useState } from 'react'
import './PhotoLightbox.css'

const clamp = (x) => Math.min(1, Math.max(0, x))

export const PhotoLightbox = forwardRef(function PhotoLightbox(
  { src, ...props },
  ref,
) {
  return <Print key={src} src={src} root={ref} {...props} />
})

function Print({
  root,
  src,
  alt,
  caption,
  open,
  defaultOpen = false,
  onOpenChange,
  motion = true,
  disabled = false,
  className = '',
  ...props
}) {
  const [local, setLocal] = useState(defaultOpen)
  const [status, setStatus] = useState(src ? 'loading' : 'error')
  const trigger = useRef(null),
    photo = useRef(null),
    dialog = useRef(null),
    print = useRef(null)
  const progress = useRef(0),
    origin = useRef({ x: 0.65, y: 0.35 })
  const ready = status === 'ready' && !disabled
  const expanded = ready && (open ?? local)
  function request(next) {
    if (open == null) setLocal(next)
    onOpenChange?.(next)
  }
  useEffect(() => {
    const n = photo.current
    if (n?.complete && n.naturalWidth) setStatus('ready')
    const modal = dialog.current
    return () => {
      if (modal.open) modal.close()
    }
  }, [])
  useEffect(() => {
    const thumb = trigger.current,
      modal = dialog.current,
      panel = print.current
    if (!expanded && !modal.open) return
    if (!modal.open) modal.showModal()
    const view = modal.ownerDocument.defaultView
    const quiet = view.matchMedia?.(
      '(prefers-reduced-motion: reduce), (forced-colors: active)',
    )
    const target = expanded ? 1 : 0
    let frame, last
    function draw() {
      if (!modal.open) return
      const t = progress.current
      const p = t * t * (3 - 2 * t)
      const lift = p === 1 ? 0 : Math.sin(Math.PI * p)
      const start = thumb.getBoundingClientRect()
      const w = modal.clientWidth,
        h = modal.clientHeight
      const ratio =
        photo.current?.naturalWidth / photo.current?.naturalHeight || 1
      const width = Math.min(w * 0.91, Math.max(1, h - 154) * ratio, 1440)
      const height = width / ratio
      const x = start.left * (1 - p) + ((w - width) / 2) * p
      const y = start.top * (1 - p) + ((h - height) / 2) * p - 24 * lift
      const a = (origin.current.x - 0.5) * 2,
        b = (origin.current.y - 0.5) * 2
      const bank = lift * (a < 0 ? 1 : -1) * (7 + Math.abs(a) * 14)
      Object.assign(panel.style, {
        width: start.width * (1 - p) + width * p + 'px',
        height: start.height * (1 - p) + height * p + 'px',
        borderRadius: 18 - 11 * p + 'px',
        transform:
          'translate3d(' +
          x +
          'px,' +
          y +
          'px,0) perspective(1250px) rotateY(' +
          bank +
          'deg) rotateX(' +
          (b * 10 - 6) * lift +
          'deg) rotateZ(' +
          -bank * 0.16 +
          'deg)',
      })
      panel.style.setProperty('--sweep', -110 + p * 225 + '%')
      panel.style.setProperty('--glint', lift * 0.62)
      modal.style.setProperty('--lift', p)
      modal.dataset.phase =
        t === target
          ? expanded
            ? 'open'
            : 'closed'
          : expanded
            ? 'opening'
            : 'closing'
      if (!expanded && t === 0) {
        modal.close()
        thumb.focus({ preventScroll: true })
      }
    }
    function tick(now) {
      if (!motion || quiet?.matches || !view.requestAnimationFrame)
        progress.current = target
      else {
        const dt = Math.max(0, Math.min(64, now - last))
        progress.current = clamp(
          progress.current + (expanded ? dt / 585 : -dt / 465),
        )
      }
      last = now
      draw()
      if (progress.current !== target) frame = view.requestAnimationFrame(tick)
    }
    function start() {
      view.cancelAnimationFrame?.(frame)
      last = view.performance.now()
      tick(last)
    }
    start()
    quiet?.addEventListener?.('change', start)
    view.addEventListener('resize', draw)
    return () => {
      quiet?.removeEventListener?.('change', start)
      view.removeEventListener('resize', draw)
      view.cancelAnimationFrame?.(frame)
    }
  }, [expanded, motion])
  function dismiss() {
    if (expanded) request(false)
  }
  function fail() {
    if (expanded) request(false)
    setStatus('error')
  }
  return (
    <div
      {...props}
      className={['fox-lightbox', className].filter(Boolean).join(' ')}
      ref={root}
    >
      <button
        type="button"
        ref={trigger}
        className="fox-lightbox__thumbnail"
        aria-haspopup="dialog"
        aria-expanded={expanded}
        aria-label={status === 'error' ? 'Image unavailable' : 'Enlarge ' + alt}
        disabled={!ready}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          origin.current =
            e.detail && rect.width && rect.height
              ? {
                  x: clamp((e.clientX - rect.left) / rect.width),
                  y: clamp((e.clientY - rect.top) / rect.height),
                }
              : { x: 0.7, y: 0.24 }
          request(true)
        }}
      >
        {status === 'error' ? (
          <span role="status">Image unavailable</span>
        ) : (
          <img
            ref={photo}
            src={src}
            alt={alt}
            onLoad={() => setStatus('ready')}
            onError={fail}
          />
        )}
        {ready && (
          <span className="fox-lightbox__badge" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            >
              <path d="M3 8V3h5M12 3h5v5M3 12v5h5M17 12v5h-5M7 10h6M10 7v6" />
            </svg>
          </span>
        )}
      </button>
      {caption && <div className="fox-lightbox__legend">{caption}</div>}
      <dialog
        className="fox-lightbox__viewer"
        ref={dialog}
        aria-label={alt}
        onCancel={(e) => {
          e.preventDefault()
          dismiss()
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dismiss()
        }}
      >
        <div className="fox-lightbox__print" ref={print}>
          {src && <img src={src} alt={alt} draggable="false" />}
        </div>
        <button
          className="fox-lightbox__close"
          aria-label="Close image"
          type="button"
          onClick={dismiss}
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M4 4l12 12M4 16L16 4" />
          </svg>
        </button>
        {caption && <div className="fox-lightbox__caption">{caption}</div>}
      </dialog>
    </div>
  )
}
