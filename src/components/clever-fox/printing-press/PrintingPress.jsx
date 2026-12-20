import { WorkshopStage } from '../_shared/WorkshopStage.jsx'
import {
  P,
  ease,
  random,
  alpha,
  rect,
  local,
  grad,
  line,
  circle,
  type,
  fade,
} from '../_shared/workSurface.js'
import './PrintingPress.css'
const { sin, cos, PI } = Math

function draw(
  { c, W, H, layer, show, shadow, grain, snapshot },
  { p, aim, amount, effect },
) {
  if (p >= 1) return
  const print = snapshot()
  const proof = layer('proof', (g) => {
    rect(g, 0, 0, W, H, P.page)
    grain(g, W, H)
    for (const x of [22, W - 22])
      for (const y of [22, H - 22]) {
        line(g, x - 11, y, x + 11, y, P.mid)
        line(g, x, y - 11, x, y + 11, P.mid)
        g.beginPath()
        g.arc(x, y, 7, 0, Math.PI * 2)
        g.strokeStyle = P.mid
        g.stroke()
      }
  })
  show(proof)
  fade(c, 0.12, () => show(print))
  const power = 0.52 + amount * 0.48
  const wobble = (aim[0] - 0.5) * 20
  // The final pass is the original browser-shaped print, including any live edits.
  function ink(bottom, color, dx = 0) {
    c.save()
    c.beginPath()
    c.rect(0, 0, W, Math.max(0, bottom))
    c.clip()
    show(proof)
    if (color) {
      fade(c, power, () => show(print, dx, 0))
      c.globalCompositeOperation = 'screen'
      rect(c, 0, 0, W, H, color)
      c.globalCompositeOperation = 'source-over'
      fade(c, 0.22, () => show(print, -dx, 0))
      if (effect === 'riso') {
        for (let y = 0; y < H; y += 3) rect(c, 0, y, W, 1, alpha(P.ink, 0.16))
      }
    } else show(print)
    c.restore()
  }
  function roller(y, hue, size = 29) {
    if (y < -50 || y > H + 50) return
    const r = size * (0.8 + 0.3 * amount)
    local(c, 0, y, 0, 1, () => {
      c.save()
      shadow(c, 10, 0.67)
      rect(
        c,
        0,
        -12,
        W,
        24,
        grad(c, 0, -12, 0, 12, P.ink, P.cream, P.mid, P.deep),
      )
      rect(c, W * 0.035, -r, W * 0.93, 2 * r, hue)
      c.restore()
      for (let j = 0; j < 11; j++) {
        let phase = y / r + (j * PI * 2) / 11
        if (cos(phase) > 0)
          line(
            c,
            W * 0.035,
            r * sin(phase),
            W * 0.965,
            r * sin(phase),
            alpha(P.cream, 0.098),
            1.7,
          )
      }
      rect(
        c,
        W * 0.035,
        -r,
        W * 0.93,
        2 * r,
        grad(
          c,
          0,
          -r,
          0,
          r,
          alpha(P.deep, 0.86),
          alpha(P.shine, 0.08),
          alpha(P.shine, 0.38),
          alpha(P.cream, 0.07),
          alpha(P.deep, 0.32),
          alpha(P.deep, 0.86),
        ),
      )
      for (const x of [W * 0.04, W * 0.96]) {
        rect(
          c,
          x - 14,
          -r - 4,
          28,
          2 * r + 8,
          grad(c, 0, -r, 0, r, P.deep, P.teal, P.cream, P.mid, P.ink, P.deep),
        )
        rect(c, x - 10, -r - 4, 2, 2 * r + 8, alpha(P.shine, 0.46))
        rect(c, x + 8, -r - 4, 3, 2 * r + 8, alpha(P.deep, 0.41))
      }
    })
  }
  if (effect === 'letterpress') {
    const close = ease(0.02, 0.46, p) - ease(0.53, 0.95, p)
    if (p >= 0.45) {
      show(print)
      fade(c, 0.36 * power * (1 - ease(0.78, 1, p)), () => {
        c.globalCompositeOperation = 'difference'
        show(print, 2, 3)
      })
    }
    const edge = (H + 20) * close - 17
    c.save()
    shadow(c, 17 - 13 * close)
    rect(c, 0, edge - H - 10, W, H, grad(c, 0, 0, W, H, P.pine, P.mid, P.ink))
    c.restore()
    rect(c, 0, edge - 20, W, 20, P.gold)
    for (const x of [34, W - 34]) circle(c, x, edge - 54, 10, P.page)
    type(
      c,
      'RIDGE    /    PRESS',
      W / 2,
      edge - H * 0.57,
      Math.min(50, W * 0.067),
      P.page,
      'monospace',
      '700',
      'center',
    )
    for (let i = 0; i < 5; i++)
      line(
        c,
        W * 0.24,
        edge - 110 + i * 8,
        W * 0.76,
        edge - 110 + i * 8,
        P.pine,
        3,
      )
  } else if (effect === 'foil') {
    const y = (H + 136) * p - 68
    show(print)
    c.save()
    c.beginPath()
    c.rect(0, Math.max(0, y), W, H)
    c.clip()
    const x = aim[0] * W
    rect(
      c,
      0,
      0,
      W,
      H,
      grad(
        c,
        x - W * 0.55,
        0,
        x + W * 0.4,
        H,
        P.rust,
        P.gold,
        P.shine,
        P.gold,
        P.rust,
        P.gold,
      ),
    )
    c.globalCompositeOperation = 'multiply'
    fade(c, 0.18 + amount * 0.4, () => show(print))
    c.restore()
    roller(y, P.gold, 42)
  } else if (effect === 'screen') {
    const y = (H + 158) * p - 79
    ink(y)
    for (let x = 0; x < W; x += 7) line(c, x, y, x, H, alpha(P.ink, 0.14))
    for (let j = Math.max(0, Math.ceil(y / 7) * 7); j < H; j += 7)
      line(c, 0, j, W, j, alpha(P.ink, 0.14))
    c.save()
    shadow(c, 7)
    for (let i = 0; i < 55; i++)
      circle(c, (i * W) / 54, y + 4, 12 + 8 * random(i) * amount, P.blue)
    rect(c, 0, y - 38, W, 39, P.ink)
    rect(c, 0, y - 9, W, 10, P.fire)
    rect(c, W * 0.3, y - 61, W * 0.4, 22, P.gold)
    c.restore()
  } else {
    const inks =
      effect === 'cmyk'
        ? ['#08abca', '#ca3483', '#dfb915', P.ink]
        : [P.blue, P.red, P.ink]
    const gap = 0.59 / (inks.length - 1)
    const positions = inks.map(
      (_, i) => (H + 127) * Math.max(0, Math.min(1, (p - i * gap) / 0.41)) - 63,
    )
    positions.forEach((y, i) => {
      if (y > 0)
        ink(
          y,
          i === inks.length - 1 ? null : inks[i],
          (i % 2 ? 1 : -1) * (3 + amount * 10 + wobble),
        )
    })
    positions.forEach((y, i) => roller(y, inks[i]))
  }
}

export function PrintingPress({ effect = 'riso', pressure = 72, ...props }) {
  return (
    <WorkshopStage
      label="Press"
      issue="05"
      title="RIDGE"
      scrub="down"
      initial={0.64}
      draw={draw}
      effect={effect}
      amount={pressure}
      {...props}
    />
  )
}
