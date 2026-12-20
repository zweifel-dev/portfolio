import { useEffect, useRef } from 'react'

// React owns a single persistent content wrapper. Only move that wrapper inside
// its dedicated host, so rendering changes preserve React state and native focus.
// The first render (including SSR) is always the ordinary HTML layout.
export function useDrawable(rendering, composite, onActive, createRenderer) {
  const content = useRef(null)
  const invalidate = useRef(null)
  const draw = useRef(composite)
  useEffect(() => {
    draw.current = composite
    invalidate.current?.()
  })
  useEffect(() => {
    const source = content.current
    if (!source) return
    const host = source.parentElement
    host.dataset.renderer = 'overlay'
    if (rendering !== 'auto' || !window.ResizeObserver) return
    const canvas = document.createElement('canvas')
    canvas.setAttribute('content', 'drawable')
    if (
      canvas.content !== 'drawable' ||
      !canvas.requestPaint ||
      !canvas.moveBefore
    )
      return
    const ctx = createRenderer ? null : canvas.getContext('2d')
    if (!createRenderer && !ctx?.drawElementImage) return
    const forced = window.matchMedia('(forced-colors: active)')
    let active = false,
      failed = false,
      retry = 0,
      buffer,
      renderer
    Object.assign(canvas.style, {
      position: 'absolute',
      inset: '0',
      display: 'block',
      width: '100%',
      height: '100%',
    })
    // A per-instance scratch image is allocated only for effects that resample
    // the live pixels. Never read back page data or duplicate the DOM.
    function snapshot() {
      buffer ??= document.createElement('canvas')
      if (buffer.width !== canvas.width) buffer.width = canvas.width
      if (buffer.height !== canvas.height) buffer.height = canvas.height
      const pen = buffer.getContext('2d')
      pen.globalCompositeOperation = 'copy'
      pen.drawImage(canvas, 0, 0)
      return buffer
    }
    function request() {
      if (active) canvas.requestPaint()
    }
    function paint(event) {
      if (
        !active ||
        forced.matches ||
        !canvas.clientWidth ||
        !canvas.clientHeight
      )
        return
      try {
        const { width, height } = canvas
        if (renderer) {
          renderer.paint(source, draw.current, event.changedElements)
        } else {
          ctx.reset()
          // Exactly one geometry update per frame. Reflections, strips and
          // highlights are additional pixels, never additional hit targets.
          ctx.drawElementImage(source, 0, 0, width, height)
          draw.current({ ctx, width, height, source, snapshot })
        }
        if (host.dataset.renderer !== 'canvas') {
          host.dataset.renderer = 'canvas'
          onActive?.(true)
        }
        retry = 0
      } catch (error) {
        if (!retry && error.name === 'InvalidStateError') {
          retry = requestAnimationFrame(request)
          return
        }
        failed = true
        restore()
      }
    }
    const size = new ResizeObserver(([entry]) => {
      if (!active) return
      const { width, height } = entry.contentRect
      if (!width || !height) return
      const scale = Math.min(
        window.devicePixelRatio || 1,
        2,
        2048 / Math.max(width, height),
      )
      const w = Math.max(1, Math.round(width * scale))
      const h = Math.max(1, Math.round(height * scale))
      if (canvas.width !== w) canvas.width = w
      if (canvas.height !== h) canvas.height = h
      request()
    })
    function restore() {
      active = false
      invalidate.current = null
      if (retry) cancelAnimationFrame(retry)
      retry = 0
      size.disconnect()
      canvas.removeEventListener('paint', paint)
      renderer?.dispose()
      renderer = null
      if (source.parentNode === canvas) {
        host.moveBefore(source, canvas)
        source.removeAttribute('drawable')
      }
      canvas.remove()
      buffer = null
      host.dataset.renderer = 'overlay'
      onActive?.(false)
    }
    function sync() {
      if (forced.matches || failed) return restore()
      if (active) return
      if (createRenderer) {
        try {
          renderer = createRenderer(canvas)
        } catch {
          failed = true
          return restore()
        }
        if (!renderer) return
      }
      host.insertBefore(canvas, source)
      source.setAttribute('drawable', '')
      canvas.moveBefore(source, null)
      active = true
      invalidate.current = request
      canvas.addEventListener('paint', paint)
      size.observe(canvas, { box: 'device-pixel-content-box' })
      request()
    }
    function lost(event) {
      event.preventDefault()
      restore()
    }
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', sync)
    forced.addEventListener('change', sync)
    sync()
    return () => {
      forced.removeEventListener('change', sync)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', sync)
      restore()
    }
  }, [rendering, onActive, createRenderer])
  return { content, invalidate }
}
