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
} from '../_shared/workSurface.js'
import './KnitPage.css'
const { abs, sin, cos, PI, pow } = Math
const tau = 2 * PI

function draw(
  { c, W, H, layer, show, shadow, aspect },
  { p, aim, amount, effect, word },
) {
  function stitch(color) {
    return layer(
      'loop' + color,
      (g) => {
        g.lineCap = 'round'
        for (let s of [-1, 1]) {
          const curve = (dx, dy, w, tint) => {
            g.beginPath()
            g.moveTo(16 + s * 10 + dx, 3 + dy)
            g.bezierCurveTo(
              16 + s * 8 + dx,
              13 + dy,
              16 + s * 14 + dx,
              18 + dy,
              16 + s * 1 + dx,
              31 + dy,
            )
            g.strokeStyle = tint
            g.lineWidth = w
            g.stroke()
          }
          curve(1, 3, 15, alpha(P.deep, 0.72))
          curve(0, 0, 13, color)
          curve(2, 2, 8, alpha(P.deep, 0.22))
          curve(-2, 0, 5, alpha(P.shine, 0.23))
          curve(-3, 0, 1.2, alpha(P.shine, 0.42))
          for (let n = 0; n < 10; n++) {
            const u = n / 10,
              x = 16 + s * (10 - pow(u, 3) * 10)
            line(g, x - 5, 3 + u * 28, x + 5, u * 28, P.deep + '2b', 1.2)
          }
        }
      },
      32,
      38,
      1.5,
    )
  }
  function fairIsle(g, cols, rows) {
    const dx = W / cols,
      dy = H / rows
    rect(g, 0, 0, W, H, P.pine)
    const m = document.createElement('canvas')
    m.width = cols
    m.height = rows
    const q = m.getContext('2d')
    type(
      q,
      word,
      cols * 0.5,
      rows * 0.335,
      rows * 0.285,
      P.cream,
      'Arial',
      '1000',
      'center',
      cols * 0.87,
    )
    const mask = q.getImageData(0, 0, cols, rows).data
    for (let j = -1; j <= rows; j++) {
      for (let i = 0; i < cols; i++) {
        let color = P.pine
        const k = Math.floor(j - rows * 0.58),
          a = abs(((i + 5) % 12) - 6)
        const b = abs(j - 5)
        if (j === 1 || j === 9 || k === -7 || k === 7 || j === rows - 4)
          color = P.fire
        else if (
          (b === 3 && i % 2 === 0) ||
          (a <= 2 && b <= 2 && (a === b || a * b === 0)) ||
          (b === 0 && a >= 4)
        )
          color = P.page
        else if (mask[4 * (j * cols + i) + 3] > 100) color = P.cream
        else if (abs(k) <= 5) {
          if (abs(k) + a === 5 || abs(k) + a === 6) color = P.fire
          if (abs(k) + a <= 2 || (abs(k) === 4 && a === 5)) color = P.page
        } else if (
          k > 8 &&
          j < rows - 5 &&
          ((i + j) % 6 === 0 || (i - j) % 6 === 0)
        )
          color = P.teal
        const seed = random(i + 100 * j)
        g.drawImage(
          stitch(color),
          (i - 0.015) * dx,
          (j - 0.21 + seed * 0.051) * dy,
          dx * 1.03,
          dy * 1.29,
        )
        if (seed > 0.7) rect(g, i * dx, j * dy, dx, dy, alpha(P.deep, 0.07))
      }
    }
    if (effect === 'cable') {
      for (let j = 0; j < 8; j++) {
        const x = (W * (j + 0.5)) / 8
        for (let k = 0; k < 10; k++)
          for (let side of [-1, 1]) {
            if (k >= 2 && k <= 4 && j > 0 && j < 7) continue
            const sign = k % 2 ? -side : side
            const y = k * 50
            const braid = new Path2D()
            braid.moveTo(x + sign * 12, y)
            braid.bezierCurveTo(
              x + sign * 13,
              y + 22,
              x - sign * 14,
              y + 30,
              x - sign * 12,
              y + 50,
            )
            wool(g, braid, 15, side === 1 ? P.mid : P.teal)
          }
      }
    }
    rect(
      g,
      0,
      0,
      W,
      H,
      grad(
        g,
        0,
        0,
        W,
        H,
        alpha(P.deep, 0.26),
        alpha(P.cream, 0.03),
        alpha(P.deep, 0.13),
      ),
    )
  }
  function wool(g, path, thick, color) {
    g.lineCap = 'round'
    const pass = (y, w, col) => {
      g.save()
      g.translate(0, y)
      g.lineWidth = w
      g.strokeStyle = col
      g.stroke(path)
      g.restore()
    }
    pass(2, thick + 2, alpha(P.deep, 0.44))
    pass(0, thick, color)
    pass(-thick * 0.23, thick * 0.2, alpha(P.cream, 0.65))
  }
  function yarnBall(radius) {
    const ball = layer(
      'woolball',
      (g) => {
        g.translate(80, 80)
        circle(g, 0, 0, 70, P.rust)
        g.save()
        g.beginPath()
        g.arc(0, 0, 70, 0, tau)
        g.clip()
        for (let j = 0; j < 8; j++)
          local(g, 0, 0, j * 2.31, 1, () => {
            for (let i = 0; i < 8; i++) {
              const path = new Path2D(),
                y = -79 + i * 7
              path.moveTo(-78, y)
              path.bezierCurveTo(-22, y + 28, 37, y + 31, 77, y + 7)
              wool(g, path, 7, j % 2 ? P.red : P.fire)
            }
          })
        g.restore()
        const light = g.createRadialGradient(-22, -35, 8, 0, 0, 72)
        light.addColorStop(0, alpha(P.cream, 0.26))
        light.addColorStop(0.55, alpha(P.rust, 0.02))
        light.addColorStop(1, alpha(P.deep, 0.53))
        circle(g, 0, 0, 71, light)
      },
      160,
      160,
      1.5,
    )
    c.drawImage(ball, -radius, -radius, 2 * radius, 2 * radius)
  }
  function knit(p) {
    const cols = Math.max(70, Math.round(W / 8.3)),
      rows = 54,
      dx = W / cols,
      dy = H / rows
    const fabric = layer('knit', (g) => fairIsle(g, cols, rows))

    if (effect === 'embroidery') {
      const uncover = ease(0.76, 0.98, p)
      c.save()
      c.beginPath()
      c.rect(0, 0, W, H * (1 - uncover))
      c.clip()
      rect(c, 0, 0, W, H, P.page)
      for (let x = 0; x < W; x += 4) line(c, x, 0, x, H, alpha(P.rust, 0.14))
      for (let y = 0; y < H; y += 4) line(c, 0, y, W, y, alpha(P.shine, 0.44))
      const x = ease(0, 0.79, p) * W
      c.save()
      c.beginPath()
      c.rect(0, 0, x, H)
      c.clip()
      type(
        c,
        word,
        W / 2,
        H * 0.45,
        Math.min(196, W * 0.23),
        P.red,
        'Arial',
        '900',
        'center',
        W * 0.9,
      )
      for (let i = -H; i < W; i += 4)
        line(c, i, 0, i + H, H, alpha(P.shine, 0.38), 1.3)
      c.restore()
      const y = H * 0.45 + 52 * sin(51 * p)
      const path = new Path2D()
      path.moveTo(0, H * 0.81)
      path.bezierCurveTo(W * 0.37, H * 0.97, x - 145, y - 138, x, y)
      wool(c, path, 4 + amount * 3, P.red)
      local(c, x, y, -0.8 + 0.2 * cos(70 * p), 1, () => {
        line(c, 0, 0, 118, 0, P.ink, 6)
        line(c, 0, -1, 118, -1, P.shine, 3)
      })
      c.restore()
      return
    }
    const release = ease(0, 0.96, p) * (rows + 5),
      n = Math.floor(release)
    const edge = H - n * dy,
      lead = W * (effect === 'snag' ? aim[0] : 0.5 + 0.49 * cos(PI * p * 6))
    const weight = ease(0, 0.055, p) * (1 - ease(0.86, 0.985, p))
    if (p === 0) {
      show(fabric)
      return
    }
    const level = (x) =>
      edge -
      (release - n) * dy +
      weight *
        (5 * sin((7 * x) / W + p * 6) +
          5 * cos((3 * x) / W) +
          (effect === 'snag' ? 145 : 26) *
            (1.5 - amount) *
            Math.exp(-pow((x - lead) / (effect === 'snag' ? 32 : 51), 2)) +
          (aim[1] - 0.5) * 80 * Math.exp(-pow((x / W - aim[0]) * 7, 2)))
    if (edge > -24) {
      const limit = Math.max(0, edge - 35)
      for (let i = 0; i < cols; i++) {
        let x = i * dx,
          y = level(x + dx * 0.5)
        if (y <= 0) continue
        const tail = grad(
          c,
          0,
          y - 1,
          0,
          y + 26,
          alpha(P.deep, 0.63),
          alpha(P.deep, 0),
        )
        rect(c, x, y - 1, dx + 0.6, 27, tail)
        if (limit > 0)
          c.drawImage(
            fabric,
            (i * fabric.width) / cols,
            0,
            fabric.width / cols,
            (fabric.height * limit) / H,
            x,
            0,
            dx + 0.4,
            limit + 0.5,
          )
        const course = Math.max(1, edge - limit)
        c.drawImage(
          fabric,
          (i * fabric.width) / cols,
          (limit * fabric.height) / H,
          fabric.width / cols,
          (course * fabric.height) / H,
          x,
          limit,
          dx + 0.42,
          y - limit,
        )
        const loop = new Path2D()
        loop.moveTo(x + 1, y - 4)
        loop.bezierCurveTo(x, y + 9, x + dx, y + 9, x + dx - 1, y - 5)
        wool(c, loop, 3.25, i % 5 ? P.pine : P.teal)
      }
    }
    const r = 55 * ease(0.01, 0.15, p) * (1 - ease(0.89, 0.99, p))
    if (r < 0.1) return
    const bx = W * (0.94 - 0.18 * sin(p * PI) - 0.62 * ease(0.48, 0.94, p)),
      by = H - r * 1.23
    const thread = new Path2D()
    const tx = Math.min(W - 1, Math.max(1, lead)),
      ty = level(tx) + 3
    if (effect === 'knit') {
      line(c, tx, ty, W + 45, ty - 75, P.ink, 13)
      line(c, tx, ty, W + 45, ty - 75, P.gold, 9)
      line(c, tx, ty - 2, W + 45, ty - 77, P.cream, 2)
    }
    thread.moveTo(tx, ty)
    const arcX = tx + (bx - tx) * 0.42,
      arcY = ty + (by - ty) * 0.57 + 48 * (0.62 - amount)
    thread.bezierCurveTo(tx, ty + 36, arcX + W * 0.12, arcY + 33, arcX, arcY)
    thread.bezierCurveTo(
      arcX - W * 0.07,
      arcY - 19,
      arcX - W * 0.06,
      arcY + 50,
      bx - r * 0.66,
      by,
    )
    c.save()
    shadow(c, 5, 0.34)
    wool(c, thread, 5.6, P.fire)
    c.restore()
    local(c, bx, by, 0, 1, () => {
      c.scale(1, aspect)
      c.rotate(-p * 11)
      shadow(c, 9, 0.7)
      yarnBall(r)
    })
  }
  knit(effect === 'knit' ? 1 - p : p)
}

export function KnitPage({
  effect = 'unravel',
  tension = 62,
  word = 'NORTH',
  ...props
}) {
  return (
    <WorkshopStage
      label="Knit"
      issue="01"
      title="Alpine"
      scrub="up"
      initial={0.41}
      draw={draw}
      word={word}
      effect={effect}
      amount={tension}
      readyAtStart={effect === 'knit'}
      {...props}
    />
  )
}
