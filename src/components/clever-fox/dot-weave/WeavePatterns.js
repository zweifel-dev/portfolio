const clamp = (t) => Math.max(0, Math.min(1, t))
const tau = Math.PI * 2
export function mountWeave(host, layer, variant) {
  const node = layer.firstElementChild
  const doc = host.ownerDocument,
    win = doc.defaultView
  const media = win.matchMedia?.(
    '(prefers-reduced-motion: reduce), (forced-colors: active)',
  )
  const ctx = win.CanvasRenderingContext2D && node.getContext('2d')
  if (!ctx) return
  const s = { x: 0, y: 0, time: 0, energy: 0, waves: [], width: 0, height: 0 }
  let frame = null,
    last = null,
    visible = true,
    options = null,
    desired = {},
    hold = 0,
    tx = 0,
    ty = 0
  const fixed = () =>
    !options.motion || media?.matches || !win.requestAnimationFrame
  const hidden = () => !visible || doc.hidden
  function paint() {
    if (!options) return
    node.dataset.energy = s.energy.toFixed(3)
    node.dataset.waves = String(s.waves.length)
    node.dataset.pitch = s.spacing.toFixed(2)
    node.dataset.phase = fixed()
      ? 'still'
      : hidden()
        ? 'hidden'
        : options.paused
          ? 'paused'
          : frame !== null
            ? 'active'
            : 'rest'
    layer.style.setProperty('--loom-x', s.x + 'px')
    layer.style.setProperty('--loom-y', s.y + 'px')
    layer.style.setProperty('--loom-light', String(s.energy))
    ctx.clearRect(0, 0, s.width, s.height)
    ctx.save()
    patterns[variant](ctx, s)
    ctx.restore()
  }
  function stop() {
    if (frame !== null) win.cancelAnimationFrame(frame)
    frame = last = null
    host.dataset.moving = 'false'
  }
  function reset() {
    stop()
    hold = s.energy = s.time = 0
    s.waves = []
    Object.assign(s, desired)
    paint()
  }
  function wake() {
    if (frame !== null || fixed() || options.paused || hidden()) return
    host.dataset.moving = 'true'
    frame = win.requestAnimationFrame(tick)
  }
  function tick(now) {
    frame = null
    if (fixed() || hidden()) {
      reset()
      return
    }
    const dt = last === null ? 16 : Math.min(60, Math.max(0, now - last))
    last = now
    s.time += dt
    hold = Math.max(0, hold - dt)
    const mix = 1 - Math.exp(-dt / 58)
    s.x += (tx - s.x) * mix
    s.y += (ty - s.y) * mix
    s.energy +=
      (Number(hold > 0) - s.energy) * (1 - Math.exp(-dt / (hold ? 58 : 156)))
    s.waves = s.waves.filter((w) => {
      w.age = (s.time - w.start) / 1040
      return w.age < 1
    })
    let changing = false
    for (const key in desired) {
      s[key] += (desired[key] - s[key]) * (1 - Math.exp(-dt / 99))
      if (Math.abs(s[key] - desired[key]) < 0.002) s[key] = desired[key]
      else changing = true
    }
    if (!changing && s.energy < 0.004 && !hold && !s.waves.length) {
      reset()
      return
    }
    wake()
    paint()
  }
  function sync() {
    if (!options) return
    if (fixed() || hidden()) {
      reset()
      return
    }
    if (options.paused) stop()
    else if (
      s.energy ||
      hold ||
      s.waves.length ||
      Object.keys(desired).some((k) => desired[k] !== s[k])
    )
      wake()
    paint()
  }
  function configure(settings) {
    const first = options === null
    options = settings
    const prior = desired
    desired = settings.values
    for (const key in desired)
      if (first || (options.paused && prior[key] !== desired[key]))
        s[key] = desired[key]
    s.ink = win.getComputedStyle(layer).color
    s.opacity = settings.opacity
    sync()
  }
  function layout() {
    const rect = host.getBoundingClientRect()
    const w = host.clientWidth || rect.width || 1,
      h = host.clientHeight || rect.height || 1
    if (s.width === w && s.height === h) return
    const density = Math.min(
      win.devicePixelRatio || 1,
      2,
      2048 / Math.max(w, h),
    )
    node.width = Math.max(1, Math.round(w * density))
    node.height = Math.max(1, Math.round(h * density))
    ctx.setTransform(node.width / w, 0, 0, node.height / h, 0, 0)
    s.width = w
    s.height = h
    s.diagonal = Math.hypot(w, h)
    s.x = tx = w * 0.5
    s.y = ty = h * 0.5
    reset()
  }
  function input(e) {
    if (!options || fixed() || hidden() || options.paused || e.defaultPrevented)
      return
    const rect = host.getBoundingClientRect()
    const pointer =
      Number.isFinite(e.clientX) && (e.type !== 'click' || e.detail)
    const focus = pointer ? null : e.target.getBoundingClientRect()
    tx =
      clamp(
        ((pointer ? e.clientX : focus.left + focus.width / 2) - rect.left) /
          (rect.width || 1),
      ) * s.width
    ty =
      clamp(
        ((pointer ? e.clientY : focus.top + focus.height / 2) - rect.top) /
          (rect.height || 1),
      ) * s.height
    if (!s.energy) {
      s.x = tx
      s.y = ty
    }
    if (e.type === 'click') {
      s.waves.push({ x: tx, y: ty, start: s.time, age: 0 })
      if (s.waves.length > 3) s.waves.shift()
    }
    hold = 302
    wake()
  }
  layout()
  const events = ['pointermove', 'pointerdown', 'focusin', 'click']
  const resize = win.ResizeObserver && new win.ResizeObserver(layout)
  const observer =
    win.IntersectionObserver &&
    new win.IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
  resize?.observe(host)
  observer?.observe(host)
  events.forEach((k) => host.addEventListener(k, input))
  media?.addEventListener?.('change', sync)
  doc.addEventListener('visibilitychange', sync)
  return {
    configure,
    dispose() {
      stop()
      layer.style.removeProperty('--loom-x')
      layer.style.removeProperty('--loom-y')
      layer.style.removeProperty('--loom-light')
      resize?.disconnect()
      observer?.disconnect()
      events.forEach((k) => host.removeEventListener(k, input))
      media?.removeEventListener?.('change', sync)
      doc.removeEventListener('visibilitychange', sync)
    },
  }
}

