import { useState } from 'react'
import { OpticalStage, OpticalPicker } from '../_shared/OpticalStage.jsx'
import {
  alpha,
  circle,
  ease,
  fade,
  grad,
  line,
  local,
  mix,
  rect,
  shape,
} from '../_shared/workSurface.js'
import {
  aqua,
  background,
  glow,
  gold,
  ink,
  lilac,
  plate,
  sky,
  steel,
  tau,
  white,
} from '../_shared/opticalLight.js'
import './ExplodedView.css'

const elements = [
  'Assembly',
  'Front rim',
  'Crown glass',
  'Diaphragm',
  'Flint glass',
  'Spacer',
  'Barrel',
  'Mount',
]
const speaker = [
  'Assembly',
  'Dust cap',
  'Surround',
  'Paper cone',
  'Spider',
  'Voice coil',
  'Magnet',
  'Basket',
]
const layers = [
  'Assembly',
  'Display',
  'Cover glass',
  'Touch grid',
  'Diffuser',
  'Backlight',
  'Circuit',
  'Case',
]
const parts = [
  [108, 28],
  [91, 11],
  [98, 19],
  [90, 8],
  [97, 12],
  [110, 56],
  [106, 10],
]
function blades(c, opening) {
  for (let i = 0; i < 9; i++) {
    local(c, 0, 0, (i * tau) / 9, 1, () => {
      const r = 13 + opening * 39
      shape(
        c,
        [
          [0, -91],
          [58, -70],
          [r, 12],
          [r * 0.4, -r],
        ],
        grad(c, 0, -90, 45, 24, steel, ink),
        '#8ca8b36e',
      )
    })
  }
  circle(c, 0, 0, 13 + opening * 39, ink)
}
function element(c, index, q, r, d, voice, p) {
  const glass = !voice && (index === 1 || index === 3)
  const metal = grad(c, 0, -r, 0, r, ink, steel, sky, ink, sky, steel, ink)
  if (!glass) {
    // Sweep the curved side wall from the rear ellipse to the front lip.
    c.fillStyle = metal
    c.beginPath()
    c.ellipse(d, 0, r * q, r, 0, -Math.PI / 2, Math.PI / 2)
    c.lineTo(0, r)
    c.ellipse(0, 0, r * q, r, 0, Math.PI / 2, -Math.PI / 2, true)
    c.fill()
    if (index === 0 || index === 5 || voice) {
      for (let k = -1.5; k < 1.51; k += 0.056) {
        const u = r * q * Math.cos(k),
          v = r * Math.sin(k)
        line(c, u + 2, v, u + d - 2, v, ink, 2)
        line(c, u + 2, v + 1, u + d - 2, v + 1, steel, 0.7)
      }
    }
    if (index === 5)
      fade(c, 1, () => {
        c.translate(d * 0.83, 0)
        c.scale(q, 1)
        rim(c, r, gold, 4)
      })
  }
  c.scale(q, 1)
  if (glass) {
    fade(c, 0.7, () =>
      circle(c, 0, 0, r, grad(c, -r, -r, r, r, aqua, ink, lilac, aqua)),
    )
    rim(c, r, white, 2)
    rim(c, r - 5, aqua, 1)
    circle(
      c,
      -26,
      -29,
      43,
      glow(
        c,
        -26,
        -29,
        43,
        alpha(white, 0.68),
        alpha(aqua, 0.32),
        'transparent',
      ),
    )
    c.beginPath()
    c.arc(0, 0, r - 11, 3.4, 5.1)
    c.strokeStyle = white
    c.lineWidth = 4
    c.stroke()
    return
  }
  circle(c, 0, 0, r, grad(c, -r, -r, r, r, steel, ink, sky, ink))
  rim(c, r, steel, 2)
  rim(c, r - 5, white, 1)
  circle(c, 0, 0, r - 17, ink)
  rim(c, r - 17, !index ? gold : steel, 2)
  if (voice) {
    const copper = index === 4 || index === 0
    circle(
      c,
      0,
      0,
      r - 18,
      glow(
        c,
        -19,
        -33,
        r,
        copper ? '#ffdfab' : steel,
        copper ? '#c26838' : sky,
        ink,
      ),
    )
    if (index === 0 || index === 2)
      circle(c, 0, 0, r * 0.38, glow(c, -8, -12, 55, steel, sky, ink))
    for (let j = 0; j < 7; j++) rim(c, r - 18 - 4 * j, '#0b101a75', 2)
  } else if (index === 2) blades(c, p)
  else if (!index) {
    circle(
      c,
      0,
      0,
      r * 0.76,
      glow(c, -24, -30, 117, aqua, sky, ink, lilac, sky),
    )
    circle(c, 0, 0, 52, glow(c, 0, 2, 58, ink, ink, sky))
    rim(c, 52, aqua, 1.2)
    circle(c, 0, 0, 31, ink)
    rim(c, 31, steel, 1)
    circle(c, -25, -37, 18, alpha(white, 0.22))
    circle(c, 25, 37, 9, alpha(lilac, 0.4))
  } else circle(c, 0, 0, r - 26, grad(c, 20, -r, -22, r, sky, ink, ink, aqua))
  for (let j = 0; j < 80; j++) {
    c.rotate(tau / 80)
    line(c, 0, r - 7, 0, r - (j % 5 ? 10 : 15), j % 5 ? steel : white, 1.4)
  }
}
function rim(c, r, color, w) {
  c.beginPath()
  c.arc(0, 0, r, 0, tau)
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}
function screen(c, i, q, image) {
  c.transform(q + 0.06, -0.08, 0, 1, 0, 0)
  rect(
    c,
    -168,
    -112,
    336,
    224,
    i === 1 ? '#83e5e559' : i === 3 ? '#b4edffad' : i === 4 ? white : sky,
  )
  c.strokeStyle = i === 0 ? gold : aqua
  c.lineWidth = 2
  c.strokeRect(-168, -112, 336, 224)
  if (!i) c.drawImage(image, -162, -106, 324, 212)
  if (i === 2 || i === 5) {
    for (let x = -160; x < 164; x += 20) line(c, x, -110, x, 110, aqua, 1)
    for (let y = -100; y < 110; y += 20) line(c, -166, y, 166, y, steel, 1)
    if (i === 5)
      for (let j = -2; j <= 2; j++)
        rect(c, j * 59 - 22, j * 27 - 18, 44, 36, ink)
  }
  if (i === 1)
    shape(
      c,
      [
        [-156, -109],
        [-70, -109],
        [79, 111],
        [3, 111],
      ],
      '#ffffff38',
    )
}
function draw(surface, { p, effect, aim, selection, amount, continuity }) {
  const { c, W, H, snapshot } = surface
  const display = effect === 'layers'
  const image = display ? snapshot() : null
  background(surface)
  const u = ease(0.02, 0.74, p),
    travel = continuity ? 0 : ease(0.72, 0.98, p)
  const spread = mix(144, 355 + amount * 269, u)
  const q = mix(0.89, 0.28 + 0.48 * aim[1], u)
  const angle = (aim[1] - 0.5) * 0.63 - 0.16 + (aim[0] - 0.5) * 0.12
  const z = 1 + (1 - u) * 0.33 + travel * 1.16 + (selection ? 0.48 : 0)
  const unit = Math.min(W / 850, H / 470)
  const focus = selection ? selection - 1 : 0
  const offset = (focus / 6 - 0.5) * spread * (selection ? 1 : travel)
  const names = display ? layers : effect === 'speaker' ? speaker : elements
  local(c, W / 2, H * 0.47, angle, unit * z, () => {
    c.translate(-offset, 0)
    if (effect === 'iris') {
      c.scale(1.39, 1.39)
      circle(c, 0, 0, 119, sky)
      rim(c, 119, steel, 7)
      rim(c, 103, gold, 2)
      c.rotate(u * 1.6)
      blades(c, u * (0.3 + 0.7 * amount))
      for (let i = 0; i < 9; i++) {
        c.rotate(tau / 9)
        circle(c, 0, 100, 4, aqua)
      }
      return
    }
    fade(c, 0.58 * u, () => {
      c.setLineDash([5, 7])
      line(c, -407, 0, 407, 0, aqua)
      line(c, -spread / 2, -114, spread / 2, -114, steel)
      line(c, -spread / 2, 114, spread / 2, 114, steel)
    })
    for (let i = 6; i >= 0; i--) {
      let x = spread * (i / 6 - 0.5),
        y = 0,
        s = 1
      if (effect === 'orbit') {
        const a = (i * tau) / 7 + u * 1.44
        x = mix(x, Math.cos(a) * spread * 0.55, u)
        y = Math.sin(a) * u * 122
        s = 1 - 0.36 * u
      }
      const [r, d] = parts[i]
      fade(c, selection && focus !== i ? 0.19 : 1, () =>
        local(c, x, y, 0, s, () => {
          if (display) screen(c, i, q, image)
          else element(c, i, q, r, d, effect === 'speaker', u)
        }),
      )
    }
  })
  plate(
    surface,
    effect === 'iris' ? 'Nine blade iris' : names[selection] || 'Assembly',
    effect === 'layers'
      ? 'DISPLAY / 07'
      : effect === 'speaker'
        ? 'DRIVER / 07'
        : 'IRIS / 50 MM',
  )
}
export function ExplodedView({
  effect = 'lens',
  separation = 72,
  word = 'IRIS',
  ...props
}) {
  const [part, inspect] = useState(0)
  const options =
    effect === 'layers' ? layers : effect === 'speaker' ? speaker : elements
  return (
    <OpticalStage
      label="Assembly"
      scene="lens"
      initial={0.56}
      amount={separation}
      selection={effect === 'iris' || effect === 'orbit' ? 0 : part}
      controls={
        effect !== 'iris' && effect !== 'orbit' ? (
          <OpticalPicker
            label="Inspect"
            values={options}
            selected={part}
            change={inspect}
          />
        ) : null
      }
      {...{ effect, draw, word }}
      {...props}
    />
  )
}
