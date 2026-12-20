// All drawings share a 500-unit high work surface. Keep the raster caches
// local to a single mounted page and discard them when the print size changes.
export const clamp = (n) => Math.min(1, Math.max(0, n)),
  mix = (a, b, t) => a + (b - a) * t
export const ease = (a, b, t) => {
  let q = clamp((t - a) / (b - a))
  return q * q * (3 - 2 * q)
}
const { sin } = Math
export function random(n) {
  let z = sin(n * 43.792 + 13.017) * 9021.723
  return z - Math.floor(z)
}
export const P = {
  page: '#efdfc0',
  cream: '#fff4da',
  ink: '#122e31',
  pine: '#194044',
  mid: '#2e6161',
  teal: '#6d9a92',
  sky: '#aec8bc',
  blue: '#387a90',
  red: '#bf4228',
  rust: '#8c3023',
  fire: '#f1854a',
  gold: '#efc477',
  desk: '#2d4a44',
  deep: '#0c1720',
  shine: '#fff9e6',
}
export const alpha = (color, k) =>
  color +
  Math.round(clamp(k) * 255)
    .toString(16)
    .padStart(2, '0')
export function fade(g, a, f) {
  g.save()
  g.globalAlpha *= clamp(a)
  f()
  g.restore()
}
export function local(g, x, y, angle, scale, f) {
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  g.scale(scale, scale)
  f()
  g.restore()
}
export function rect(g, x, y, w, h, col) {
  g.fillStyle = col
  g.fillRect(x, y, w, h)
}
export function circle(g, x, y, r, col) {
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
  g.fillStyle = col
  g.fill()
}
export function shape(g, pts, fill, stroke, width = 1, close = true) {
  g.beginPath()
  g.moveTo(...pts[0])
  for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i])
  if (close) g.closePath()
  if (fill) {
    g.fillStyle = fill
    g.fill()
  }
  if (stroke) {
    g.strokeStyle = stroke
    g.lineWidth = width
    g.stroke()
  }
}
export function line(g, x, y, u, v, col, w = 1) {
  shape(
    g,
    [
      [x, y],
      [u, v],
    ],
    null,
    col,
    w,
    false,
  )
}
export function grad(g, x, y, X, Y, ...colors) {
  const f = g.createLinearGradient(x, y, X, Y)
  colors.forEach((a, i) => f.addColorStop(i / (colors.length - 1), a))
  return f
}
export function type(
  g,
  str,
  x,
  y,
  size,
  col,
  font = 'Arial',
  weight = '600',
  align = 'left',
  max = 1e5,
) {
  g.font = weight + ' ' + size + 'px ' + font
  g.textBaseline = 'middle'
  g.textAlign = align
  g.fillStyle = col
  g.fillText(str, x, y, max)
}

export function workSurface(
  { ctx: c, width, height, snapshot },
  cache,
  preserveAspect = false,
) {
  const H = preserveAspect ? Math.max(500, (560 * height) / width) : 500,
    W = preserveAspect
      ? (H * width) / height
      : Math.max(490, Math.min(1400, Math.round((H * width) / height))),
    D = Math.min(2, height / H)
  c.scale(width / W, height / H)
  c.lineJoin = 'round'
  function shadow(g, d, opacity = 0.55) {
    g.shadowColor = alpha(P.deep, opacity)
    g.shadowBlur = D * d * 1.3
    g.shadowOffsetY = D * d
    g.shadowOffsetX = D * d * 0.35
  }
  function layer(key, fn, w = W, h = H, d = D) {
    if (cache[key]) return cache[key]
    const a = document.createElement('canvas')
    a.width = Math.ceil(d * w)
    a.height = Math.ceil(d * h)
    const g = a.getContext('2d')
    g.scale(a.width / w, a.height / h)
    fn(g, w, h)
    cache[key] = a
    return a
  }
  function show(a, x = 0, y = 0, w = W, h = H) {
    c.drawImage(a, x, y, w, h)
  }
  function grain(g, w, h, opacity = 1) {
    const paper = layer(
      'pulp',
      (q) => {
        for (let i = 0; i < 8900; i++) {
          const x = random(3 * i) * 230,
            y = random(i * 3 + 1) * 230
          rect(
            q,
            x,
            y,
            0.42 + random(i + 122) * 1.7,
            i % 17 ? 0.85 : 2,
            alpha(i % 2 ? P.deep : P.cream, 0.04 + 0.09 * random(3 * i + 2)),
          )
        }
      },
      230,
      230,
      1,
    )
    fade(g, opacity, () =>
      rect(g, 0, 0, w, h, g.createPattern(paper, 'repeat')),
    )
  }
  // Outside the design width range the backdrop stretches to cover the frame.
  // Round foreground objects can cancel that stretch before rotating.
  const aspect = (width * H) / (height * W)
  return { c, W, H, D, aspect, shadow, layer, show, grain, snapshot, cache }
}
