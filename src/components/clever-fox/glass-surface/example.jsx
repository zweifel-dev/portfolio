'use client'

import { GlassSurface } from './index.js'
import { useState } from 'react'

function Material({
  rendering = 'auto',
  radius = 98,
  strength = 22,
  motion = true,
}) {
  const [night, change] = useState(false)
  return (
    <GlassSurface
      variant="magnifier"
      className="fox-glass-print"
      rendering={rendering}
      radius={radius}
      strength={strength}
      motion={motion}
      aria-label="Explore the travel print with arrow keys"
    >
      <div className="fox-glass-atlas" data-night={night}>
        <svg
          aria-hidden="true"
          viewBox="0 0 640 380"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle
            cx={night ? 184 : 467}
            cy="146"
            r="72"
            fill={night ? '#efdfef' : '#ffe38d'}
          />
          {Array.from({ length: 30 }, (_, i) => (
            <path
              key={i}
              d={'M0 ' + (95 + i * 5) + 'h640'}
              stroke="#ffdf9a"
              opacity=".26"
            />
          ))}
          <path
            d="M0 122 Q145 237 268 257L447 189 640 235V380H0Z"
            fill="#9f4367"
          />
          <path
            d="M0 246L127 163 235 229 390 260 545 144 640 109V380H0Z"
            fill="#533869"
          />
          <path d="M0 180Q195 281 385 283L640 178V380H0Z" fill="#28274e" />
          <path d="M0 320 243 264 339 280 640 234V380H0Z" fill="#151b3a" />
          {Array.from({ length: 28 }, (_, i) => (
            <path
              key={i}
              d={
                'M0 ' +
                (304 + i * 5) +
                'Q172 ' +
                (230 + i * 5) +
                ' 351 ' +
                (306 + i * 3) +
                'T680 ' +
                (246 + i * 5)
              }
              fill="none"
              stroke="#fea785"
              strokeWidth=".85"
              opacity=".52"
            />
          ))}
        </svg>
        <span>Field notes · {night ? 'No. 02' : 'No. 01'}</span>
        <strong aria-live="polite">{night ? 'Osaka' : 'Kyoto'}</strong>
        <button type="button" onClick={() => change((v) => !v)}>
          Next print →
        </button>
      </div>
    </GlassSurface>
  )
}

export default function Example() {
  return <Material />
}
