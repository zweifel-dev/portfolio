import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import './Lens.css'

const clamp = (x, low, high) => Math.min(high, Math.max(low, x))
const center = { x: 0.5, y: 0.5 }

// Keep a sharp, constant-power central zone. The rim relaxes back towards
// the unscaled image. Scaling about the pointer preserves registration even
// when the glass reaches an edge. Cache the radial field across frames.
function curvedGlass(canvas, strength, zoom) {
  const texture = canvas.ownerDocument.createElement('canvas')
  const source = texture.getContext?.('2d', { willReadFrequently: true })
  if (!source?.getImageData || !source.createImageData) return null
  let result, field
  return function refract(media, left, top, width, height, px, py) {
    const n = canvas.width
    if (!n) return null
    const s = Math.min(1024, Math.ceil(n * zoom))
    if (result?.width !== n) {
      texture.width = texture.height = s
      result = source.createImageData(n, n)
      field = new Float32Array(n * n)
      for (let j = 0; j < n; j++)
        for (let i = 0; i < n; i++) {
          const r = (Math.hypot(i + 0.5 - n / 2, j + 0.5 - n / 2) * 2) / n
          field[j * n + i] =
            1 / zoom +
            (1 - 1 / zoom) * strength * clamp((r - 0.38) / 0.62, 0, 1) ** 2
        }
    }
    source.clearRect(0, 0, s, s)
    source.drawImage(media, left, top, width, height, 0, 0, s, s)
    const data = source.getImageData(0, 0, s, s).data
    const out = result.data
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const k = j * n + i,
          f = field[k]
        const x = clamp((px + ((i + 0.5) / n - px) * f) * s - 0.5, 0, s - 1)
        const y = clamp((py + ((j + 0.5) / n - py) * f) * s - 0.5, 0, s - 1)
        const ix = Math.floor(x),
          iy = Math.floor(y)
        const a = (iy * s + ix) * 4,
          b = ix === s - 1 ? a : a + 4,
          row = iy === s - 1 ? 0 : s * 4
        const dx = x - ix,
          dy = y - iy
        for (let c = 0; c < 4; c++) {
          out[k * 4 + c] =
            (data[a + c] * (1 - dx) + data[b + c] * dx) * (1 - dy) +
            (data[a + row + c] * (1 - dx) + data[b + row + c] * dx) * dy
        }
      }
    return result
  }
}

