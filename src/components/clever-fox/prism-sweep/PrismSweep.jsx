import { OpticalStage } from '../_shared/OpticalStage.jsx'
import {
  alpha,
  ease,
  fade,
  grad,
  line,
  rect,
  shape,
} from '../_shared/workSurface.js'
import {
  aqua,
  coral,
  gold,
  lilac,
  plate,
  white,
} from '../_shared/opticalLight.js'
import './PrismSweep.css'

// Refract the browser's own print, preserving the font, ligatures, nested
// markup and images without reading any of their pixel data back into JS.
function draw(surface, { p, aim, effect, amount }) {
  const { c, W, H, snapshot } = surface
  const print = snapshot()
  const u = ease(0, 0.93, p),
    x = W * (u * 1.34 - 0.17),
    y = H * (0.5 + (aim[1] - 0.5) * 0.48)
  const k = Math.sin(u * Math.PI),
    r = Math.min(W * 0.24, H * 0.36),
    power = amount * r * k
  const colors = [coral, gold, aqua, lilac]
  function image(dx = 0, dy = 0, scale = 1) {
    c.drawImage(
      print,
      x * (1 - scale) + dx,
      y * (1 - scale) + dy,
      W * scale,
      H * scale,
    )
  }
  if (effect === 'fluted') {
    const pitch = r * 0.23
    for (let i = 0; i < 48; i++) {
      const a = x + ((i - 24) * pitch) / 4
      const offset = ((i % 4) - 1.5) * power * 0.14
      const w = pitch / 4
      fade(c, k, () => {
        c.beginPath()
        c.rect(a, 0, w + 0.65, H)
        c.clip()
        image(offset, 0, 1 + amount * 0.14)
        rect(
          c,
          a,
          0,
          w + 0.65,
          H,
          alpha(i % 4 < 2 ? white : lilac, i % 4 === 0 ? 0.28 : 0.06),
        )
      })
    }
  } else if (effect === 'crystal') {
    for (let i = 0; i < 12; i++) {
      fade(c, k, () => {
        c.translate(x, y)
        c.rotate((Math.PI * i) / 6 + p * 1.5)
        shape(
          c,
          [
            [0, 0],
            [r * 1.38, 0],
            [r * 1.2, r * 0.69],
          ],
          alpha(aqua, 0.17),
        )
        c.clip()
        c.scale(1, i % 2 ? 1 : -1)
        c.translate(-x, -y)
        image(-power * 0.46, power * 0.12, 1.35)
        line(c, x, y, x + r * 1.4, y, aqua, 2)
      })
    }
  } else if (effect === 'lens') {
    fade(c, k, () => {
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.clip()
      image(0, 0, 1 + amount * 1.7)
      c.lineWidth = 12
      c.strokeStyle = grad(
        c,
        x - r,
        y - r,
        x + r,
        y + r,
        coral,
        gold,
        aqua,
        lilac,
      )
      c.stroke()
      c.beginPath()
      c.arc(x, y, r * 0.87, 3.7, 4.5)
      c.strokeStyle = white
      c.lineWidth = 3
      c.stroke()
    })
  } else {
    for (let i = 0; i < 4; i++) {
      const shift = (i - 1.5) * power * 0.33
      const channel = surface.layer('channel', () => {})
      const pen = channel.getContext('2d')
      pen.globalCompositeOperation = 'copy'
      pen.drawImage(print, 0, 0, W, H)
      pen.globalCompositeOperation = 'multiply'
      rect(pen, 0, 0, W, H, colors[i])
      fade(c, k * 0.79, () => {
        // Feather the displaced edges to prevent rectangular bands.
        pen.globalCompositeOperation = 'destination-in'
        rect(
          pen,
          0,
          0,
          W,
          H,
          grad(
            pen,
            0,
            0,
            0,
            H,
            'transparent',
            white,
            white,
            white,
            'transparent',
          ),
        )
        rect(
          pen,
          0,
          0,
          W,
          H,
          grad(
            pen,
            0,
            0,
            W,
            0,
            'transparent',
            white,
            white,
            white,
            'transparent',
          ),
        )
        c.globalCompositeOperation = 'screen'
        c.drawImage(channel, shift, shift * (0.28 + aim[1] * 0.36), W, H)
      })
    }
    if (effect === 'prism') {
      const corners = [
        [x - r * 0.7, y + r * 0.58],
        [x, y - r * 0.82],
        [x + r * 0.66, y + r * 0.58],
      ]
      const joint = [x + r * 0.09, y + r * 0.19]
      fade(c, k, () => {
        line(c, 0, y, x, y, white, 2)
        for (let i = 0; i < 4; i++) {
          const slope = (i - 1.5) * (0.16 + amount * 0.35) + aim[1] - 0.5
          const h = y + slope * (W - x)
          shape(
            c,
            [
              [x, y - 8],
              [x, y + 7],
              [W, h + 44],
              [W, h - 30],
            ],
            grad(c, x, y, W, h, alpha(colors[i], 0.75), alpha(colors[i], 0.07)),
          )
        }
        for (let i = 0; i < 3; i++) {
          const a = corners[i],
            b = corners[(i + 1) % 3]
          shape(
            c,
            [a, b, joint],
            grad(
              c,
              ...a,
              ...b,
              alpha(white, 0.78),
              '#395172b0',
              alpha(aqua, 0.68),
            ),
          )
          line(c, ...a, ...b, white, 2)
          line(c, ...a, ...joint, aqua, 1)
        }
      })
    }
  }
  fade(c, k, () => plate(surface, 'Refraction', 'IRIS / RGB'))
}
export function PrismSweep({
  effect = 'prism',
  word = 'IRIS',
  dispersion = 68,
  ...props
}) {
  return (
    <OpticalStage
      scene="prism"
      label="Prism"
      initial={0.43}
      amount={dispersion}
      {...{ word, effect, draw }}
      {...props}
    />
  )
}
