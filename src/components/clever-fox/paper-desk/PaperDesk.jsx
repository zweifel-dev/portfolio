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
  mix,
  shape,
} from '../_shared/workSurface.js'
import './PaperDesk.css'
const { sin, PI } = Math
const tau = 2 * PI

function draw(
  { c, W, H, layer, show, shadow, grain, snapshot },
  { p, aim, amount, effect, word },
) {
  const investigation = effect === 'investigation',
    architect = effect === 'architect',
    office = effect === 'office',
    scrapbook = effect === 'scrapbook'
  function grid(g) {
    rect(
      g,
      0,
      0,
      W,
      H,
      investigation
        ? '#83503b'
        : architect
          ? '#16496b'
          : scrapbook
            ? '#b59169'
            : office
              ? '#4b5361'
              : P.desk,
    )
    for (let i = 0; i < W; i += 23)
      line(g, i, 0, i, H, alpha(P.page, i % 115 ? 0.09 : 0.19))
    for (let i = 0; i < H; i += 23)
      line(g, 0, i, W, i, alpha(P.page, i % 115 ? 0.09 : 0.19))
    grain(g, W, H, 0.86)
  }
  function sheet(x, y, rot, w, h, col, altitude, paint) {
    local(c, x, y, rot, 1, () => {
      c.translate(-w / 2, -h / 2)
      c.save()
      shadow(c, altitude)
      rect(c, 0, 0, w, h, col)
      c.restore()
      line(c, 0.5, 0.5, w, 0.5, alpha(P.shine, 0.85), 1.5)
      c.beginPath()
      c.rect(0, 0, w, h)
      c.clip()
      paint(w, h)
      grain(c, w, h, 0.85)
    })
  }
  function clip(x, y, rot) {
    local(c, x, y, rot, 1, () => {
      const path = new Path2D()
      path.moveTo(-10, 42)
      path.lineTo(-10, -8)
      path.bezierCurveTo(-10, -25, 13, -25, 13, -8)
      path.lineTo(13, 51)
      path.bezierCurveTo(13, 65, -5, 65, -5, 51)
      path.lineTo(-5, 1)
      path.bezierCurveTo(-5, -8, 7, -8, 7, 1)
      path.lineTo(7, 38)
      shadow(c, 3)
      c.strokeStyle = P.gold
      c.lineWidth = 5
      c.stroke(path)
    })
  }
  function desk(p) {
    if (p >= 1) return
    const print = snapshot()
    const s = ease(0.05, 0.57, p),
      lift = ease(0.18, 0.68, p),
      zoom = ease(0.48, 1, p),
      a = W * 0.52
    show(layer('desk', grid))
    if (investigation) {
      for (let i = 0; i < 7; i++) {
        const x = random(i + 19) * W,
          y = random(i * 52) * H
        line(c, x, y, W * 0.51, H * 0.44, P.red, 4)
        circle(c, x, y, 6, P.red)
        circle(c, x - 1, y - 1, 2, P.cream)
      }
    }
    sheet(
      W * 0.55,
      H * 0.51,
      0.17 - s * 0.23,
      a * 1.15,
      422,
      architect ? P.sky : office ? P.gold : scrapbook ? P.teal : P.red,
      9,
      (w, h) => {
        type(
          c,
          office ? 'Q3' : investigation ? 'A7' : '03',
          w - 81,
          50,
          47,
          P.cream,
        )
        line(c, 26, h - 34, w - 25, h - 34, P.cream, 1)
      },
    )
    sheet(
      W * (0.36 - 0.75 * s),
      H * (0.487 - 0.2 * s),
      -0.094 - s * 0.24,
      a,
      430,
      architect ? '#235989' : P.cream,
      5 + s * 19,
      (w, h) => {
        if (architect) {
          for (let i = 0; i < w; i += 15)
            line(c, i, 0, i, h, alpha(P.cream, 0.2))
          for (let i = 0; i < h; i += 15)
            line(c, 0, i, w, i, alpha(P.cream, 0.2))
          type(c, 'PLAN   /   A.02', 27, 50, 22, P.cream, 'monospace')
          for (let i = 0; i < 4; i++) {
            c.strokeStyle = P.cream
            c.lineWidth = i === 0 ? 5 : 2
            c.strokeRect(
              30 + i * 17,
              93 + i * 31,
              w * 0.64 - (48 * i) / 3,
              250 - 49 * i,
            )
          }
          return
        }
        if (office) {
          type(c, 'Invoice', 22, 57, 48, P.ink, 'Georgia')
          for (let i = 0; i < 9; i++) {
            const y = 114 + i * 29
            line(c, 20, y + 17, w - 20, y + 17, P.teal)
            type(c, '0' + (i + 1), 25, y, 15, P.mid, 'monospace')
            type(
              c,
              (62.25 * i + 45).toFixed(2),
              w * 0.61,
              y,
              18,
              P.ink,
              'monospace',
              '600',
              'right',
            )
          }
          return
        }
        for (let i = 0; i < 11; i++)
          line(
            c,
            26,
            172 + i * 22,
            w - 26,
            172 + i * 22,
            alpha(P.mid, 0.35),
            0.92,
          )
        line(c, 47, 154, 47, h, alpha(P.red, 0.55), 1)
        type(c, 'RIDGE   /   04', 27, 43, 16, P.mid, 'monospace')
        line(c, 25, 67, w - 25, 67, P.ink, 2)
        type(
          c,
          investigation ? 'Case file' : scrapbook ? 'Memories' : word,
          22,
          116,
          Math.min(w * 0.15, 66),
          P.ink,
          'Georgia',
          'italic',
          'left',
          w * 0.64,
        )
        for (let j = 0; j < 4; j++) {
          let path = []
          for (let k = 0; k < 65 - j * 4; k++)
            path.push([
              56 + (k * (w - 96)) / 65,
              212 + j * 22 - 10 * random(k * 7 + j) + 2 * sin(k * 2),
            ])
          shape(c, path, null, P.blue, 1.45, false)
        }
        local(c, w * 0.36, 346, -0.175, 1, () => {
          for (const r of [46, 41]) {
            c.beginPath()
            c.arc(0, 0, r, 0, tau)
            c.strokeStyle = P.red
            c.lineWidth = 1.5
            c.stroke()
          }
          type(c, 'N° 04', 0, 0, 21, P.red, 'Georgia', 'bold', 'center')
          for (let j = -1; j <= 1; j++)
            line(c, 26, j * 8, 101, j * 8, alpha(P.red, 0.75), 1)
        })
      },
    )
    local(c, W * (0.144 - 0.59 * s), 332 + 32 * s, 0.24 - 1.2 * s, 0.89, () => {
      c.save()
      shadow(c, 6)
      rect(c, -9, -156, 18, 246, P.fire)
      c.restore()
      rect(c, -9, -156, 5, 246, P.gold)
      rect(c, 4, -156, 5, 246, P.red)
      shape(
        c,
        [
          [-9, 90],
          [9, 90],
          [0, 121],
        ],
        P.page,
      )
      shape(
        c,
        [
          [-3, 111],
          [3, 111],
          [0, 121],
        ],
        P.ink,
      )
      rect(c, -9, -171, 18, 24, P.rust)
      rect(c, -9, -155, 18, 16, grad(c, -9, 0, 9, 0, P.teal, P.shine, P.mid))
    })
    const scale = mix(0.455, 0.5 + amount * 0.13, lift) * (1 - zoom) + zoom,
      x = W * (0.696 - 0.196 * lift + (aim[0] - 0.5) * 0.075 * (1 - zoom)),
      y =
        H *
        (0.508 -
          0.047 * sin(lift * PI) -
          0.008 * lift +
          (aim[1] - 0.5) * 0.1 * (1 - zoom))
    const angle =
      (scrapbook ? -0.14 : architect ? 0.015 : 0.126) * (1 - lift) -
      0.034 * sin(lift * PI)
    local(c, x, y, angle, scale, () => {
      const border = 27
      c.save()
      shadow(c, 10 + 53 * amount * lift)
      rect(c, -W / 2 - border, -H / 2 - border, W + 54, H + 129, P.cream)
      c.restore()
      show(print, -W / 2, -H / 2)
      type(
        c,
        investigation
          ? 'Evidence 04'
          : architect
            ? 'Elevation'
            : office
              ? 'Quarterly report'
              : 'The north coast',
        -W / 2,
        H / 2 + 50,
        38,
        P.ink,
        'Georgia',
        'italic',
      )
      type(
        c,
        '02 / 05',
        W / 2,
        H / 2 + 50,
        25,
        P.mid,
        'monospace',
        '600',
        'right',
      )
      if (scrapbook || architect) {
        for (const sign of [-1, 1])
          local(
            c,
            sign * W * 0.39,
            -H * 0.52 - 225 * ease(0, 0.4, p),
            sign * 0.53,
            1,
            () => {
              rect(c, -84, -32, 168, 64, alpha(P.gold, 0.78))
              for (let i = 0; i < 8; i++)
                line(
                  c,
                  -80,
                  -28 + i * 8,
                  84,
                  -28 + i * 8,
                  alpha(P.cream, 0.34),
                  2,
                )
            },
          )
      } else if (investigation) {
        const y = -H * 0.4 - 350 * ease(0.05, 0.33, p)
        line(c, 0, y, -W, y - 64, P.red, 6)
        circle(c, 0, y, 17, P.rust)
        circle(c, 0, y - 4, 12, P.red)
        circle(c, -4, y - 9, 4, P.page)
      } else
        local(
          c,
          -W * 0.23,
          -H * 0.57 - 280 * ease(0.06, 0.42, p),
          -0.07,
          1.75,
          () => clip(0, 0, 0.1),
        )
    })
    if (office) {
      const width = W * 0.52 * (1 - ease(0, 0.43, p))
      rect(c, W * 0.38, 235, width, 205, P.gold)
      if (width > 55)
        type(
          c,
          'FILE   02',
          W * 0.4,
          262,
          16,
          P.ink,
          'monospace',
          '600',
          'left',
          width - 28,
        )
    }
    if (architect) {
      const x = W * (0.31 - 0.98 * s)
      rect(c, x, 84, W * 0.53, 320, alpha(P.cream, 0.34))
      for (let i = 0; i < 9; i++)
        line(
          c,
          x + i * W * 0.06,
          84,
          x + i * W * 0.06,
          404,
          alpha(P.blue, 0.55),
        )
      line(c, x, 84, x + W * 0.53, 404, P.cream, 2)
    }
    const off = ease(0.02, 0.44, p)
    sheet(
      W * (0.71 + 0.52 * off),
      H * (0.85 + 0.36 * off),
      -0.12 + 0.35 * off,
      W * 0.315,
      93,
      P.gold,
      8,
      (w, h) => {
        for (let i = 0; i < 21; i++)
          rect(c, 14 + i * 3, 16, i % 3 ? 1 : 2.35, h - 32, P.rust)
        type(
          c,
          '042',
          w - 16,
          39,
          51,
          P.ink,
          'monospace',
          '700',
          'right',
          w - 96,
        )
        type(c, 'PASS', w - 16, 72, 16, P.ink, 'monospace', '600', 'right')
      },
    )
  }
  desk(p)
}

export function PaperDesk({
  effect = 'portfolio',
  lift = 70,
  word = 'Field notes',
  ...props
}) {
  return (
    <WorkshopStage
      label="Desk"
      issue="02"
      title="Low tide"
      scrub="right"
      initial={0.105}
      draw={draw}
      word={word}
      effect={effect}
      amount={lift}
      {...props}
    />
  )
}