function field(s, x, y, radius = 106) {
  let energy =
    s.energy *
    Math.exp((-2.15 * ((x - s.x) ** 2 + (y - s.y) ** 2)) / (radius * radius))
  for (const w of s.waves) {
    const r = s.diagonal * (1 - (1 - w.age) ** 1.62)
    const delta =
      (Math.hypot(x - w.x, y - w.y) - r) / Math.max(26, 1.45 * s.spacing)
    energy += Math.exp(-delta * delta) * (1 - w.age * w.age)
  }
  return clamp(energy)
}

function line(ctx, x, y, u, v, stroke) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(u, v)
  ctx.lineWidth = stroke
  ctx.stroke()
}
function dot(ctx, x, y, r) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, tau)
  ctx.fill()
}
function lattice(s, visit) {
  const { width, height, spacing } = s
  const nx = Math.ceil(width / (2 * spacing)),
    ny = Math.ceil(height / (2 * spacing))
  for (let row = -ny; row <= ny; row++) {
    const y = height / 2 + row * spacing
    for (let col = -nx; col <= nx; col++)
      visit(width / 2 + col * spacing, y, col, row)
  }
}

function crossings(ctx, s) {
  const { width, height, spacing, radius, ink, opacity } = s
  ctx.strokeStyle = ink
  ctx.fillStyle = ink
  ctx.globalAlpha = opacity * 0.51
  for (
    let x = width / 2 - Math.floor(width / (2 * spacing)) * spacing;
    x <= width;
    x += spacing
  )
    line(ctx, x, 0, x, height, 0.85)
  for (
    let y = height / 2 - Math.floor(height / (2 * spacing)) * spacing;
    y <= height;
    y += spacing
  )
    line(ctx, 0, y, width, y, 0.85)
  lattice(s, (x, y) => {
    const gain = field(s, x, y)
    // Signals first traverse the nearest pair of conductors. A second
    // circular pulse reaches the off-axis contacts.
    for (const wave of s.waves) {
      const dx =
        x -
        (width * 0.5 + Math.round((wave.x - width * 0.5) / spacing) * spacing)
      const dy =
        y -
        (height * 0.5 + Math.round((wave.y - height * 0.5) / spacing) * spacing)
      const distance = Math.abs(dx) + Math.abs(dy)
      const brightness = clamp(
        1 - Math.abs(distance - wave.age * s.diagonal * 1.38) / (spacing * 2.6),
      )
      if (brightness < 0.02) continue
      const horizontal = Math.abs(dy) < 0.1,
        vertical = Math.abs(dx) < 0.1
      if (!horizontal && !vertical) continue
      ctx.globalAlpha = brightness * (1 - wave.age)
      ctx.shadowColor = ink
      ctx.shadowBlur = 11
      const span = spacing * 0.51
      if (horizontal) line(ctx, x - span, y, x + span, y, 3.2)
      if (vertical) line(ctx, x, y - span, x, y + span, 3.2)
      dot(ctx, x, y, Math.min(0.43 * spacing, radius * 3))
      ctx.shadowBlur = 0
    }
    if (gain > 0.025) {
      ctx.globalAlpha = gain * 0.23
      dot(ctx, x, y, spacing * 0.49 * gain)
      ctx.globalAlpha = gain
      line(ctx, x - spacing * gain * 0.5, y, x + spacing * gain * 0.5, y, 1.55)
      line(ctx, x, y - spacing * gain * 0.5, x, y + spacing * gain * 0.5, 1.55)
    }
    ctx.globalAlpha = clamp(opacity + gain)
    dot(ctx, x, y, Math.min(0.41 * spacing, radius * (1 + 1.65 * gain)))
    if (gain > 0.18) {
      ctx.fillStyle = '#fff'
      ctx.globalAlpha = gain
      dot(ctx, x, y, radius * 0.87)
      ctx.fillStyle = ink
    }
  })
}

