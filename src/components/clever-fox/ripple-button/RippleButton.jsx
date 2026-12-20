import { forwardRef, useEffect, useRef } from 'react'
import { Button } from '../button/index.js'
import './RippleButton.css'

export const RippleButton = /* @__PURE__ */ forwardRef(function RippleButton(
  {
    children,
    disabled,
    pending,
    className,
    onPointerDown,
    onPointerMove,
    onKeyDown,
    onClick,
    duration = 760,
    ...props
  },
  ref,
) {
  const layer = useRef(null)
  const pressed = useRef(false)
  const blocked =
    disabled || pending || String(props['aria-disabled']) === 'true'
  useEffect(() => {
    const surface = layer.current
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    function clear() {
      for (const wave of [...surface.children]) {
        wave.getAnimations?.().forEach((a) => a.cancel())
        wave.remove()
      }
    }
    if (blocked) clear()
    motion?.addEventListener('change', clear)
    return () => {
      motion?.removeEventListener('change', clear)
      clear()
    }
  }, [blocked])

  function locate(event, center) {
    const el = layer.current
    const rect = el.getBoundingClientRect()
    const x = center ? rect.width / 2 : event.clientX - rect.left
    const y = center ? rect.height / 2 : event.clientY - rect.top
    el.style.setProperty('--hit-x', x + 'px')
    el.style.setProperty('--hit-y', y + 'px')
    return { x, y, rect }
  }

  function ripple(event, center = false) {
    if (
      blocked ||
      event.defaultPrevented ||
      event.currentTarget.matches(':disabled')
    )
      return
    const el = layer.current
    if (
      !el.animate ||
      duration <= 0 ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    )
      return
    const { x, y, rect } = locate(event, center)
    const diameter =
      2 * Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y))
    const wave = document.createElement('i')
    Object.assign(wave.style, {
      left: x + 'px',
      top: y + 'px',
      width: diameter + 'px',
      height: diameter + 'px',
    })
    if (el.childElementCount >= 10) el.firstElementChild.remove()
    el.append(wave)
    const animation = wave.animate(
      [
        { transform: 'translate(-50%,-50%) scale(0.015)', opacity: 1 },
        { opacity: 0.95, offset: 0.38 },
        { transform: 'translate(-50%,-50%) scale(1.18)', opacity: 0 },
      ],
      { duration, easing: 'cubic-bezier(.15,.56,.32,1)' },
    )
    animation.onfinish = animation.oncancel = () => wave.remove()
  }
  return (
    <Button
      {...props}
      ref={ref}
      disabled={disabled}
      pending={pending}
      className={['fox-ripple', className].filter(Boolean).join(' ')}
      onPointerMove={(e) => {
        onPointerMove?.(e)
        if (!blocked && !e.defaultPrevented) locate(e, false)
      }}
      onPointerDown={(e) => {
        pressed.current = false
        onPointerDown?.(e)
        if (e.button === 0) ripple(e)
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (
          [' ', 'Enter'].includes(e.key) &&
          !e.repeat &&
          !e.defaultPrevented
        ) {
          pressed.current = true
          ripple(e, true)
        }
      }}
      onBlur={(e) => {
        pressed.current = false
        props.onBlur?.(e)
      }}
      onClick={(e) => {
        if (!e.detail && !pressed.current) ripple(e, true)
        pressed.current = false
        onClick?.(e)
      }}
    >
      <span className="fox-ripple__surface" aria-hidden="true" ref={layer} />
      {children}
    </Button>
  )
})
