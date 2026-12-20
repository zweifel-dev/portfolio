import { useEffect, useRef } from 'react'
import { PhysicalStage, fraction } from './PhysicalStage.jsx'
import { useDrawable } from './useDrawable.js'
import { workSurface } from './workSurface.js'
import './WorkshopStage.css'

// The default print is real HTML. Consumers can supply a whole React section
// in its place. The source stays mounted as the camera moves into it.
function Journal({ title, issue }) {
  return (
    <div className="fox-workshop-print" data-issue={issue}>
      <svg aria-hidden="true" viewBox="0 0 900 500" preserveAspectRatio="none">
        <path
          d="M0 320 123 273 241 337 368 247 411 291 565 149 756 311 818 262 900 324V500H0Z"
          fill="#65968c"
        />
        <path
          d="M436 268 565 149 627 201 573 184 592 231 528 211Z"
          fill="#fff2d9"
        />
        <path d="M565 149 756 311 842 373 566 295 601 284Z" fill="#305959" />
        <path
          d="M0 397 163 365 282 377 495 300 681 344 900 258V500H0Z"
          fill="#285358"
        />
        {issue === '02' && <path fill="#3c8391" d="M0 303H900V500H0Z" />}
        <path
          d="M0 334 133 359 224 396 325 407 436 446 627 384 723 406 900 353V500H0Z"
          fill="#15393a"
        />
        {issue !== '02' && (
          <path
            d="M0 430 Q130 422 240 429 T450 425 T700 430 T900 421 V500H0Z"
            fill="#15393a"
          />
        )}
        {issue !== '02' &&
          Array.from({ length: 52 }, (_, i) => {
            const h = (issue === '03' ? 95 : 36) * (1 + 0.45 * Math.sin(i * 37))
            return (
              <path
                fill="#15393a"
                key={i}
                transform={
                  'translate(' +
                  i * 18 +
                  ' ' +
                  (430 + 5 * Math.sin(i * 0.18)) +
                  ') scale(' +
                  h / 100 +
                  ')'
                }
                d="M-7 62V-16H-25L-12-40H-21L-10-62H-14L0-106 14-62H10L21-40H12L25-16H7V62Z"
              />
            )
          })}
        <path d="M0 434Q175 414 380 447T900 402V500H0Z" fill="#122e31" />
      </svg>
      <small>{issue} &nbsp; / &nbsp; FIELD JOURNAL</small>
      <strong>{title}</strong>
      <span>RIDGE &nbsp; / &nbsp; EDITION {issue}</span>
    </div>
  )
}

function Print({
  children,
  title,
  issue,
  p,
  aim,
  draw,
  effect,
  amount,
  word,
  label,
  rendering,
  ready,
}) {
  const memory = useRef(null)
  const { content } = useDrawable(rendering, (frame) => {
    const key = [frame.width, frame.height, effect, amount, word].join(':')
    if (memory.current?.key !== key)
      memory.current = { key, cache: Object.create(null) }
    const surface = workSurface(frame, memory.current.cache)
    draw(surface, { p, aim, effect, amount: fraction(amount / 100), word })
  })
  useEffect(() => {
    if (content.current) content.current.inert = !ready
  }, [ready, content])
  return (
    <div
      className={'fox-stage__layer fox-workshop fox-workshop--' + issue}
      data-effect={effect}
      data-ready={ready}
      style={{
        '--phase': p,
        '--remaining': (1 - p) * 100 + '%',
        '--strength': fraction(amount / 100),
      }}
    >
      <div ref={content} className="fox-stage__source fox-workshop-source">
        {children ?? <Journal title={title} issue={issue} />}
      </div>
      <div className="fox-workshop-cover" aria-hidden="true">
        {word || label}
      </div>
    </div>
  )
}

export function WorkshopStage({
  draw,
  children,
  effect,
  amount,
  word,
  rendering = 'auto',
  issue,
  title,
  readyAtStart = false,
  label,
  ...props
}) {
  return (
    <PhysicalStage {...props} label={label}>
      {(p, aim) => (
        <Print
          {...{
            p,
            aim,
            draw,
            effect,
            amount,
            word,
            rendering,
            issue,
            title,
            label,
          }}
          ready={readyAtStart ? p < 0.01 : p > 0.99}
        >
          {children}
        </Print>
      )}
    </PhysicalStage>
  )
}