function vertical(ctx, s) {
  const { height, reverse, radius, spacing, opacity, ink } = s
  ctx.lineCap = 'round'
  ctx.fillStyle = ink
  ctx.strokeStyle = ink
  const ease = reverse * reverse * (3 - 2 * reverse)
  const direction = 1 - 2 * ease
  lattice(s, (x, y, col) => {
    const gain = field(s, x, y, 116)
    const u = clamp(y / height)
    const top = clamp((1 - u) / s.fade),
      bottom = clamp(u / s.fade)
    const ramp = top * (1 - ease) + bottom * ease
    const mask = ramp * ramp * (3 - 2 * ramp)
    const ray = 1 - Math.abs(Math.cos(col * 28.21))
    const length = spacing * (1.2 + ray * 2.8) * gain * direction
    const shift =
      spacing *
      gain *
      direction *
      (0.3 + ray + 0.49 * Math.sin(s.time * 0.012 + col * 8))
    if (gain > 0.035) {
      const tail = ctx.createLinearGradient(x, y + shift, x, y + shift - length)
      tail.addColorStop(0, ink)
      tail.addColorStop(1, 'transparent')
      ctx.strokeStyle = tail
      ctx.globalAlpha = gain * 0.94 * Math.sqrt(mask)
      line(ctx, x, y + shift, x, y + shift - length, radius * 1.6)
    }
    ctx.globalAlpha = mask * clamp(opacity * (0.77 + 0.23 * ray) + gain)
    dot(ctx, x, y + shift, radius * (1 + 0.62 * gain))
    if (gain > 0.23) {
      ctx.fillStyle = '#fff2ed'
      ctx.globalAlpha = Math.sqrt(mask) * gain
      ctx.shadowColor = ink
      ctx.shadowBlur = 10 * gain
      dot(ctx, x, y + shift, radius * 1.22)
      ctx.shadowBlur = 0
      ctx.fillStyle = ink
    }
  })
}

