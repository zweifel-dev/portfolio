import { useEffect, useRef } from 'react'
import { PhysicalStage, fraction, typeSize } from './PhysicalStage.jsx'
import { useDrawable } from './useDrawable.js'
import { workSurface, ease } from './workSurface.js'
import './OpticalStage.css'

function ImagePlane({
  p,
  aim,
  draw,
  scene,
  effect,
  word,
  amount,
  selection,
  children,
  rendering,
  continuity,
  controls,
}) {
  const memory = useRef(null)
  const ready = p >= 0.999 && !continuity
  const { content } = useDrawable(rendering, (frame) => {
    // A drawable child is the sole source of text, layout and hit targets.
    // Only the decorative layers are cached. Never cache live page pixels.
    if (ready) return
    const key = JSON.stringify([
      frame.width,
      frame.height,
      effect,
      word,
      amount,
      selection,
    ])
    if (memory.current?.key !== key)
      memory.current = { key, cache: Object.create(null) }
    const surface = workSurface(frame, memory.current.cache, true)
    const { c, snapshot, W, H } = surface
    const end = continuity ? 0 : ease(0.855, 1, p)
    const source = end > 0 ? snapshot() : null
    draw(surface, {
      p,
      continuity,
      aim,
      effect,
      word,
      amount: fraction(amount / 100),
      selection,
    })
    if (source) {
      c.globalAlpha = end
      c.drawImage(source, 0, 0, W, H)
    }
  })
  useEffect(() => {
    content.current.inert = !ready
  }, [ready, content])
  return (
    <div
      className={'fox-stage__layer fox-optic fox-optic--' + scene}
      data-ready={ready}
      data-effect={effect}
      style={{
        '--phase': p,
        '--left': 100 * p + '%',
        '--energy': amount / 100,
        ...typeSize(word),
      }}
    >
      <div ref={content} className="fox-stage__source fox-optic-source">
        {children ?? (
          <div className="fox-optic-print">
            <small>IRIS &nbsp; / &nbsp; OPTICAL STUDIES</small>
            <strong>{word}</strong>
            <span>LIGHT &nbsp; · &nbsp; FORM &nbsp; · &nbsp; SPACE</span>
          </div>
        )}
      </div>
      <div className="fox-optic-cover" aria-hidden="true">
        <strong>{word}</strong>
      </div>
      {controls}
    </div>
  )
}
export function OpticalStage({
  draw,
  scene,
  effect,
  word,
  amount,
  children,
  rendering = 'auto',
  selection = 0,
  controls,
  continuity = false,
  ...props
}) {
  const standalone =
    !Number.isFinite(props.progress) &&
    (props.mode == null ||
      props.mode === 'interactive' ||
      (props.mode === 'scroll' && props.inline))
  return (
    <PhysicalStage {...props}>
      {(p, aim, still) => (
        <ImagePlane
          {...{
            p,
            aim,
            draw,
            scene,
            effect,
            word,
            amount,
            selection,
            children,
            rendering,
            continuity: continuity && !still,
          }}
          controls={standalone ? controls : null}
        />
      )}
    </PhysicalStage>
  )
}
export function OpticalPicker({ label, values, selected, change }) {
  return (
    <label className="fox-optic-picker">
      {label}
      <select value={selected} onChange={(e) => change(Number(e.target.value))}>
        {values.map((title, i) => (
          <option key={i} value={i}>
            {title}
          </option>
        ))}
      </select>
    </label>
  )
}
