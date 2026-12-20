import { WorkshopStage } from '../_shared/WorkshopStage.jsx'
import {
  P,
  ease,
  random,
  alpha,
  rect,
  grad,
  line,
  circle,
  type,
  mix,
  shape,
  fade,
} from '../_shared/workSurface.js'
import './PopUpBook.css'
const { sin, cos, PI } = Math
const tau = 2 * PI
function draw(
  { c, W, H, layer, show, shadow, grain, snapshot, aspect },
  { p, aim, amount, effect, word },
) {
  function grid(g) {
    rect(g, 0, 0, W, H, P.desk)
    for (let i = 0; i < W; i += 23)
      line(g, i, 0, i, H, alpha(P.page, i % 115 ? 0.09 : 0.19))
    for (let i = 0; i < H; i += 23)
      line(g, 0, i, W, i, alpha(P.page, i % 115 ? 0.09 : 0.19))
    grain(g, W, H, 0.86)
  }
  function mapPage(g) {
    rect(g, 0, 0, W, H, P.page)
    for (let i = 0; i < 19; i++) {
      const x = (i * W) / 18
      line(g, x, 0, x, H, alpha(P.blue, 0.22), 1)
      line(g, 0, x, W, x, alpha(P.blue, 0.22), 1)
    }
    for (const [x, y] of [
      [0.15, 0.36],
      [0.87, 0.55],
      [0.56, 0.19],
      [0.46, 0.94],
    ]) {
      for (let i = 0; i < 11; i++) {
        let pts = []
        for (let j = 0; j < 122; j++) {
          const a = (j / 122) * tau,
            r =
              (0.9 + 0.18 * sin(4 * a + x * 25) + 0.08 * sin(9 * a + y * 31)) *
              (20 + i * 10)
          pts.push([x * W + cos(a) * r, y * H + sin(a) * r * 0.78])
        }
        shape(g, pts, null, alpha(P.mid, 0.33), 1.4)
      }
    }
    g.setLineDash([8, 7])
    shape(
      g,
      [
        [0.08 * W, 407],
        [W * 0.24, 319],
        [W * 0.26, 370],
        [W * 0.61, 231],
        [W * 0.54, 212],
        [W * 0.78, 136],
        [W * 0.9, 42],
      ],
      null,
      P.red,
      3,
      false,
    )
    g.setLineDash([])
    for (const [x, y] of [
      [0.08 * W, 407],
      [W * 0.9, 42],
    ]) {
      circle(g, x, y, 10, P.red)
      circle(g, x, y, 4, P.page)
    }
    rect(g, W * 0.25, 327, W * 0.5, 93, P.cream)
    type(
      g,
      word,
      W * 0.5,
      363,
      Math.min(W * 0.057, 46),
      P.ink,
      'Arial',
      '900',
      'center',
    )
    type(
      g,
      '04   /   RELIEF MAP',
      W * 0.5,
      399,
      17,
      P.red,
      'monospace',
      '600',
      'center',
    )
    const mid = H * 0.5
    rect(
      g,
      0,
      mid - 23,
      W,
      44,
      grad(
        g,
        0,
        mid - 23,
        0,
        mid + 21,
        alpha(P.ink, 0),
        alpha(P.ink, 0.14),
        alpha(P.cream, 0.18),
        alpha(P.cream, 0),
      ),
    )
    line(g, 0, mid, W, mid, alpha(P.mid, 0.42), 2)
    grain(g, W, H)
  }
  function popup(p) {
    if (p >= 0.99) return
    const print = p > 0.79 ? snapshot() : null
    show(layer('gridFloor', grid))
    const zoom = ease(0.63, 0.99, p),
      turn = ease(0, 0.67, p)
    const pitch = mix(PI * 0.48, 0.45, turn) - 0.33 * zoom
    const S = 0.93 - 0.15 * turn + zoom * 0.98,
      cy = H * (0.505 + 0.18 * turn + 0.341 * zoom)
    const F = 2200 - 900 * amount
    const project = (x, y, z) => {
      const depth = F / (F - z * cos(pitch) - y * sin(pitch))
      return [
        W / 2 + S * (x + (aim[0] - 0.5) * y * 0.34) * depth,
        cy + S * (z * sin(pitch) - y * cos(pitch)) * depth,
      ]
    }
    const box = (inset = 0) =>
      [
        [-W / 2, -H / 2],
        [W / 2, -H / 2],
        [W / 2, H / 2],
        [-W / 2, H / 2],
      ].map(([x, z]) => project(x, -inset, z))
    const map = layer('foldout', mapPage)
    c.save()
    shadow(c, 15)
    shape(c, box(12), P.red, P.rust, 4)
    c.restore()
    shape(c, box(7), P.page, P.ink, 2)
    shape(c, box(3), P.cream, P.page, 3)
    for (let y = 0; y < H; y += 2) {
      const [x1, y1] = project(-W / 2, 0, y - 250),
        [x2, y2] = project(W / 2, 0, y - 248)
      c.drawImage(
        map,
        0,
        (y * map.height) / H,
        map.width,
        (2 * map.height) / H,
        x1,
        y1,
        x2 - x1,
        y2 - y1 + 0.42,
      )
    }
    const day = ease(0.24, 0.76, p)
    fade(c, zoom, () =>
      rect(c, 0, 0, W, H, grad(c, 0, 0, 0, H, P.sky, P.cream)),
    )
    fade(c, day, () => {
      const [x, y] = project(0.18 * W, 211, -109)
      c.translate(x, y)
      c.scale(1, aspect)
      circle(c, 0, 0, Math.min(W * 0.089, 62) * S, P.gold)
    })
    const mountains = [
      [-0.46, 0.39],
      [-0.34, 0.63],
      [-0.29, 0.59],
      [-0.22, 0.85],
      [-0.17, 0.7],
      [-0.12, 0.74],
      [-0.07, 0.55],
      [0.03, 1],
      [0.06, 0.95],
      [0.092, 0.8],
      [0.13, 0.69],
      [0.17, 0.75],
      [0.24, 0.48],
      [0.29, 0.58],
      [0.39, 0.42],
      [0.46, 0.32],
    ]
    for (let k = 0; k < 4; k++) {
      const z = [0, 38, 88, 146][k]
      const size = [246, 169, 96, 55][k] * (0.72 + 0.38 * amount)
      const a = (ease(0.07 + k * 0.06, 0.56 + k * 0.065, p) * PI) / 2
      c.save()
      c.globalAlpha = ease(0.03 + k * 0.044, 0.24 + k * 0.06, p)
      const hinge = (x, y) =>
        project(x * W, y * size * sin(a), z - y * size * cos(a))
      const face = (x, y, w, h, ink) =>
        shape(
          c,
          [hinge(x, y), hinge(x + w, y), hinge(x + w, y + h), hinge(x, y + h)],
          ink,
        )
      if (effect === 'architecture') {
        for (let j = 0; j < 10; j++) {
          const x = -0.453 + j * 0.091
          const height = 0.5 + random(k * 22 + j) * 0.52
          const color = [P.teal, P.mid, P.pine, P.ink][k]
          face(x, 0, 0.089, height, color)
          face(x + 0.066, 0, 0.023, height, alpha(P.ink, 0.52))
          for (let floor = 0; floor < height * 10 - 1; floor++)
            for (let window = 0; window < 3; window++) {
              face(
                x + 0.009 + 0.019 * window,
                0.053 + floor * 0.1,
                0.011,
                0.053,
                random(j * 11 + window * 7 + floor) > 0.7 ? P.gold : P.sky,
              )
            }
        }
        c.restore()
        continue
      }
      if (effect === 'type') {
        const chars = Array.from(word || 'NORTH')
        const unit = 0.86 / chars.length
        const text = chars.slice(0, 12)
        for (let j = 0; j < text.length; j++) {
          const lift =
            ease(
              0.1 + (0.25 * j) / text.length,
              0.48 + (0.21 * j) / text.length,
              p,
            ) *
            PI *
            0.5
          const bottom = project((j - (text.length - 1) / 2) * unit * W, 0, z)
          const top = project(
            (j - (text.length - 1) / 2) * unit * W,
            size * sin(lift),
            z - size * cos(lift),
          )
          c.save()
          c.transform(
            S,
            0,
            (bottom[0] - top[0]) / size,
            (bottom[1] - top[1]) / size,
            ...bottom,
          )
          c.textBaseline = 'bottom'
          c.textAlign = 'center'
          c.font = '1000 ' + size * 1.1 + 'px Arial'
          c.fillStyle = [P.red, P.gold, P.mid, P.ink][k]
          c.fillText(text[j], 0, size * 0.12, unit * W * 0.96)
          c.restore()
        }
        c.restore()
        continue
      }
      if (effect === 'product') {
        if (k === 0) {
          const corners = (z, h) =>
            [-0.19, 0.19].map((x) => project(x * W, h, z))
          const [bl, br] = corners(-85, 0),
            [tl, tr] = corners(-85, size * sin(a))
          const [fl, fr] = corners(99, 0),
            [ul, ur] = corners(99, size * sin(a))
          const spread = W * 0.14 * cos(a)
          shape(c, [bl, br, tr, tl], P.mid)
          shape(
            c,
            [fl, bl, [tl[0] - spread, tl[1]], [ul[0] - spread, ul[1]]],
            P.pine,
          )
          shape(
            c,
            [fr, br, [tr[0] + spread, tr[1]], [ur[0] + spread, ur[1]]],
            P.teal,
          )
          shape(c, [fl, fr, ur, ul], P.red, P.cream, 2)
          const [lidL, lidR] = corners(
            -85 + 184 * sin(a),
            size * sin(a) + 92 * sin(2 * a),
          )
          shape(c, [tl, tr, lidR, lidL], P.gold, P.page, 2)
          if (a > 0.25) {
            const center = project(0, size * sin(a) * 0.47, 101)
            type(
              c,
              word,
              ...center,
              42 * S,
              P.cream,
              'Georgia',
              'italic',
              'center',
              W * 0.33 * S,
            )
          }
        }
        c.restore()
        continue
      }
      if (effect === 'storybook' && k === 1) {
        face(-0.31, 0, 0.62, 0.85, P.red)
        for (const x of [-0.32, -0.065, 0.19]) {
          face(x, 0, 0.13, 1.12, P.page)
          shape(
            c,
            [
              hinge(x - 0.02, 1.12),
              hinge(x + 0.065, 1.56),
              hinge(x + 0.15, 1.12),
            ],
            P.rust,
          )
          shape(
            c,
            [
              hinge(x + 0.065, 1.56),
              hinge(x + 0.065, 1.71),
              hinge(x + 0.16, 1.63),
            ],
            P.fire,
          )
          face(x + 0.045, 0.59, 0.04, 0.24, P.ink)
        }
        c.restore()
        continue
      }
      const cut = mountains.map(([x, y], i) => [
        x,
        k === 0
          ? y
          : 0.68 + 0.27 * sin(x * 6.7 + k * 4.3) + random(i * 41 + k) * 0.18,
      ])
      let top = cut.map((pt) => hinge(...pt))
      const polygon = [hinge(-0.46, 0), ...top, hinge(0.46, 0)]
      const color = [P.teal, P.mid, P.pine, P.ink][k]
      if (k < 3) {
        for (const x of [-0.36, 0.33]) {
          const y = 0.44
          const tab = [
            hinge(x, y),
            hinge(x + 0.05, y),
            project((x + 0.05) * W, 0, z - y * size),
            project(x * W, 0, z - y * size),
          ]
          shape(c, tab, P.page, P.teal, 1.1)
        }
      }
      c.save()
      shadow(c, 0.5 + 7 * sin(a), 0.53)
      shape(c, polygon, color, k < 2 ? P.cream : null, 1.9)
      c.restore()
      if (k === 0) {
        for (const i of [1, 3, 7, 11]) {
          const [x, h] = cut[i],
            [u, v] = cut[i - 1],
            [w, y] = cut[i + 1]
          const depth = Math.min(h - v, h - y) * 0.85
          const left = mix(x, u, depth / (h - v)),
            right = mix(x, w, Math.min(1, depth / (h - y)))
          const snow = [
            [left, h - depth],
            [x, h],
            [right, h - Math.min(depth, h - y)],
            [x + 0.006, h - depth * 0.68],
            [x - 0.013, h - depth * 1.08],
            [x - 0.02, h - depth * 0.82],
          ]
          shape(
            c,
            snow.map((q) => hinge(...q)),
            P.cream,
          )
        }
        shape(
          c,
          [
            [0.03, 1],
            [0.13, 0.69],
            [0.17, 0.75],
            [0.24, 0.48],
            [0.31, 0],
            [0.13, 0],
            [0.075, 0.45],
          ].map((q) => hinge(...q)),
          alpha(P.ink, 0.21),
        )
      }
      if (k >= 2) {
        for (let j = 0; j < 38; j++) {
          const x = (j / 37 - 0.5) * 0.88
          const base = 0.43 + 0.24 * sin(x * 6.7 + k * 4.3),
            h = 0.45 + random(j + k * 449) * 0.54
          const pts = []
          for (const sign of [-1, 1]) {
            const side = []
            for (let i = 0; i < 3; i++) {
              const y = base + i * 0.23 * h
              side.push(
                hinge(x + sign * (0.021 - i * 0.004), y),
                hinge(x + sign * 0.006, y + h * 0.33),
              )
            }
            pts.push(...(sign < 0 ? side : side.reverse()))
            if (sign < 0) pts.push(hinge(x, base + h))
          }
          shape(c, pts, color)
        }
      }
      if (k === 3)
        line(
          c,
          ...hinge(-0.46, 0),
          ...hinge(0.46, 0),
          alpha(P.cream, 0.66),
          1.5,
        )
      c.restore()
    }
    if (print) fade(c, ease(0.79, 0.99, p), () => show(print))
  }
  popup(p)
}

export function PopUpBook({
  effect = 'landscape',
  depth = 70,
  word = 'NORTH PASS',
  ...props
}) {
  return (
    <WorkshopStage
      label="Book"
      issue="04"
      title="North Pass"
      scrub="right"
      initial={0.64}
      draw={draw}
      word={word}
      effect={effect}
      amount={depth}
      {...props}
    />
  )
}