function focus(ctx, s) {
  const { width, height, energy, spacing, radius, opacity, ink } = s
  const x = s.focusX * width * (1 - energy) + s.x * energy
  const y = s.focusY * height * (1 - energy) + s.y * energy
  const reach = s.focusRadius * (1 + 0.12 * energy)
  const edge = reach * s.softness
  ctx.fillStyle = ink
  lattice(s, (u, v) => {
    const dx = u - x,
      dy = v - y
    const r = Math.hypot(dx, dy)
    if (r > reach) return
    const fade = clamp((reach - r) / edge)
    const mask = fade * fade * (3 - 2 * fade)
    const wave = field(s, u, v, reach * 0.54)
    const phase = Math.sin(r * 0.076 - s.time * 0.014) * energy
    const tilt = wave * 0.33 + phase * 0.42
    const size = Math.min(
      spacing * 0.42,
      radius * (1 + 0.53 * wave + 0.24 * phase),
    )
    ctx.globalAlpha = mask * clamp(opacity + 0.28 * wave)
    ctx.beginPath()
    ctx.ellipse(
      u,
      v,
      size * (1 + tilt),
      size * (1 - tilt),
      Math.atan2(dy, dx) + wave,
      0,
      tau,
    )
    ctx.fill()
  })
  if (energy > 0.005) {
    ctx.globalAlpha = 0.39 * energy
    const light = ctx.createRadialGradient(x, y, 0, x, y, reach)
    light.addColorStop(0, '#44a6ff')
    light.addColorStop(0.66, '#bc86ff')
    light.addColorStop(1, 'transparent')
    ctx.fillStyle = light
    ctx.globalCompositeOperation = 'lighter'
    dot(ctx, x, y, reach)
    ctx.lineWidth = 1.45
    ctx.strokeStyle = ink
    for (let i = 0; i < 7; i++) {
      const angle = (tau * i) / 7 + energy * 0.72
      const rim = reach * 0.81
      const rx = x + Math.cos(angle) * rim,
        ry = y + Math.sin(angle) * rim
      line(
        ctx,
        rx,
        ry,
        x + Math.cos(angle + 0.36) * rim * 0.91,
        y + Math.sin(angle + 0.36) * rim * 0.91,
        1.25,
      )
    }
  }
}

function rules(ctx, s) {
  const { width, height, lineSpacing, opacity, stroke, ink } = s
  const intervals = Math.min(160, Math.max(48, Math.ceil(width / 5)))
  const pitch = lineSpacing
  const n = Math.ceil(height / (2 * pitch)) + 2
  const reach = Math.min(130, Math.max(75, pitch * 8))
  ctx.strokeStyle = ink
  ctx.lineJoin = 'round'
  const points = []
  for (let row = -n; row <= n; row++) {
    const y = height / 2 + row * pitch
    const dy = y - s.y
    const lift = s.energy * Math.exp((-2 * dy * dy) / (reach * reach))
    let power = lift
    points.length = 0
    for (let i = 0; i <= intervals; i++) {
      const x = (i / intervals) * width
      const dx = x - s.x
      const bow = Math.exp((-dx * dx) / (reach * reach * 0.74))
      let offset =
        lift *
        bow *
        (-27 + dy * 0.42 + 10 * Math.sin(s.time * 0.011 + row * 0.16))
      // Paired packets travel away from each pluck with a damped envelope.
      for (const wave of s.waves) {
        const distance = Math.abs(x - wave.x)
        const delta = distance - wave.age * width * 0.88
        const waveY = (y - wave.y) / reach
        const amplitude =
          Math.exp(-2 * waveY * waveY - (delta * delta) / 4700) *
          (1 - wave.age) ** 1.45
        offset +=
          amplitude * 33 * Math.cos(delta * 0.068 + wave.age * 21 + row * 0.29)
        power = Math.max(power, amplitude)
      }
      points.push(y + offset)
    }
    ctx.beginPath()
    points.forEach((v, i) =>
      i ? ctx.lineTo((i / intervals) * width, v) : ctx.moveTo(0, v),
    )
    ctx.globalAlpha = clamp(opacity + 0.52 * power)
    ctx.lineWidth = Math.min(pitch * 0.42, stroke * (1 + 0.68 * power))
    if (power > 0.1) {
      ctx.shadowBlur = 10 * power
      ctx.shadowColor = ink
    }
    ctx.stroke()
    ctx.shadowBlur = 0
  }
}

