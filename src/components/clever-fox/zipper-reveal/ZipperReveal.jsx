import { WorkshopStage } from '../_shared/WorkshopStage.jsx'
import {
  P,
  ease,
  clamp,
  random,
  alpha,
  rect,
  local,
  grad,
  line,
  circle,
  type,
  shape,
  fade,
} from '../_shared/workSurface.js'
import './ZipperReveal.css'
const { sin, PI, pow } = Math

function draw(
  { c, W, H, layer, show, shadow, grain },
  { p, aim, amount, effect, word },
) {
  const water = effect === 'waterproof',
    laceMode = effect === 'laces',
    sewn = effect === 'stitched',
    hooks = effect === 'hooks'
  function zipCloth(g) {
    const cloth = water
      ? [P.ink, P.mid]
      : laceMode
        ? ['#3d251f', '#a56c44']
        : sewn
          ? [P.rust, '#cc7440']
          : hooks
            ? ['#343637', '#636769']
            : [P.rust, P.red]
    rect(
      g,
      0,
      0,
      W,
      H,
      grad(g, 0, 0, W, H, cloth[0], cloth[1], cloth[1], cloth[0]),
    )
    g.save()
    for (let i = -H; i < W; i += 5) {
      line(g, i, 0, i + H, H, alpha(P.cream, 0.09), 1.2)
      line(g, i, H, i + H, 0, alpha(P.deep, 0.13), 1.2)
    }
    g.restore()
    for (const s of [-1, 1]) {
      const x = W / 2
      rect(
        g,
        x + (s < 0 ? -46 : 0),
        0,
        46,
        H,
        grad(g, x, 0, x + s * 46, 0, P.ink, P.pine, P.mid),
      )
      for (let j = 0; j < H; j += 10) {
        for (const k of [34, 54, 60])
          line(g, x + s * k, j, x + s * k, j + 5, alpha(P.cream, 0.8), 1.3)
      }
      rect(g, x + (s < 0 ? -50 : 46), 0, 4, H, alpha(P.ink, 0.35))
      const cx = x + s * (W * 0.251 + 22)
      type(
        g,
        s < 0
          ? word.slice(0, Math.floor(word.length / 2))
          : word.slice(Math.floor(word.length / 2)),
        cx,
        H * 0.46,
        Math.min(118, W * 0.144),
        P.cream,
        'Arial',
        '1000',
        'center',
        W * 0.337,
      )
      type(
        g,
        s < 0 ? 'NORTH   /   03' : 'TRAIL   CLUB',
        cx,
        H * 0.631,
        17,
        P.cream,
        'monospace',
        '600',
        'center',
        W * 0.29,
      )
    }
    grain(g, W, H, 1.35)
  }
  function zipper(p) {
    if (p >= 1) return
    const cloth = layer('cloth', zipCloth),
      x = W / 2
    const len = 310 - 110 * amount,
      tip = 15 + p * (H + len) + (aim[1] - 0.5) * 100 * sin(p * PI)
    const gap = (y) => W * 0.55 * pow(clamp((tip - y) / len), 1.68)
    const brass = (a, b) =>
      grad(c, a, 0, b, 0, P.rust, P.gold, P.shine, P.gold, P.rust)
    for (const side of [-1, 1]) {
      let curve = []
      for (let y = 0; y <= H; y += 4) curve.push([x + side * gap(y), y])
      c.save()
      shadow(c, 16, 0.66)
      shape(c, [[x + side * x * 2, 0], ...curve, [x + side * x * 2, H]], P.ink)
      c.restore()
      for (let y = 0; y < H; y += 2) {
        const a = gap(y),
          edge = x + side * a
        if (a >= x) continue
        const start = side < 0 ? 0 : x
        c.drawImage(
          cloth,
          side < 0 ? 0 : cloth.width / 2,
          (y * cloth.height) / H,
          cloth.width / 2,
          (2 * cloth.height) / H,
          start + side * a,
          y,
          x,
          2.35,
        )
        if (a > 0) {
          const wave = grad(
            c,
            edge,
            0,
            edge + side * W * 0.33,
            0,
            alpha(P.ink, 0.31),
            alpha(P.shine, 0.18),
            alpha(P.deep, 0.15),
            alpha(P.deep, 0),
          )
          fade(c, ease(0, 58, a), () =>
            rect(c, edge, y, side * W * 0.33, 2, wave),
          )
        }
      }
      c.save()
      c.beginPath()
      c.moveTo(...curve[0])
      for (const point of curve) c.lineTo(...point)
      c.lineTo(x + side * W, H)
      c.lineTo(x + side * W, 0)
      c.closePath()
      c.clip()
      shape(c, curve, null, P.pine, 59, false)
      shape(c, curve, null, P.mid, 51, false)
      shape(c, curve, null, P.ink, 43, false)
      c.restore()
      if (water) {
        shape(c, curve, null, P.deep, 10, false)
        shape(c, curve, null, P.teal, 2, false)
        continue
      }
      if (laceMode) {
        for (let y = 16; y < H + 33; y += 51) {
          const hole = x + side * (gap(y) + 33)
          circle(c, hole, y, 12, P.ink)
          circle(c, hole, y, 10, P.gold)
          circle(c, hole, y, 7, P.deep)
          const end = x - side * (gap(y - 51) + 33)
          if (y < tip - 36) continue
          c.beginPath()
          c.moveTo(hole, y)
          c.quadraticCurveTo(
            x,
            y - 25 + Math.max(0, (tip - y + 53) * 0.7),
            end,
            y - 51,
          )
          c.lineWidth = 13
          c.strokeStyle = P.ink
          c.stroke()
          c.lineWidth = 8
          c.strokeStyle = P.page
          c.stroke()
        }
        continue
      }
      if (sewn || hooks) {
        for (let y = 0; y < H; y += hooks ? 3 : 16) {
          const edge = x + side * (gap(y) + 11)
          if (hooks) {
            const length = 6 + random(y) * 19
            line(
              c,
              edge,
              y,
              edge - side * length,
              y + random(y * 3) * 9,
              P.page,
              1.4,
            )
          } else {
            circle(c, edge, y, 4, P.deep)
            if (y >= tip) line(c, edge, y, x - 11 * side, y + 16, P.gold, 3.5)
          }
        }
        continue
      }
      let prev = -14
      for (let y = -8; y < H + 10; y += 0.75) {
        const delta = gap(y) - gap(y + 0.75)
        prev += Math.hypot(0.75, delta)
        if (prev < 12) continue
        prev = 0
        const y1 = y + (side === 1 ? 5.9 : 0)
        const dx = gap(y1)
        if (dx > x + 25) continue
        const angle = Math.atan2(side * (gap(y1 - 1) - gap(y1 + 1)), 2)
        local(c, x + side * dx, y1, angle, 1, () => {
          c.scale(side, 1)
          rect(c, 4, -5, 16, 10, P.ink)
          rect(c, 4, -4, 16, 7, brass(4, 20))
          rect(c, -3, -2.5, 10, 5, P.gold)
          rect(c, -3, -2.5, 21, 1.5, P.cream)
        })
      }
    }
    if (laceMode || hooks) return
    if (sewn) {
      c.beginPath()
      c.moveTo(x, tip + 8)
      c.bezierCurveTo(x - 160, tip - 110, x + 193, tip - 80, x + 80, tip - 255)
      c.strokeStyle = P.gold
      c.lineWidth = 4
      c.stroke()
      return
    }
    local(c, x, tip, 0, water ? 1.22 : 1, () => {
      c.save()
      shadow(c, 7)
      shape(
        c,
        [
          [-29, -25],
          [-15, -34],
          [15, -34],
          [29, -25],
          [18, 21],
          [9, 29],
          [-9, 29],
          [-18, 21],
        ],
        brass(-29, 29),
        P.ink,
        2,
      )
      c.restore()
      rect(c, -10, -22, 20, 38, P.rust)
      rect(c, -7, -20, 14, 31, P.gold)
      local(c, 0, -14, -0.2 * sin(4 * PI * p), 1, () => {
        c.save()
        shadow(c, 5)
        c.beginPath()
        c.roundRect(-14, 2, 28, 74, 8)
        c.roundRect(-7, 47, 14, 21, 4)
        c.fillStyle = brass(-14, 14)
        c.fill('evenodd')
        c.restore()
        line(c, -7, 14, 7, 14, P.rust, 5)
        const path = new Path2D()
        path.moveTo(-4, 55)
        path.bezierCurveTo(-32, 133, 35, 142, 5, 55)
        c.lineWidth = 7
        c.strokeStyle = water ? P.ink : P.fire
        c.stroke(path)
        rect(c, -11, 77, 22, 14, P.ink)
      })
    })
  }
  zipper(p)
}

export function ZipperReveal({
  effect = 'brass',
  spread = 66,
  word = 'OUTSIDE',
  ...props
}) {
  return (
    <WorkshopStage
      label="Seam"
      issue="03"
      title="Timber"
      scrub="down"
      initial={0.24}
      draw={draw}
      word={word}
      effect={effect}
      amount={spread}
      {...props}
    />
  )
}
