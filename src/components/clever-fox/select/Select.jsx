import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import '../smart-field/SmartField.css'
import './Select.css'

function option(item) {
  const { value, label, disabled } =
    typeof item === 'string' ? { value: item, label: item } : item
  return (
    <option key={value} value={value} disabled={disabled}>
      {label}
    </option>
  )
}

export const Select = /* @__PURE__ */ forwardRef(function Select(
  {
    label,
    description,
    error,
    placeholder,
    options,
    children,
    className,
    id,
    required,
    value,
    defaultValue,
    variant = 'native',
    ...props
  },
  ref,
) {
  const uid = useId()
  const inputId = id ?? uid
  const errorId = uid + '-error'
  const descriptionId = description ? uid + '-description' : undefined
  const select = useRef(null)
  const [selection, setSelection] = useState(null)
  useImperativeHandle(ref, () => select.current, [])

  useEffect(() => {
    if (variant !== 'glide') return
    const field = select.current
    let current
    function aim(event) {
      const row =
        event.target.closest?.('option') ??
        (event.target === field ? field.selectedOptions[0] : null)
      if (!row || row.matches(':disabled') || !row.offsetHeight) return
      current = row
      const top = row.getBoundingClientRect().top
      // Both offsets share the picker's coordinate system, including while
      // a viewport collision flips it or the native list scrolls.
      const y = row.offsetTop - field.firstElementChild.offsetTop + 4
      const side = top < field.getBoundingClientRect().top ? 'above' : 'below'
      field.dataset.side = side
      field.style.setProperty('--fox-glide-y', y + 'px')
      field.style.setProperty('--fox-glide-height', row.offsetHeight + 'px')
      field.dataset.activeIndex = String(row.index)
    }
    const resize =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => {
            if (current && field.contains(current)) aim({ target: current })
          })
        : null
    resize?.observe(field)
    for (const row of field.options) resize?.observe(row)
    field.addEventListener('focusin', aim)
    field.addEventListener('pointermove', aim)
    field.addEventListener('pointerdown', aim)
    return () => {
      resize?.disconnect()
      field.removeEventListener('focusin', aim)
      field.removeEventListener('pointermove', aim)
      field.removeEventListener('pointerdown', aim)
      field.style.removeProperty('--fox-glide-y')
      field.style.removeProperty('--fox-glide-height')
      delete field.dataset.activeIndex
      delete field.dataset.side
    }
  }, [variant])

  // Keep native reset aligned with the latest controlled selection. The
  // browser owns the default selection for uncontrolled fields.
  useEffect(() => {
    if (value == null) return
    for (const item of select.current.options) {
      if (item.defaultSelected !== item.selected) {
        item.defaultSelected = item.selected
      }
    }
  }, [value, children, options])

  const initialValue = defaultValue ?? (placeholder != null ? '' : undefined)
  return (
    <div className="fox-field">
      {label != null && (
        <label htmlFor={inputId} className="fox-field__label">
          {label}
          {required && (
            <span aria-hidden="true" className="fox-field__required">
              {' '}
              *
            </span>
          )}
        </label>
      )}
      <div className="fox-field__control">
        <select
          {...props}
          onChange={(event) => {
            setSelection(event.currentTarget.value)
            props.onChange?.(event)
          }}
          ref={select}
          id={inputId}
          data-variant={variant === 'glide' ? 'glide' : undefined}
          className={['fox-field__input', 'fox-select', className]
            .filter(Boolean)
            .join(' ')}
          required={required}
          multiple={false}
          size={undefined}
          value={value}
          defaultValue={value == null ? initialValue : undefined}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={
            [error && errorId, descriptionId, props['aria-describedby']]
              .filter(Boolean)
              .join(' ') || undefined
          }
        >
          {placeholder != null && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {children ?? options?.map(option)}
        </select>
        <svg
          className="fox-select__arrow"
          width="20"
          height="20"
          viewBox="0 0 20 20"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <g
            key={selection}
            data-changed={
              (selection !== null &&
                (value == null || String(value) === selection)) ||
              undefined
            }
          >
            <path d="m5 8 5 5 5-5" />
            <path pathLength="1" d="m3 10 5 5 9-10" />
          </g>
        </svg>
      </div>
      {descriptionId && (
        <span className="fox-field__description" id={descriptionId}>
          {description}
        </span>
      )}
      <span className="fox-field__error" id={errorId} aria-live="polite">
        {error || null}
      </span>
    </div>
  )
})