function skew(ctx, s) {
  const { width, height, ink, opacity, lineSpacing, stroke } = s
  // Sweep an unbounded set of slanted rules. The projected run at both
  // extremes plus the largest refraction sets the overdraw on each side.
  const slope = -Math.tan((s.skew * Math.PI) / 180)
  const pitch = lineSpacing
  const count = Math.ceil(
    (width / 2 + height * 0.5 * Math.abs(slope) + 61) / pitch,
  )
  const segments = Math.min(140, Math.max(48, Math.ceil(height / 4)))
  ctx.lineJoin = 'round'
  for (let j = -count; j <= count; j++) {
    const x = width * 0.5 + j * pitch
    let peak = 0
    const echo = []
    ctx.beginPath()
    for (let k = 0; k <= segments; k++) {
      const y = (k * height) / segments
      const base = x + (y - height * 0.5) * slope
      const gain = base < -50 || base > width + 50 ? 0 : field(s, base, y, 132)
      const warp =
        gain *
        (19 * Math.sin(j * 0.31 + y * 0.032 - s.time * 0.007) +
          17 * Math.sin(j * 0.14 + y * 0.011))
      const u = base + warp
      echo.push(
        base +
          gain *
            (20 * Math.sin(j * 0.31 + y * 0.032 - s.time * 0.007 + 0.3) +
              18 * Math.sin(j * 0.14 + y * 0.011)),
      )
      peak = Math.max(peak, gain)
      if (!k) ctx.moveTo(u, y)
      else ctx.lineTo(u, y)
    }
    ctx.globalAlpha = clamp(opacity + 0.35 * peak)
    ctx.strokeStyle = ink
    ctx.lineWidth = stroke * (1 + 0.57 * peak)
    ctx.stroke()
    if (peak > 0.015) {
      ctx.save()
      ctx.translate(-peak * 4.5, 0)
      ctx.globalAlpha = peak * 0.78
      ctx.strokeStyle = '#fb74ec'
      ctx.lineWidth = stroke * 1.5
      ctx.beginPath()
      echo.forEach((u, k) =>
        k ? ctx.lineTo(u, (k * height) / segments) : ctx.moveTo(u, 0),
      )
      ctx.stroke()
      ctx.restore()
    }
  }
}
function polygon(ctx, points, fill) {
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}
function blocks(ctx, s) {
  const { width, height, blockWidth: w, blockHeight: h, gap, ink, opacity } = s
  const slope = -Math.tan((s.skew * Math.PI) / 180)
  // Horizontal translation projects to a smaller perpendicular gap.
  // Compensate by the hypotenuse of a unit run in sheared space.
  const stepX = w + gap * Math.hypot(1, slope),
    stepY = h + gap
  const rows = Math.ceil(height / (2 * stepY)) + 2
  const cols = Math.ceil((width + h * Math.abs(slope)) / (2 * stepX)) + 1
  for (let row = -rows; row <= rows; row++) {
    const y = height / 2 + stepY * row
    const shift = (row * stepY * slope + row * stepX * 0.5) % stepX
    for (let col = -cols; col <= cols; col++) {
      const x = width / 2 + shift + stepX * col
      if (x < -w - Math.abs(slope) * h || x > width + w + Math.abs(slope) * h)
        continue
      const gain = field(s, x, y, 109)
      const lift = gain * Math.min(h * 0.91, 26)
      const stripe = 0.5 + 0.5 * Math.sin(row * 0.42 + col * 0.63)
      const skew = slope * h * 0.5
      const face = [
        [x - w / 2 - skew, y - h / 2 - lift],
        [x + w / 2 - skew, y - h / 2 - lift],
        [x + w / 2 + skew, y + h / 2 - lift],
        [x - w / 2 + skew, y + h / 2 - lift],
      ]
      if (lift > 0.1) {
        const foot = face.map(([u, v]) => [u, v + lift])
        ctx.globalAlpha = 0.88
        polygon(ctx, [face[2], face[3], foot[3], foot[2]], '#106656')
        const near = slope < 0 ? 1 : 3
        const far = (near + 1) % 4
        polygon(ctx, [face[near], face[far], foot[far], foot[near]], '#17494d')
      }
      const light = ctx.createLinearGradient(
        x,
        y - h * 0.5 - lift,
        x,
        y + h * 0.5 - lift,
      )
      light.addColorStop(0, ink)
      light.addColorStop(0.16, '#4cae9e')
      light.addColorStop(0.94, '#19344a')
      light.addColorStop(1, '#8de0d9')
      ctx.globalAlpha = clamp(opacity * (0.52 + 0.44 * stripe) + gain * 0.76)
      polygon(ctx, face, light)
      if (gain > 0.03) {
        ctx.globalAlpha = gain * 0.89
        polygon(ctx, face, ink)
        ctx.globalAlpha = gain
        ctx.strokeStyle = 'white'
        ctx.lineWidth = 1
        ctx.stroke()
      }
    }
  }
}

