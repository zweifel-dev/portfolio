import { forwardRef } from 'react'
import './Button.css'

export const Button = /* @__PURE__ */ forwardRef(function Button(
  {
    children,
    className,
    type = 'button',
    size = 'md',
    emphasis = 'primary',
    pending = false,
    iconOnly = false,
    disabled = false,
    onClick,
    ...props
  },
  ref,
) {
  // A pending control stays in the tab order so a keyboard user can continue
  // from the same place. Native disabled is still available for locked actions.
  const unavailable =
    pending || disabled || String(props['aria-disabled']) === 'true'
  function preventActivation(event) {
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <button
      {...props}
      ref={ref}
      type={type}
      disabled={disabled}
      aria-busy={pending || props['aria-busy']}
      aria-disabled={pending || props['aria-disabled']}
      data-size={size}
      data-emphasis={emphasis}
      data-icon-only={iconOnly || undefined}
      data-pending={pending || undefined}
      className={['fox-button', className].filter(Boolean).join(' ')}
      onClick={unavailable ? preventActivation : onClick}
    >
      <span className="fox-button__content">{children}</span>
      {pending && <span className="fox-button__spinner" aria-hidden="true" />}
    </button>
  )
})
