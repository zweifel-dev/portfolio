'use client'

import { DotWeave } from './index.js'
import { useState } from 'react'

function Plan({ motion = true }) {
  const [radius, adjust] = useState(1.25)
  return (
    <div className="fox-dot-proof">
      <DotWeave
        spacing={15}
        radius={radius}
        color="#b6e9ff"
        contrast={0.44}
        motion={motion}
      >
        <svg
          viewBox="0 0 300 220"
          aria-label="Elevation drawing of a suspended pavilion"
          role="img"
          stroke="#e1efff"
          fill="none"
        >
          <path
            d="M-12 164H314 M-10 20V200 M310 20V200 M150 20V200"
            stroke="#87c6ff"
            strokeDasharray="4 6"
          />
          {Array.from({ length: 24 }, (_, i) => (
            <path
              key={i}
              d={
                'M' +
                (12 + i * 4) +
                ' ' +
                (145 - i * 0.44) +
                ' Q' +
                (116 + i * 3) +
                ' ' +
                (-42 + i * 5.5) +
                ' ' +
                (205 + i * 3.6) +
                ' ' +
                (146 - i * 0.3) +
                ' L' +
                (167 + i * 3) +
                ' 165 H' +
                (10 + i * 3) +
                'Z'
              }
              opacity={i % 5 ? 0.6 : 1}
              stroke={i % 5 ? '#8bd7fc' : '#fff3bc'}
            />
          ))}
          <path d="M16 182V194M16 188H286M286 182V194" stroke="#ffd885" />
          <text
            x="150"
            y="209"
            fill="#fff1c0"
            stroke="none"
            textAnchor="middle"
            fontSize="13"
            letterSpacing="3"
          >
            PAVILION 07
          </text>
        </svg>
      </DotWeave>
      <footer>
        <label>
          Radius
          <input
            type="range"
            value={radius}
            min=".5"
            max="3.5"
            step=".25"
            onChange={(e) => adjust(e.target.valueAsNumber)}
          />
        </label>
        <output>{radius.toFixed(2)} px</output>
      </footer>
    </div>
  )
}

function Demo() {
  return <Plan />
}

export default function Example() {
  return <Demo />
}