function scales(ctx, s) {
  const { spacing, opacity, stroke, ink, orientation } = s
  ctx.lineCap = 'round'
  const axis = (orientation * Math.PI) / 180
  const span = spacing * 0.38
  const weight = Math.min(spacing * 0.34, stroke)
  lattice(s, (x, y, col, row) => {
    const gain = field(s, x, y, 123)
    const dx = x - s.x,
      dy = y - s.y
    // The forward tip lifts and slips away from its shadow as the hatch turns.
    const twist =
      gain *
      (0.65 + 1.42 * Math.sin(Math.atan2(dy, dx) - axis + s.time * 0.0011))
    const angle = axis + twist
    const edge = 0.5 + 0.5 * Math.cos(row * 0.38 + col * 0.71 + twist * 2)
    const u = Math.cos(angle) * span,
      v = Math.sin(angle) * span
    const lift = gain * spacing * 0.26
    const a = x - u,
      b = y - v,
      c = x + u,
      d = y + v - lift
    ctx.globalAlpha = clamp(opacity + 0.42 * gain)
    ctx.strokeStyle = '#07091a'
    line(ctx, a, b + 1.4, c, d + lift + 1.8, weight * 1.39)
    ctx.strokeStyle = ink
    ctx.globalAlpha = clamp(opacity * (0.45 + 0.55 * edge) + gain)
    line(ctx, a, b, c, d, weight)
    ctx.globalAlpha = 0.47 * gain + 0.35 * edge
    ctx.strokeStyle = 'white'
    line(ctx, x, y - lift * 0.5, c, d, Math.max(0.6, weight * 0.42))
  })
}

