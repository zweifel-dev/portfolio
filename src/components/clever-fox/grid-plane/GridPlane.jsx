import { useCanvasMotion } from '../_shared/useCanvasMotion.js'
import './GridPlane.css'

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
function hash(x, y, seed = 0) {
  let n =
    Math.imul(x + 13, 374761393) +
    Math.imul(y + 57, 668265263) +
    Math.imul(seed, 1274126177)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
function dot(ctx, x, y, r, color) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 2 * Math.PI)
  ctx.fillStyle = color
  ctx.fill()
}
function halo(ctx, x, y, r, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, r)
  light.addColorStop(0, color)
  light.addColorStop(1, 'transparent')
  dot(ctx, x, y, r, light)
}
function glow(state, u, v) {
  const { point: p, time, impulse } = state
  const lens = p.power * Math.exp(-((u - p.x) ** 2 * 67 + (v - p.y) ** 2 * 27))
  const age = impulse ? time - impulse.time : 2
  if (age > 1.75) return lens
  const radius = Math.hypot((u - impulse.x) * 1.6, v - impulse.y)
  return lens + Math.exp(-((radius - age * 0.77) ** 2) * 97) * (1 - age / 1.75)
}
function intersections(ctx, w, h, step, state) {
  const nodes = []
  const { time, still } = state
  const cols = Math.ceil(w / step / 2) + 2,
    rows = Math.ceil(h / step / 2) + 2
  let lit = 0
  // Offset each intersection in the inclined light field. Both families
  // of wires share the projected point so the mesh stays connected.
  for (let j = -rows; j <= rows; j++) {
    const row = []
    for (let i = -cols; i <= cols; i++) {
      const x = w / 2 + i * step,
        y = h / 2 + j * step
      const pull = glow(state, x / w, y / h)
      const seed = hash(i, j)
      const crest = Math.max(
        0,
        Math.cos(time * (0.95 + seed * 0.55) + hash(j, i, 28) * 6.28),
      )
      const power = clamp((still || seed < 0.77 ? 0 : crest ** 7) + pull, 0, 1)
      const lift = (still ? 0 : pull) * step * 0.79
      row.push({ x: x + lift * 0.31, y: y - lift, power })
      if (power > 0.44) lit++
    }
    nodes.push(row)
  }
  ctx.strokeStyle = '#73d2ec40'
  ctx.lineWidth = 1.4
  ctx.beginPath()
  for (let j = 0; j < nodes.length; j++)
    for (let i = 0; i < nodes[j].length; i++) {
      const a = nodes[j][i]
      const b = nodes[j][i - 1],
        c = nodes[j - 1]?.[i]
      if (b) {
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
      }
      if (c) {
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(c.x, c.y)
      }
    }
  ctx.stroke()
  for (const row of nodes)
    for (const { x, y, power } of row) {
      dot(ctx, x, y, 2.4, '#568fa5')
      if (power < 0.02) continue
      ctx.globalAlpha = power
      halo(ctx, x, y, step * 0.96, '#07eed5cf')
      dot(ctx, x, y, 4 + power * 3, '#70fff4')
      dot(ctx, x - 1, y - 1, 3, '#f4ffff')
      ctx.globalAlpha = 1
    }
  ctx.canvas.dataset.lit = String(lit)
}
function selection(cols, rows, beat) {
  const order = Array.from({ length: cols * rows }, (_, i) => i)
  order.sort((a, b) => hash(a, beat) - hash(b, beat))
  const ranks = new Uint16Array(order.length)
  order.forEach((index, rank) => {
    ranks[index] = rank
  })
  return ranks
}
// Crossfade two independently sampled populations. Stagger the shutters
// so the wall never flashes in unison, even at the shortest interval.
function flicker(ctx, w, h, step, state, density, cadence, cache) {
  const cols = Math.ceil(w / step),
    rows = Math.ceil(h / step)
  const amount = Number.isFinite(density) ? clamp(density, 0, 1) : 0.18
  const ms = Number.isFinite(cadence) ? clamp(cadence, 500, 5000) : 1400
  const t = state.still ? 0 : (state.time * 1000) / ms
  const beat = Math.floor(t)
  const key = [cols, rows, beat].join('/')
  if (key !== cache.key) {
    cache.current = selection(cols, rows, beat)
    cache.next = selection(cols, rows, beat + 1)
    cache.key = key
  }
  const count = Math.round(cols * rows * amount)
  ctx.canvas.dataset.beat = String(beat)
  ctx.canvas.dataset.lit = String(count)
  ctx.fillStyle = '#151128'
  ctx.fillRect(0, 0, w, h)
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = i * step,
        y = j * step,
        n = i + j * cols
      const u = (x + step * 0.5) / w,
        v = (y + step * 0.5) / h
      const rel = clamp((t - beat - hash(i, j) * 0.38) / 0.62, 0, 1)
      const f = rel * rel * (3 - 2 * rel)
      const seed = hash(i, j, 31)
      const warm = seed > 0.6
      const light = clamp(
        Number(cache.current[n] < count) * (1 - f) +
          Number(cache.next[n] < count) * f +
          glow(state, u, v),
        0,
        1,
      )
      ctx.fillStyle = '#2a203e'
      ctx.fillRect(x + 2, y + 2, step - 3, step - 3)
      ctx.fillStyle = '#413550'
      ctx.fillRect(x + 2, y + 2, step - 3, 1.3)
      if (light < 0.005) continue
      ctx.globalAlpha = light
      ctx.fillStyle = warm ? '#fa5e70' : '#f19b58'
      ctx.fillRect(x + 2, y + 2, step - 3, step - 3)
      ctx.fillStyle = warm ? '#ffac9b' : '#ffe296'
      ctx.fillRect(
        x + 2,
        y + 2,
        step - 3,
        1 + light * (step - 6) * (0.65 + seed * 0.3),
      )
      ctx.fillStyle = '#fff7c7'
      ctx.fillRect(x + 2, y + 2, step - 3, 1.8)
      halo(
        ctx,
        x + step * 0.5,
        y + step * 0.33,
        step * 0.9,
        warm ? '#ff456389' : '#fff7bc92',
      )
      ctx.globalAlpha = 1
    }
}
const formation = [
  [0, -2],
  [1, -1],
  [2, 0],
  [1, 1],
  [0, 2],
  [-1, 1],
  [-2, 0],
  [-1, -1],
]
function polygon(ctx, vertices, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  vertices.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.fill()
}
function pattern(ctx, w, h, step, state, cells, stroke, strokeWidth) {
  const { time, still } = state
  const gap = Number.isFinite(strokeWidth) ? clamp(strokeWidth, 0.5, 6) : 1
  const nx = Math.ceil(w / step / 2),
    ny = Math.ceil(h / step / 2)
  ctx.fillStyle = '#121427'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#363854'
  if (typeof stroke === 'string') ctx.strokeStyle = stroke
  ctx.lineWidth = gap
  ctx.beginPath()
  for (let i = -nx; i <= nx; i++) {
    const x = w / 2 + (i - 0.5) * step
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
  }
  for (let j = -ny; j <= ny; j++) {
    const y = h / 2 + (j - 0.5) * step
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
  }
  ctx.stroke()
  const selected = new Map()
  if (Array.isArray(cells))
    cells.forEach((cell, index) => {
      if (
        !Array.isArray(cell) ||
        !cell.every(Number.isInteger) ||
        cell.length !== 2
      )
        return
      selected.set(cell.join(','), index)
    })
  let lit = 0
  const layers = []
  for (let j = -ny; j <= ny; j++)
    for (let i = -nx; i <= nx; i++) {
      const x = w / 2 + i * step,
        y = h / 2 + j * step
      const index = selected.get(i + ',' + j)
      const pulse = glow(state, x / w, y / h)
      const active = index != null
      if (!active && pulse < 0.075) continue
      const clock =
        active && !still ? 0.5 + 0.5 * Math.cos(time * 2 - index * 0.49) : 0
      const level = clamp((active ? 0.22 + 0.78 * clock : 0) + pulse, 0, 1)
      if (active) lit++
      const lift = still ? 0 : level * step * 0.34
      const r = (step - gap - 2) * 0.5
      const l = x - r,
        t = y - r,
        b = y + r,
        right = x + r
      const px = -lift * 0.56,
        py = -lift
      // Paint each inset shadow before any top face. Raised cells can
      // overhang their neighbor without cutting off the lower edge.
      ctx.fillStyle = '#00071c99'
      ctx.fillRect(l + lift * 0.24, t + lift * 0.41, 2 * r, 2 * r)
      layers.push({ l, t, b, right, px, py, level, active })
    }
  for (const tile of layers) {
    const { l, t, b, right, px, py, level, active } = tile
    const a = [l + px, t + py],
      c = [right + px, b + py],
      d = [l + px, b + py],
      e = [right + px, t + py]
    polygon(ctx, [e, [right, t], [right, b], c], '#31348a')
    polygon(ctx, [c, [right, b], [l, b], d], '#5844c8')
    const gloss = ctx.createLinearGradient(l, t, right, b)
    gloss.addColorStop(0, active ? '#fff0f9' : '#bafcfa')
    gloss.addColorStop(0.18, active ? '#c8adff' : '#3dcefb')
    gloss.addColorStop(1, active ? '#7150ce' : '#4a4cfe')
    ctx.globalAlpha = 0.55 + 0.45 * level
    polygon(ctx, [a, e, c, d], gloss)
    ctx.globalAlpha = 1
    polygon(ctx, [a, e, [e[0], e[1] + 1.7], [a[0], a[1] + 1.7]], '#effcff')
  }
  ctx.canvas.dataset.lit = String(lit)
}
// One camera maps every vertex, including the artwork on the raised
// tiles. Hit testing uses projected centers on the unlit plane so a
// rising tile cannot chase itself out of focus.
function wall(ctx, w, h, size, state, cache) {
  const step = Math.max(62, size) * 1.31
  const { point: p, time, dt, still } = state
  const tx = (p.x - 0.5) * p.power,
    ty = (p.y - 0.5) * p.power
  const panX = still
    ? 0
    : -tx * step * 2.4 + Math.sin(time * 0.36) * step * 0.25
  const panY = still
    ? 0
    : -ty * step * 1.7 + Math.sin(time * 0.51) * step * 0.18
  const yaw = 0.39 + (still ? 0 : tx * 0.21),
    pitch = 0.39 + (still ? 0 : ty * 0.18)
  const a = Math.cos(yaw),
    b = Math.sin(yaw),
    c = Math.cos(pitch),
    s = Math.sin(pitch)
  const roll = -0.18
  const cr = Math.cos(roll),
    sr = Math.sin(roll)
  function project(x, y, z) {
    const horizontal = x * a + z * b
    const depth = z * a - x * b
    const vertical = y * c - depth * s
    const distance = y * s + depth * c
    const zoom = 1150 / (1150 - distance)
    return [
      w / 2 + (horizontal * cr - vertical * sr) * zoom,
      h / 2 + (horizontal * sr + vertical * cr) * zoom,
      distance,
    ]
  }
  const tiles = []
  const rx = Math.ceil(w / step) + 3,
    ry = Math.ceil(h / step) + 3
  let nearest,
    best = Infinity
  const hx = w * (0.5 + tx),
    hy = h * (0.5 + ty)
  for (let row = -ry; row <= ry; row++)
    for (let col = -rx; col <= rx; col++) {
      const x = col * step + panX,
        y = row * step + panY
      const [u, v, z] = project(x, y, 0)
      if (
        u < -step * 1.5 ||
        u > w + step * 1.5 ||
        v < -step * 1.5 ||
        v > h + step * 1.5
      )
        continue
      const distance = Math.hypot(u - hx, v - hy)
      const key = col + ',' + row
      if (distance < best) {
        best = distance
        nearest = key
      }
      tiles.push({ x, y, u, v, z, col, row, key })
    }
  const energy = cache.energy ?? new Map()
  cache.energy = new Map()
  let peak = 0
  for (const tile of tiles) {
    const { key, u, v } = tile
    const target = key === nearest ? 1 : 0
    const old = energy.get(key) ?? target
    const hot = still ? target : target + (old - target) * Math.exp(-dt * 13)
    cache.energy.set(key, hot)
    const pulse = still ? 0 : glow(state, u / w, v / h)
    tile.light = hot
    tile.height = step * (0.068 + (still ? 0 : hot * 0.42 + pulse * 0.14))
    peak = Math.max(peak, tile.height)
    tile.z += tile.height * a * c
  }
  // Far faces first. The side walls and individual bevels use the same
  // local normal as the face, leaving real overlap along the near edge.
  tiles.sort((a, b) => a.z - b.z)
  ctx.fillStyle = '#080f1e'
  ctx.fillRect(0, 0, w, h)
  for (const tile of tiles) {
    const { x, y, height, light, col, row } = tile
    const seed = hash(col, row)
    const map = (u, v, z = height) => project(x + u * step, y + v * step, z)
    const r = 0.46
    const corners = [
      [-r, -r],
      [r, -r],
      [r, r],
      [-r, r],
    ]
    const base = corners.map(([i, j]) => map(i, j, 0))
    const face = corners.map(([i, j]) => map(i, j))
    if (light > 0.03) {
      ctx.globalAlpha = light * 0.69
      halo(ctx, tile.u, tile.v, step * 1.18, '#ff9d41')
      ctx.globalAlpha = 1
    }
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      polygon(
        ctx,
        [base[i], base[j], face[j], face[i]],
        i === 2 ? '#24324a' : '#0e182a',
      )
    }
    const tone = ctx.createLinearGradient(
      face[0][0],
      face[0][1],
      face[2][0],
      face[2][1],
    )
    const field = ['#245c73', '#6954a6', '#264799', '#8e547d', '#236969'][
      Math.floor(seed * 5)
    ]
    tone.addColorStop(0, '#c8e6ff')
    tone.addColorStop(0.025, field)
    tone.addColorStop(0.7, '#142442')
    tone.addColorStop(1, field)
    polygon(ctx, face, tone)
    if (light > 0.001) {
      ctx.globalAlpha = light
      const sun = ctx.createLinearGradient(
        face[0][0],
        face[0][1],
        face[2][0],
        face[2][1],
      )
      sun.addColorStop(0, '#fffbd1')
      sun.addColorStop(0.34, '#ffbf53')
      sun.addColorStop(1, '#ff7235')
      polygon(ctx, face, sun)
      ctx.globalAlpha = 1
    }
    const ink = light > 0.56 ? '#432143' : '#d4edff'
    const symbol = Math.floor(hash(row + 3, col, 11) * 4)
    ctx.globalAlpha = 0.66 + light * 0.34
    for (let strip = 0; strip < 5; strip++) {
      ctx.beginPath()
      const angle = time * 0.13 + seed * 6.28
      const width = 0.3 - strip * 0.046
      const n = symbol === 1 ? 4 : 36
      for (let k = 0; k <= n; k++) {
        const t = (k * Math.PI * 2) / n
        const radius =
          symbol === 0 ? width * (0.86 + 0.15 * Math.cos(6 * t)) : width
        const u = Math.cos(t) * radius
        const v = Math.sin(t) * (symbol === 2 ? 0.07 + strip * 0.044 : radius)
        const rot = angle + (symbol === 3 ? strip * 0.16 : 0)
        const [sx, sy] = map(
          u * Math.cos(rot) - v * Math.sin(rot),
          v * Math.cos(rot) + u * Math.sin(rot),
        )
        if (k) ctx.lineTo(sx, sy)
        else ctx.moveTo(sx, sy)
      }
      ctx.lineWidth = 1.6 + light * 0.85
      ctx.strokeStyle = ink
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }
  ctx.canvas.dataset.lit = '1'
  ctx.canvas.dataset.nearest = nearest
  ctx.canvas.dataset.pan = panX.toFixed(2)
  ctx.canvas.dataset.lift = peak.toFixed(2)
}
function create(ctx, { width: w, height: h }) {
  const backdrop = ctx.createRadialGradient(
    w * 0.43,
    h * 0.51,
    12,
    w * 0.51,
    h * 0.52,
    w * 0.65,
  )
  backdrop.addColorStop(0, '#0d3847')
  backdrop.addColorStop(0.72, '#07182b')
  backdrop.addColorStop(1, '#020c1d')
  const cache = {}
  return {
    draw(
      state,
      { size, variant, density, cadence, cells, stroke, strokeWidth },
    ) {
      const step = Number.isFinite(size) ? clamp(size, 20, 100) : 42
      ctx.canvas.dataset.size = String(step)
      ctx.fillStyle = backdrop
      ctx.fillRect(0, 0, w, h)
      if (variant !== 'wall') {
        delete ctx.canvas.dataset.nearest
        delete ctx.canvas.dataset.pan
        delete ctx.canvas.dataset.lift
        cache.energy = null
      }
      if (variant !== 'flicker') delete ctx.canvas.dataset.beat
      if (variant === 'flicker')
        flicker(ctx, w, h, step, state, density, cadence, cache)
      else if (variant === 'pattern')
        pattern(ctx, w, h, step, state, cells, stroke, strokeWidth)
      else if (variant === 'wall') wall(ctx, w, h, step, state, cache)
      else intersections(ctx, w, h, step, state)
    },
  }
}

export function GridPlane({
  size = 42,
  variant = 'dots',
  density = 0.18,
  cadence = 1400,
  cells = formation,
  stroke,
  strokeWidth = 1,
  motion = true,
  defaultPaused = false,
  children,
  className = '',
}) {
  const { canvas, fixed, paused, toggle } = useCanvasMotion(
    create,
    { size, variant, density, cadence, cells, stroke, strokeWidth },
    motion,
    defaultPaused,
  )
  return (
    <div
      data-variant={variant}
      className={['fox-grid-plane', className].join(' ')}
    >
      <button
        type="button"
        className="fox-grid-plane__surface"
        aria-label="Excite the grid"
      >
        <canvas ref={canvas} aria-hidden="true" width={800} height={500} />
      </button>
      {children && <div className="fox-grid-plane__copy">{children}</div>}
      {!fixed && (
        <button
          type="button"
          className="fox-grid-plane__toggle"
          onClick={toggle}
        >
          {paused ? 'Resume' : 'Pause'}
        </button>
      )}
    </div>
  )
}
