import {
  alpha,
  circle,
  grad,
  line,
  random,
  rect,
  shape,
} from './workSurface.js'
import { aqua, gold, ink, lilac, sky, steel, white } from './opticalLight.js'
const palettes = {
  alpine: ['#557fa0', '#f2dabb', '#e58952', '#99abbc', '#355161', '#0e252f'],
  coast: ['#368898', '#c1ddcd', '#ffe498', '#489cb0', '#226586', '#12344a'],
  night: ['#080f29', '#654e92', '#f2e2ff', '#44396e', '#211f46', '#0c1021'],
  forest: ['#698c84', '#ebdba1', '#fff4cf', '#588579', '#2d5b55', '#0c292d'],
  city: ['#34304a', '#ef8f79', '#ffdea7', '#845768', '#452f46', '#111824'],
}
export const places = Object.keys(palettes)
export const titles = [
  'North Pass',
  'Salt Air',
  'After Dark',
  'Still Wood',
  'City Lights',
]

function trees(g, w, h, seed, tint, height) {
  const n = Math.ceil(w / 12)
  for (let i = 0; i < n; i++) {
    const x = (i * w) / n,
      b = 1 + seed * 1000 + i
    const H =
      height * (0.16 + 0.48 * random(b) + 0.46 * Math.abs(x / w - 0.5) * 2)
    const y = h - H
    rect(g, x - H * 0.012, y, H * 0.024, H, tint)
    for (let j = 0; j < 8; j++) {
      const a = 0.025 + j * 0.015,
        r = H * a,
        Y = y + j * H * 0.115
      shape(
        g,
        [
          [x, Y],
          [x + r, Y + H * 0.21],
          [x + r * 0.27, Y + H * 0.177],
          [x, Y + H * 0.23],
          [x - r, Y + H * 0.215],
        ],
        tint,
      )
    }
  }
}
function city(g, w, h, seed, tint) {
  for (let i = 0, x = -20; x < w; i++) {
    const a = random(i + 42 * seed),
      W = 24 + a * 60,
      H = h * (0.18 + 0.51 * random(i * 30 + seed)) * (1 - seed * 0.075)
    const y = h - H
    rect(g, x, y, W, H, tint)
    rect(g, x, y, W * 0.21, H, '#0a163431')
    if (i % 3 === 0)
      line(g, x + W * 0.35, y, x + W * 0.35, y - H * 0.14, tint, 2)
    for (let u = 7; u < W - 4; u += 8)
      for (let v = 9; v < H; v += 12)
        if (random(i * 7 + u + v * 2) > 0.73)
          rect(g, x + u, y + v, 3, 6, alpha(gold, 0.3 + a * 0.64))
    x += W - 2
  }
}
function ridge(g, w, h, j, tint, snow) {
  const points = [[-1, h]]
  for (let i = -1; i <= 71; i++) {
    const x = i / 70,
      peak = Math.exp(-Math.pow((x - 0.4 + j * 0.105) / 0.14, 2))
    const y =
      0.62 +
      j * 0.123 -
      0.32 * peak * (1 - j * 0.3) -
      0.074 * random(i + j * 200) +
      0.04 * Math.sin(i * 0.37)
    points.push([x * w, y * h])
  }
  points.push([w + 1, h])
  shape(g, points, tint)
  for (let i = 1; i < points.length - 2; i++) {
    const [x, y] = points[i]
    if (snow && y < h * 0.405)
      shape(
        g,
        [
          [x, y],
          points[i + 1],
          [x - w * 0.029, y + 0.045 * h + random(i) * 0.07 * h],
        ],
        i % 2 ? white : '#cee3ef',
      )
    else if (j === 0)
      shape(
        g,
        [[x, y], points[i + 1], [x - w * 0.06, y + 0.09 * h]],
        '#1019311d',
      )
  }
}
// Every depth plane is a separate static negative. Cursor parallax and
// lens blur are applied during composition, never baked into the next frame.
export function scenery(g, w, h, place, plane) {
  const p = palettes[place] ?? palettes.alpine
  if (plane === 0) {
    rect(g, 0, 0, w, h, grad(g, 0, 0, 0, h * 0.78, p[0], p[1]))
    if (place === 'night')
      for (let i = 0; i < 340; i++)
        circle(
          g,
          random(3 * i) * w,
          random(3 * i + 1) * h * 0.64,
          0.35 + random(3 * i + 2),
          alpha(white, 0.3 + random(3 * i + 2) * 0.7),
        )
    circle(g, w * 0.665, h * 0.29, Math.min(w, h) * 0.13, p[2])
  } else if (plane < 4) {
    if (place === 'city') city(g, w, h, plane, p[plane + 2])
    else if (place === 'forest')
      trees(g, w, h, plane, p[plane + 2], h * (1 - plane * 0.126))
    else if (place === 'coast') {
      if (plane === 1) {
        rect(
          g,
          0,
          h * 0.48,
          w,
          h * 0.52,
          grad(g, 0, h * 0.48, 0, h, p[3], p[4]),
        )
        for (let i = 0; i < 750; i++) {
          const y = h * (0.49 + 0.46 * random(i)),
            x = w * random(i + 131)
          rect(
            g,
            x,
            y,
            random(i * 3) * 43,
            0.5 + random(i),
            Math.abs(x / w - 0.64) < 0.12 ? alpha(p[2], 0.6) : '#e0ffff48',
          )
        }
      } else {
        const left = plane === 2
        shape(
          g,
          [
            [left ? 0 : w, h * (left ? 0.38 : 0.55)],
            [w * (left ? 0.31 : 0.75), h * 0.58],
            [w * (left ? 0.45 : 0.65), h * 0.78],
            [left ? 0 : w, h * 0.96],
          ],
          p[plane + 2],
        )
      }
    } else ridge(g, w, h, plane - 1, p[plane + 2], plane === 1)
  } else if (place === 'city' || place === 'night') {
    for (let i = 0; i < 65; i++) {
      const a = random(i + 215)
      circle(
        g,
        w * random(i),
        h * (0.65 + 0.4 * random(i + 300)),
        a * 11,
        alpha([gold, lilac, aqua, white][i % 4], 0.1 + 0.35 * a),
      )
    }
  } else if (place === 'coast') {
    shape(
      g,
      [
        [0, h],
        [0, h * 0.75],
        [w * 0.29, h * 0.69],
        [w * 0.42, h * 0.81],
        [w * 0.7, h * 0.93],
        [w, h * 0.74],
        [w, h],
      ],
      ink,
    )
  } else trees(g, w, h, 8, place === 'forest' ? ink : '#081c27', h * 0.58)
}
export function printScene(g, w, h, place) {
  for (let i = 0; i < 5; i++) scenery(g, w, h, place, i)
}