function offset(ctx, s) {
  const { width, height, spacing, stroke, opacity, ink, energy } = s
  // Both families of lines sample the same mapping at every crossing.
  // Extra subdivisions smooth the interior of each cell.
  const divisions = Math.max(1, Math.ceil(spacing / 7))
  const step = spacing / divisions
  const x0 = (s.offsetX % spacing) - spacing,
    y0 = (s.offsetY % spacing) - spacing
  const reach = Math.min(194, Math.max(86, Math.min(width, height) * 0.48))
  function project(x, y) {
    const dx = x - s.x,
      dy = y - s.y
    const r = Math.hypot(dx, dy)
    const core = energy * Math.exp(-1.91 * (r / reach) ** 2)
    let ripple = 0
    for (const w of s.waves) {
      const delta =
        (Math.hypot(x - w.x, y - w.y) - s.diagonal * (1 - (1 - w.age) ** 1.5)) /
        46
      ripple += Math.exp(-delta * delta) * (1 - w.age)
    }
    ripple = clamp(ripple)
    const a = core * 0.63
    const scale = 1 - 0.41 * core
    const edge = clamp(Math.min(x, y, width - x, height - y) / 28)
    const u = dx * (Math.cos(a) * scale - 1) - dy * Math.sin(a) * scale
    const v =
      dy * (Math.cos(a) * scale - 1) +
      dx * Math.sin(a) * scale +
      core * reach * 0.39 -
      ripple * 26
    return [x + edge * u, y + edge * v, Math.max(core, ripple)]
  }
  ctx.strokeStyle = ink
  ctx.lineJoin = 'round'
  for (const horizontal of [true, false]) {
    const primary = horizontal ? width : height
    const secondary = horizontal ? height : width
    for (let j = horizontal ? y0 : x0; j <= secondary; j += spacing) {
      if (j < 0) continue
      let peak = 0
      ctx.beginPath()
      for (
        let i = horizontal ? x0 : y0, n = 0;
        i < primary + step;
        i += step, n++
      ) {
        const [x, y, light] = horizontal ? project(i, j) : project(j, i)
        if (!n) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
        peak = Math.max(peak, light)
      }
      ctx.globalAlpha = clamp(opacity + 0.48 * peak)
      ctx.lineWidth = stroke * (1 + peak * 0.52)
      if (peak > 0.15) {
        ctx.shadowBlur = 9 * peak
        ctx.shadowColor = ink
      }
      ctx.stroke()
      ctx.shadowBlur = 0
    }
  }
}

function hexagons(ctx, s) {
  const { width, height, spacing, opacity, stroke, ink } = s
  // For a point-up regular hexagon the center-to-center pitch is √3r.
  // Extend one complete ring outside each side so odd rows close the edges.
  const r = spacing / Math.sqrt(3)
  const rows = Math.ceil(height / (3 * r)) + 1
  const cols = Math.ceil(width / (2 * spacing)) + 1
  const ring = Array.from({ length: 6 }, (_, i) => {
    const a = ((i + 0.5) * tau) / 6
    return [Math.cos(a) * r, Math.sin(a) * r]
  })
  ctx.lineJoin = 'round'
  for (let row = -rows; row <= rows; row++) {
    const y = height / 2 + row * r * 1.5
    const shift = Math.abs(row % 2) * spacing * 0.5
    for (let col = -cols; col <= cols; col++) {
      const x = width / 2 + col * spacing + shift
      if (
        x < -spacing / 2 ||
        x > width + spacing / 2 ||
        y < -r ||
        y > height + r
      )
        continue
      const gain = field(s, x, y, Math.max(93, 2.8 * spacing))
      const aperture = Math.sin(gain * 1.35)
      const corners = ring.map(([u, v]) => [x + u, y + v])
      const sheen = 0.5 + 0.5 * Math.cos(col * 0.81 + row * 0.53)
      ctx.globalAlpha = opacity
      polygon(ctx, corners, '#09101c')
      if (gain > 0.015) {
        ctx.globalAlpha = aperture * 0.98
        polygon(ctx, corners, ink)
        ctx.globalAlpha = aperture * 0.76
        ctx.fillStyle = 'white'
        dot(ctx, x, y, r * aperture * 0.39)
      }
      if (spacing >= 13) {
        for (let i = 0; i < 6; i++) {
          const a = corners[i],
            b = corners[(i + 1) % 6]
          // Project the folded tip towards the midpoint of its hinge. The hinge
          // stays fixed while a progressive delay rolls around the six blades.
          const q = clamp(
            gain * (1 + 0.22 * Math.sin(i * 1.047 + s.time * 0.016)),
          )
          const tilt = 1 - Math.cos(q * 1.36)
          const tip = [
            x + (a[0] + b[0] - 2 * x) * 0.5 * tilt,
            y + (a[1] + b[1] - 2 * y) * 0.5 * tilt,
          ]
          const facet = 0.5 + 0.5 * Math.cos(i * 1.047 - 2.45 * tilt - 0.2)
          ctx.globalAlpha = opacity
          polygon(ctx, [a, b, tip], '#101b2b')
          ctx.globalAlpha =
            opacity * (0.035 + 0.15 * facet * sheen + 0.51 * facet * gain)
          polygon(ctx, [a, b, tip], ink)
        }
      }
      ctx.globalAlpha = clamp(opacity * (0.22 + 0.18 * sheen) + gain * 0.8)
      ctx.strokeStyle = ink
      ctx.lineWidth = Math.min(stroke, spacing * 0.2)
      ctx.beginPath()
      corners.forEach(([u, v], i) => (i ? ctx.lineTo(u, v) : ctx.moveTo(u, v)))
      ctx.closePath()
      ctx.stroke()
    }
  }
}

