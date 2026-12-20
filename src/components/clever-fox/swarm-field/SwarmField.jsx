import { OpticalStage } from '../_shared/OpticalStage.jsx'
import {
  alpha,
  circle,
  ease,
  fade,
  line,
  mix,
  random,
} from '../_shared/workSurface.js'
import {
  aqua,
  background,
  gold,
  lilac,
  opticalType,
  plate,
  tau,
  white,
} from '../_shared/opticalLight.js'
import './SwarmField.css'

// Read only our own type stencil. Source elements and consumer images never
// enter this buffer. The target list and flight seeds stay fixed when reversing.
function targets(W, H, word) {
  const mask = document.createElement('canvas')
  const d = Math.min(1, 1100 / W, 900 / H)
  mask.width = Math.ceil(W * d)
  mask.height = Math.ceil(H * d)
  const g = mask.getContext('2d', { willReadFrequently: true })
  g.scale(d, d)
  opticalType(g, W, H, word || 'IRIS')
  const data = g.getImageData(0, 0, mask.width, mask.height).data
  const step = Math.max(2, Math.sqrt((mask.width * mask.height) / 16000))
  const list = []
  for (let y = 0; y < mask.height; y += step)
    for (let x = 0; x < mask.width; x += step) {
      if (data[(Math.floor(y) * mask.width + Math.floor(x)) * 4 + 3] < 80)
        continue
      const i = list.length
      list.push([
        x / d,
        y / d,
        random(3 * i),
        random(3 * i + 1),
        random(3 * i + 2),
      ])
    }
  return list
}
function draw(surface, { p, aim, effect, amount, word }) {
  const { W, H, c, cache } = surface
  background(surface)
  const flock = (cache.flock ??= targets(W, H, word))
  const scale = Math.min(W / 850, H / 470)
  const mx = aim[0] * W,
    my = aim[1] * H
  const force = Math.min(1, Math.hypot(aim[0] - 0.5, aim[1] - 0.5) * 8)
  const unit = Math.min(W, H) * 0.0037
  const release = ease(0, 0.33, p),
    form = ease(0.67, 0.94, p)
  if (effect === 'fireflies') {
    c.shadowColor = gold
    c.shadowBlur = 6
  }
  for (let i = 0; i < flock.length; i++) {
    const [u, v, a, b, h] = flock[i]
    const angle = 12 * a + 9 * p + 5 * b
    let x = a * W,
      y = H * (0.5 + 0.24 * Math.sin(a * 6.4 + p * 5 - 2) + (b - 0.5) * 0.24)
    const j = ease(0.29 + 0.26 * h, 0.76 + 0.16 * h, p)
    const r =
      Math.sin(p * Math.PI) *
      (0.18 + amount) *
      (0.055 + 0.07 * h) *
      Math.min(W, H)
    let color = h < 0.15 ? gold : h < 0.53 ? aqua : h < 0.76 ? lilac : white
    switch (effect) {
      case 'flock': {
        const ring = b * tau,
          part = ((i % 7) - 3) * 90,
          R = 68 + 35 * h
        x = mix(W / 2 + (part + Math.cos(ring) * R * 0.55) * scale, x, release)
        y = mix(
          0.47 * H + (Math.sin(ring) * R - part * 0.16) * scale,
          y,
          release,
        )
        break
      }
      case 'vortex': {
        const z = a * tau * 2.8 + 9 * p + h * 0.31
        x = (0.5 + 0.47 * a * Math.cos(z)) * W
        y = (0.5 + 0.45 * a * Math.sin(z)) * H
        color = h < 0.64 ? lilac : aqua
        break
      }
      case 'fireflies':
        y = H * (1 - b * b * 0.85 - p * 0.57)
        color = b < 0.75 ? gold : white
        break
      case 'shoal':
        y =
          H *
          (0.16 +
            (0.64 * (i % 4)) / 3 +
            0.094 * Math.sin(a * 10 + p * 11 + (i % 4)) +
            h * 0.07)
        color = h < 0.3 ? white : aqua
        break
      case 'rain':
        x = W * ((a + p * 0.45) % 1)
        y = H * (b - 0.6 + p * 1.1)
        color = h < 0.5 ? lilac : white
        break
    }
    x = mix(x + Math.cos(angle) * r, u, j)
    y = mix(y + Math.sin(angle) * r, v, j)
    const dx = x - mx,
      dy = y - my
    const push =
      force *
      (1 - form) *
      Math.max(0, 1 - Math.hypot(dx, dy) / (140 * scale)) *
      3
    x += dx * push
    y += dy * push
    const size = unit * (0.56 + h * (1 - form) * 1.22)
    if (effect === 'rain')
      line(
        c,
        x - 19 * (1 - j),
        y - 45 * (1 - j),
        x,
        y,
        alpha(color, 0.58),
        size,
      )
    if (effect === 'fireflies' || form > 0.95) circle(c, x, y, size, color)
    else {
      const turn =
        effect === 'shoal' ? Math.cos(10 * a + p * 11) : Math.sin(angle)
      c.fillStyle = color
      c.beginPath()
      c.moveTo(x - size * 1.9, y - size + turn * size)
      c.lineTo(x + size * 1.7, y - turn * size)
      c.lineTo(x - size * 1.9, y + size + turn * size)
      c.lineTo(x - size * 0.6, y)
      c.fill()
    }
  }
  c.shadowBlur = 0
  fade(c, form, () => opticalType(c, W, H, word))
  plate(surface, 'Formation', flock.length + ' POINTS')
}
export function SwarmField({
  effect = 'flock',
  word = 'IRIS',
  spread = 74,
  ...props
}) {
  return (
    <OpticalStage
      scene="swarm"
      label="Swarm"
      initial={0.49}
      amount={spread}
      {...{ word, effect, draw }}
      {...props}
    />
  )
}
