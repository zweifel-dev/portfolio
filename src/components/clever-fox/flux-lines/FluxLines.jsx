import { forwardRef } from 'react'
import { useBackdrop } from '../_shared/useBackdrop.js'
import './FluxLines.css'

const lanes = Array.from({ length: 38 }, (_, i) => i)
function strand(i, x, y, time, pulse) {
  const t = i / (lanes.length - 1),
    rim = t * 2 - 1
  const side = rim < 0 ? -1 : 1
  const cx = 600 * x,
    cy = 400 * y
  const spread = 98 + 50 * pulse
  const body = 200 + rim * 184
  const drift = 32 * Math.sin(1.1 * time + rim * 3)
  let path = '',
    prev
  for (let j = -1; j <= 41; j++) {
    const u = j * 15
    const dx = (u - cx) / spread
    const wave =
      body + drift + 40 * Math.sin(0.012 * u + 0.59 * time + rim * 1.8)
    const falloff = Math.exp(-0.56 * dx * dx)
    // The two bundles split across the eye and cross again at the exit.
    const orbit = side * (22 + 23 * pulse) + rim * (16 + 14 * Math.cos(dx * 2))
    const curl = dx * 68 * Math.sin(time * 0.88 + rim * 3)
    const v = wave + (cy + orbit + curl - wave) * falloff
    if (j === -1) path = 'M' + u + ' ' + v.toFixed(1)
    else
      path +=
        'Q' +
        (u - 15) +
        ' ' +
        prev.toFixed(1) +
        ' ' +
        (u - 7.5) +
        ' ' +
        ((prev + v) / 2).toFixed(1)
    prev = v
  }
  return path
}
function paint(layer, { x, y, time, pulse }) {
  const tracks = layer.firstElementChild
  for (const i of lanes) {
    const path = tracks.children[i],
      dash = layer.lastElementChild.children[i]
    const d = strand(i, x, y, time, pulse)
    path.setAttribute('d', d)
    dash.setAttribute('d', d)
    const shift = (time * (0.18 + 0.06 * Math.cos(i)) + i * 0.347) % 1
    dash.setAttribute('stroke-dashoffset', i % 2 ? shift : -shift)
    dash.setAttribute('stroke-width', 1.3 + 2 * pulse)
  }
}
export const FluxLines = /* @__PURE__ */ forwardRef(function FluxLines(
  {
    children,
    motion = true,
    paused = false,
    speed = 1,
    interactive = true,
    className = '',
    ...props
  },
  ref,
) {
  const host = useBackdrop(ref, paint, { motion, paused, speed, interactive })
  return (
    <div {...props} className={'fox-flux-lines ' + className} ref={host}>
      <svg
        aria-hidden="true"
        className="fox-flux-lines__layer"
        viewBox="0 0 600 400"
        preserveAspectRatio="none"
        fill="none"
      >
        <g>
          {lanes.map((i) => (
            <path
              key={i}
              pathLength="1"
              d={strand(i, 0.5, 0.5, 0, 0)}
              stroke={i < 19 ? '#fca383' : '#6cfbff'}
              strokeWidth={i % 4 === 0 ? 1.5 : 0.85}
              opacity={0.4 + 0.24 * Math.cos(i * 0.65)}
            />
          ))}
        </g>
        <g strokeLinecap="round">
          {lanes.map((i) => (
            <path
              key={i}
              d={strand(i, 0.5, 0.5, 0, 0)}
              pathLength="1"
              stroke={i < 19 ? '#ffe6bf' : '#e0ffff'}
              strokeDasharray=".072 .928"
              strokeDashoffset={(i % 2 ? 1 : -1) * ((i * 0.347) % 1)}
              strokeWidth={1.3}
            />
          ))}
        </g>
      </svg>
      {children}
    </div>
  )
})