function stripes(ctx, s) {
  const { width, height, spacing, opacity, ink, stripeWidth } = s
  const angle = (s.angle * Math.PI) / 180
  const c = Math.cos(angle),
    d = Math.sin(angle)
  const reach = (Math.abs(width * c) + Math.abs(height * d)) / 2 + 1
  const across =
    (Math.abs(width * d) + Math.abs(height * c)) / 2 + stripeWidth + 36
  const count = Math.ceil(across / spacing)
  const sections = Math.min(144, Math.max(40, Math.ceil(reach / 3)))
  ctx.translate(width / 2, height / 2)
  ctx.rotate(angle)
  ctx.fillStyle = ink
  ctx.globalAlpha = opacity
  // Compute bounds in the rotated basis so the clipped corners stay filled.
  for (let row = -count; row <= count; row++) {
    const y = row * spacing
    if (!s.energy && !s.waves.length) {
      ctx.fillRect(-reach, y - stripeWidth * 0.5, reach * 2, stripeWidth)
      continue
    }
    const top = [],
      bottom = []
    let peak = 0
    const highlights = []
    for (let j = 0; j <= sections; j++) {
      const x = ((2 * j) / sections - 1) * reach
      const u = width / 2 + c * x - d * y,
        v = height / 2 + d * x + c * y
      const energy = field(s, u, v, 142)
      const phase = x * 0.038 + y * 0.024 - s.time * 0.009
      const pitch = energy * Math.sin(phase)
      const half = stripeWidth * 0.5 * Math.cos(1.26 * pitch)
      const bow = energy * (7 + 20 * Math.cos(phase))
      peak = Math.max(peak, energy)
      top.push([x, y - half - bow])
      bottom.push([x, y + half - bow])
      if (j % 2 === 0 || j === sections) {
        const reflection = energy * (0.5 + 0.5 * Math.sin(phase + 0.94)) ** 2.3
        highlights.push([j / sections, reflection])
      }
    }
    ctx.globalAlpha = opacity
    const face = [...top, ...bottom.reverse()]
    if (peak > 0.03) {
      ctx.shadowColor = '#0f0926'
      ctx.shadowBlur = 13 * peak
      ctx.shadowOffsetY = 10 * peak
    }
    polygon(ctx, face, ink)
    ctx.shadowBlur = ctx.shadowOffsetY = 0
    if (peak > 0.01) {
      const sheen = ctx.createLinearGradient(-reach, 0, reach, 0)
      for (const [t, reflection] of highlights)
        sheen.addColorStop(t, 'rgba(255,252,220,' + reflection + ')')
      ctx.globalAlpha = clamp(0.96 * peak)
      polygon(ctx, face, sheen)
      ctx.globalAlpha = 0.58 * peak
      ctx.strokeStyle = '#fff7df'
      ctx.lineWidth = 1
      ctx.beginPath()
      top.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)))
      ctx.stroke()
    }
  }
}
export const patterns = {
  stripes,
  hexagons,
  offset,
  scales,
  blocks,
  skew,
  rules,
  focus,
  vertical,
  crossings,
}