function attach({
  stage,
  media,
  lens,
  canvas,
  video,
  zoom,
  diameter,
  distortion,
  position,
  enabled,
  report,
}) {
  const query = window.matchMedia?.('(prefers-reduced-motion: reduce)')
  let visible = true,
    disposed = false,
    ready = false,
    ctx = null
  let job = 0,
    playback = null,
    previous = 0,
    drag = null
  let point = position.current
  let width = 0,
    height = 0,
    size = 0
  const scheduled =
    video && typeof media.requestVideoFrameCallback === 'function'

  let warp = distortion ? curvedGlass(canvas, distortion, zoom) : null
  function paint() {
    if (disposed || !enabled || !visible || !ready || !size || !ctx) return
    const sourceW = video ? media.videoWidth : media.naturalWidth
    const sourceH = video ? media.videoHeight : media.naturalHeight
    if (!sourceW || !sourceH || (video && media.readyState < 2)) return

    const x = point.x * width,
      y = point.y * height
    const left = clamp(x - size / 2, 0, width - size),
      top = clamp(y - size / 2, 0, height - size)
    // When the rim stops against an edge, the point under the pointer must
    // still match. Scale from the pointer's position within the clamped glass.
    const sx = ((x - (x - left) / zoom) * sourceW) / width
    const sy = ((y - (y - top) / zoom) * sourceH) / height
    const sw = (size * sourceW) / (width * zoom),
      sh = (size * sourceH) / (height * zoom)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    let frame
    if (warp) {
      try {
        frame = warp(
          media,
          (left * sourceW) / width,
          (top * sourceH) / height,
          sw * zoom,
          sh * zoom,
          (x - left) / size,
          (y - top) / size,
        )
      } catch {
        // Cross-origin media without CORS can be drawn but cannot be sampled.
        warp = null
      }
    }
    if (frame) ctx.putImageData(frame, 0, 0)
    else ctx.drawImage(media, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
    lens.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)'
    lens.style.setProperty('--fox-lens-shine-x', 44 - point.x * 25 + '%')
    lens.style.setProperty('--fox-lens-shine-y', 23 - point.y * 12 + '%')
    lens.style.setProperty(
      '--fox-lens-angle',
      118 + point.x * 65 - point.y * 46 + 'deg',
    )
    lens.style.setProperty(
      '--fox-lens-shadow',
      Math.round((point.x - 0.5) * 14) + 'px',
    )
  }
  function measure() {
    const r = stage.getBoundingClientRect()
    width = r.width
    height = r.height
    // Even on a phone, leave some source visible on both sides of the rim.
    size = Math.min(width * 0.72, height * 0.72, diameter)
    lens.style.inlineSize = size + 'px'
    lens.style.blockSize = size + 'px'
    const pixels = Math.min(
      distortion ? 384 : 2048,
      Math.round(size * Math.min(3, window.devicePixelRatio || 1)),
    )
    if (canvas.width !== pixels || canvas.height !== pixels) {
      canvas.width = canvas.height = pixels
      if (ctx) ctx.imageSmoothingQuality = 'high'
    }
    paint()
  }
  function cancelMotion() {
    if (job) window.cancelAnimationFrame(job)
    previous = job = 0
  }
  function settle(time) {
    if (disposed || !visible) return
    job = 0
    const dest = position.current
    const a = 1 - Math.exp(-Math.min(60, previous ? time - previous : 16) / 42)
    previous = time
    point = {
      x: point.x + (dest.x - point.x) * a,
      y: point.y + (dest.y - point.y) * a,
    }
    if (
      Math.hypot((dest.x - point.x) * width, (dest.y - point.y) * height) < 0.22
    ) {
      point = dest
      previous = 0
    } else job = window.requestAnimationFrame(settle)
    paint()
  }
  function move(next, instant = false) {
    position.current = { x: clamp(next.x, 0, 1), y: clamp(next.y, 0, 1) }
    if (
      instant ||
      query?.matches ||
      !window.requestAnimationFrame ||
      !visible
    ) {
      cancelMotion()
      point = position.current
      paint()
    } else if (!job) job = window.requestAnimationFrame(settle)
  }
  function pointer(e) {
    if (
      !enabled ||
      !ready ||
      e.isPrimary === false ||
      (drag && e.pointerId !== drag.id)
    )
      return
    if (e.type === 'pointerdown') {
      if (e.button !== 0) return
      drag = { id: e.pointerId, from: position.current }
      if (!media.controls) stage.setPointerCapture?.(e.pointerId)
    }
    if (e.pointerType === 'touch' && !drag) return
    const box = stage.getBoundingClientRect()
    if (!box.width || !box.height) return
    move(
      {
        x: (e.clientX - box.left) / box.width,
        y: (e.clientY - box.top) / box.height,
      },
      !!drag,
    )
  }
  function release(e) {
    if (!drag || drag.id !== e.pointerId) return
    if (e.type !== 'pointerup') move(drag.from)
    drag = null
  }
  function stopPlayback() {
    if (playback === null) return
    if (scheduled) media.cancelVideoFrameCallback?.(playback)
    else window.cancelAnimationFrame(playback)
    playback = null
  }
  function nextFrame() {
    if (
      !video ||
      disposed ||
      !ready ||
      !enabled ||
      !visible ||
      media.paused ||
      media.ended ||
      playback !== null
    )
      return
    function present() {
      playback = null
      paint()
      nextFrame()
    }
    if (scheduled) playback = media.requestVideoFrameCallback(present)
    else if (window.requestAnimationFrame)
      playback = window.requestAnimationFrame(present)
  }
  function loaded() {
    if (disposed) return
    if (!ctx) ctx = canvas.getContext?.('2d')
    ready = !!ctx
    report(ready ? 'ready' : 'unsupported')
    if (ready) {
      measure()
      nextFrame()
    }
  }
  function clear() {
    ready = false
    stopPlayback()
    report('loading')
  }
  function error() {
    ready = false
    stopPlayback()
    report('error')
  }
  function pause() {
    stopPlayback()
    paint()
  }
  function preference() {
    if (query.matches) move(position.current, true)
  }
  const gestures = {
    pointerdown: pointer,
    pointermove: pointer,
    pointerup: release,
    pointercancel: release,
    lostpointercapture: release,
    pointerleave(e) {
      if (media.controls) release(e)
    },
  }
  const events = video
    ? {
        loadeddata: loaded,
        resize: measure,
        seeked: paint,
        playing: nextFrame,
        pause,
        ended: pause,
        emptied: clear,
        error,
      }
    : { load: loaded, error }
  for (const [name, fn] of Object.entries(events))
    media.addEventListener(name, fn)
  for (const [name, fn] of Object.entries(gestures))
    stage.addEventListener(name, fn)
  query?.addEventListener?.('change', preference)
  const resize =
    typeof ResizeObserver !== 'undefined' && new ResizeObserver(measure)
  if (resize) resize.observe(stage)
  else window.addEventListener('resize', measure)
  const viewport =
    typeof IntersectionObserver !== 'undefined' &&
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) {
        point = position.current
        measure()
        nextFrame()
      } else {
        stopPlayback()
        cancelMotion()
      }
    })
  if (viewport) viewport.observe(stage)
  if (video ? media.readyState >= 2 : media.complete && media.naturalWidth)
    loaded()
  else if (video ? media.error : media.complete) error()
  else clear()
  return {
    move,
    dispose() {
      disposed = true
      stopPlayback()
      cancelMotion()
      query?.removeEventListener?.('change', preference)
      resize && resize.disconnect()
      viewport && viewport.disconnect()
      window.removeEventListener('resize', measure)
      for (const [name, fn] of Object.entries(gestures))
        stage.removeEventListener(name, fn)
      for (const [name, fn] of Object.entries(events))
        media.removeEventListener(name, fn)
    },
  }
}

