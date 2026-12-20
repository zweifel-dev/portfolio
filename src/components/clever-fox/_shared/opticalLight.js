import { rect, grad, alpha, type, fade, line } from './workSurface.js'
export const ink = '#0b1320',
  sky = '#233844',
  white = '#effaff',
  steel = '#778f9c',
  aqua = '#83e5e5',
  lilac = '#ada7ff',
  gold = '#ffa95f',
  coral = '#ff7486'
export const tau = Math.PI * 2
export function glow(g, x, y, r, ...colors) {
  const f = g.createRadialGradient(x, y, 0, x, y, r)
  colors.forEach((a, i) => f.addColorStop(i / (colors.length - 1), a))
  return f
}
export function background({ c, W, H, layer, show }) {
  show(
    layer('base', (g) => {
      rect(
        g,
        0,
        0,
        W,
        H,
        glow(g, W * 0.48, H * 0.37, Math.max(W, H) * 0.64, sky, ink),
      )
      for (let x = 16; x < W; x += 32)
        for (let y = 16; y < H; y += 32) rect(g, x, y, 1.4, 1.4, '#b1cad72e')
    }),
  )
}
export function plate({ c, W, H }, title, caption) {
  const size = Math.max(16, Math.min(W, H) * 0.032)
  const x = W * 0.045,
    y = H * 0.875
  fade(c, 0.88, () => {
    line(c, x, y, x + 20, y, gold, 2)
    type(
      c,
      title.toUpperCase(),
      x + 30,
      y,
      size,
      white,
      'monospace',
      '600',
      'left',
      W * 0.53,
    )
    type(
      c,
      caption,
      W - x,
      y,
      size,
      aqua,
      'monospace',
      '500',
      'right',
      W * 0.31,
    )
  })
}
export function opticalType(g, W, H, word, color = white) {
  type(
    g,
    word,
    W / 2,
    H * 0.49,
    Math.min(H * 0.51, W * 0.35),
    color,
    'Arial',
    '900',
    'center',
    W * 0.82,
  )
}
export function landscapeCaption({ c, W, H }, text) {
  rect(
    c,
    0,
    H * 0.55,
    W,
    H * 0.45,
    grad(c, 0, H * 0.55, 0, H, alpha(ink, 0), alpha(ink, 0.85)),
  )
  plate({ c, W, H }, text, 'IRIS / 35 MM')
}
