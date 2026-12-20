import { useState } from 'react'
import { OpticalStage, OpticalPicker } from '../_shared/OpticalStage.jsx'
import { OpticalPrint } from '../_shared/OpticalPrint.jsx'
import { places, printScene, titles } from '../_shared/opticalLandscape.js'
import { background, plate, white } from '../_shared/opticalLight.js'
import {
  clamp,
  ease,
  fade,
  local,
  mix,
  rect,
  type,
} from '../_shared/workSurface.js'
import './GalleryFlight.css'

function draw(surface, { p, effect, aim, amount, selection }) {
  const { c, W, H, layer, show, snapshot } = surface
  const destination = snapshot()
  background(surface)
  const travel = ease(0, 0.84, p),
    end = ease(0.68, 0.95, p)
  const gap = 0.46 + 0.63 * amount,
    focus = travel * 4.18
  const size = Math.min(W * 0.58, H * 0.9)
  const step = selection % 5
  // Project far to near. The center plane is an up-to-date snapshot of
  // the selected section and lands at its original DOM dimensions.
  for (let i = 4; i >= 0; i--) {
    const j = (step + i + 1) % 5
    const a = i % 2 ? 1 : -1
    const z = 1 + (i - focus) * gap
    const last = i === 4
    let s = 1 / Math.max(0.25, z),
      x = last ? 0 : a * 0.36 * W * s,
      y = (i - 4) * a * H * 0.045 * s
    let tilt = 0,
      skew = last ? 0 : a * 0.14,
      opacity = clamp((z - 0.28) * 3.1)
    if (effect === 'arc') {
      const angle = (i - focus) * 0.87
      x = Math.sin(angle) * W * 0.52
      s = 0.76 + Math.cos(angle) * 0.33
      y = 0
      skew = 0.24 * Math.sin(angle)
      opacity = 1 - ease(1.35, 2.45, Math.abs(angle))
    }
    if (effect === 'stack') {
      const lift = ease(i - 0.12, i + 0.81, focus)
      x = lift * a * W * 0.95
      y = (-0.08 * i + 0.18 - lift) * H * 0.56
      s = 1 - 0.065 * (i - focus)
      tilt = a * (0.11 + lift)
      skew = 0
      opacity = 1 - lift
    }
    if (effect === 'helix') {
      const angle = 3.4 * i + travel * 5
      x = Math.cos(angle) * W * 0.32 * s
      y = Math.sin(angle) * H * 0.31 * s
      tilt = 0.2 * Math.sin(angle)
    }
    if (effect === 'contact') {
      s = 0.54 + travel * 0.4
      x = last ? 0 : W * [-0.31, 0.31, -0.31, 0.31][i]
      y = last ? 0 : H * [-0.24, -0.24, 0.24, 0.24][i]
      skew = 0
      opacity = last ? 1 : 1 - end
    }
    if (!last && opacity <= 0) continue
    if (last) opacity = 1
    else opacity *= 1 - end
    const v = last ? end : 0
    const w = mix(size * s, W, v),
      h = mix(size * 0.64 * s, H, v)
    x += (aim[0] - 0.5) * W * 0.13 * s
    y += (aim[1] - 0.5) * H * 0.1 * s
    fade(c, opacity, () =>
      local(
        c,
        W / 2 + x * (1 - v),
        H * 0.47 + y * (1 - v) + H * 0.03 * v,
        tilt * (1 - v),
        1,
        () => {
          c.transform(1, skew * (1 - v), 0, 1, 0, 0)
          const edge = 6 * (1 - v)
          c.shadowColor = '#0008'
          c.shadowBlur = 14
          rect(
            c,
            -w / 2 - edge,
            -h / 2 - edge,
            w + edge * 2,
            h + edge * 2,
            white,
          )
          c.shadowBlur = 0
          const image = last
            ? destination
            : layer(
                'poster' + j,
                (g, w, h) => printScene(g, w, h, places[j]),
                550,
                352,
                1.25,
              )
          show(image, -w / 2, -h / 2, w, h)
          if (!last)
            type(
              c,
              '0' + (j + 1),
              -w * 0.43,
              h * 0.36,
              Math.min(28, w * 0.055),
              white,
              'Georgia',
              '400',
            )
        },
      ),
    )
  }
  fade(c, 1 - end, () =>
    plate(surface, 'Print ' + (selection + 1), 'IRIS / ARCHIVE'),
  )
}
function enterGallery(surface, options) {
  draw(surface, options)
  // Continue the focused ridge as a framed print receding into the room.
  if (options.p >= 0.27) return
  const { c, W, H, layer, show } = surface
  const u = ease(0, 0.27, options.p)
  const sheet = layer('arrival', (g, w, h) => printScene(g, w, h, 'alpine'))
  const w = W * (1 - 0.68 * u),
    h = H * (1 - 0.68 * u)
  fade(c, 1 - ease(0.15, 0.27, options.p), () => {
    const x = (W - w) / 2,
      y = (H - h) / 2
    rect(c, x - 5, y - 5, w + 10, h + 10, white)
    show(sheet, x, y, w, h)
  })
}
export function GalleryFlight({
  fromLandscape = false,
  effect = 'hall',
  depth = 68,
  selected = 0,
  projects,
  children,
  ...props
}) {
  const [choice, choose] = useState(selected)
  const list = projects?.length ? projects.map((item) => item.title) : titles
  const index =
    Number.isInteger(choice) && choice >= 0 && choice < list.length ? choice : 0
  return (
    <OpticalStage
      label="Gallery"
      scene="gallery"
      initial={0.43}
      selection={index}
      amount={depth}
      word={list[index]}
      controls={
        <OpticalPicker
          label="Print"
          values={list}
          selected={index}
          change={choose}
        />
      }
      effect={effect}
      draw={fromLandscape ? enterGallery : draw}
      {...props}
    >
      {projects?.length
        ? projects.map((project, i) => (
            <div
              key={project.id ?? i}
              hidden={i !== index}
              className="fox-gallery-project"
            >
              {project.content}
            </div>
          ))
        : (children ?? <OpticalPrint title={list[index]} index={index} />)}
    </OpticalStage>
  )
}