export const Lens = /* @__PURE__ */ forwardRef(function Lens(
  {
    src,
    alt,
    type = 'image',
    zoom = 2.5,
    diameter = 196,
    distortion = 0,
    defaultVisible = true,
    defaultPosition = center,
    mediaProps = {},
    className,
  },
  ref,
) {
  if (
    !Number.isFinite(zoom) ||
    zoom <= 1 ||
    !Number.isFinite(diameter) ||
    diameter <= 0
  )
    throw new RangeError(
      'Lens requires a zoom greater than one and a positive diameter.',
    )
  if (!Number.isFinite(distortion) || distortion < 0 || distortion > 1)
    throw new RangeError('Lens distortion must be between zero and one.')
  const id = useId()
  const [enabled, setEnabled] = useState(defaultVisible)
  const [state, report] = useState('loading')
  const [playing, setPlaying] = useState(false)
  const [message, setMessage] = useState('')
  const stage = useRef(null),
    media = useRef(null),
    canvas = useRef(null),
    lens = useRef(null),
    motion = useRef(null)
  const position = useRef({
    x: Number.isFinite(defaultPosition?.x)
      ? clamp(defaultPosition.x, 0, 1)
      : 0.5,
    y: Number.isFinite(defaultPosition?.y)
      ? clamp(defaultPosition.y, 0, 1)
      : 0.5,
  })
  const video = type === 'video'
  const failed = state === 'error' || (!video && !src)
  useImperativeHandle(ref, () => media.current, [video])
  useEffect(() => {
    motion.current = attach({
      stage: stage.current,
      media: media.current,
      lens: lens.current,
      canvas: canvas.current,
      video,
      zoom,
      diameter,
      distortion,
      position,
      enabled,
      report,
    })
    return () => motion.current.dispose()
  }, [src, video, zoom, diameter, distortion, enabled])
  function key(e) {
    if (e.key === 'Escape') {
      setEnabled(false)
      return
    }
    const step = e.shiftKey ? 0.15 : 0.04
    const { x, y } = position.current
    const targets = {
      ArrowLeft: { x: x - step, y },
      ArrowRight: { x: x + step, y },
      ArrowUp: { x, y: y - step },
      ArrowDown: { x, y: y + step },
      Home: center,
    }
    if (!Object.hasOwn(targets, e.key)) return
    e.preventDefault()
    setEnabled(true)
    motion.current.move(targets[e.key], true)
  }
  async function playback() {
    const player = media.current
    if (!player.paused) {
      player.pause()
      return
    }
    try {
      await player.play()
    } catch {
      setMessage('Video playback is unavailable. Try again.')
    }
  }
  return (
    <div
      className={['fox-lens', className].filter(Boolean).join(' ')}
      data-curved={distortion > 0 || undefined}
      data-state={failed ? 'error' : state}
      data-visible={enabled && !failed && state === 'ready'}
    >
      <div className="fox-lens__stage" ref={stage}>
        {video ? (
          <video
            muted
            playsInline
            {...mediaProps}
            ref={media}
            src={src}
            aria-label={alt}
            onPlay={(e) => {
              setMessage('')
              setPlaying(true)
              mediaProps.onPlay?.(e)
            }}
            onPause={(e) => {
              setPlaying(false)
              mediaProps.onPause?.(e)
            }}
            onEnded={(e) => {
              setPlaying(false)
              mediaProps.onEnded?.(e)
            }}
          />
        ) : (
          <img
            {...mediaProps}
            ref={media}
            src={src || undefined}
            alt={alt}
            draggable={false}
          />
        )}
        <div className="fox-lens__optic" ref={lens} aria-hidden="true">
          <canvas ref={canvas} />
        </div>
      </div>
      <div className="fox-lens__bar">
        {failed ? (
          <span role="status">Media unavailable.</span>
        ) : state === 'unsupported' ? (
          <span role="status">Magnification unavailable.</span>
        ) : (
          <button
            type="button"
            aria-pressed={enabled}
            aria-describedby={id}
            onClick={() => setEnabled(!enabled)}
            onKeyDown={key}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6M7 10h6M10 7v6" />
            </svg>
            Lens {zoom}×
          </button>
        )}
        {!failed && video && !mediaProps.controls && (
          <button type="button" onClick={playback}>
            {playing ? 'Pause video' : 'Play video'}
          </button>
        )}
        {!failed && state !== 'unsupported' && (
          <span id={id}>Drag or use arrow keys · Home centers</span>
        )}
        {message && <span role="status">{message}</span>}
      </div>
    </div>
  )
})
