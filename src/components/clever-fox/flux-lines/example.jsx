'use client'

import { FluxLines } from './index.js'
import { useState } from 'react'

const tag = {
  font: '500 13px system-ui',
  background: '#0a0c22eb',
  color: 'white',
  padding: '9px 14px',
  border: '1px solid #ffffff69',
  borderRadius: 30,
  cursor: 'pointer',
}

function Demo() {
  const [paused, freeze] = useState(false),
    [fast, shift] = useState(false)
  return (
    <div
      style={{
        position: 'relative',
        width: 'min(100%,36rem)',
        borderRadius: 20,
        overflow: 'hidden',
      }}
    >
      <FluxLines
        paused={paused}
        speed={fast ? 2 : 1}
        style={{ minHeight: 355 }}
      >
        <button
          type="button"
          aria-pressed={fast}
          onClick={() => shift(!fast)}
          style={{
            display: 'grid',
            alignContent: 'space-between',
            justifyItems: 'start',
            padding: 18,
            background:
              'linear-gradient(#04041dbc,transparent 38%,transparent 63%,#04041dbb)',
            border: 0,
            color: 'inherit',
            textAlign: 'left',
            cursor: 'crosshair',
            outlineOffset: -5,
          }}
        >
          <span
            style={{
              display: 'grid',
              gap: 6,
              textShadow: '0 1px 10px #05051f',
            }}
          >
            <span
              style={{
                font: '600 11px monospace',
                letterSpacing: 3,
                color: '#ffdcc9',
              }}
            >
              SIGNAL / {fast ? '02' : '01'}
            </span>
            <span
              style={{ font: '500 44px/1 system-ui', letterSpacing: '-2.4px' }}
            >
              Duplex
            </span>
          </span>
          <span style={tag}>{fast ? 'Slow down' : 'Double speed'}</span>
        </button>
      </FluxLines>
      <button
        type="button"
        style={{ ...tag, position: 'absolute', bottom: 18, right: 18 }}
        onClick={() => freeze(!paused)}
      >
        {paused ? 'Resume' : 'Pause'}
      </button>
    </div>
  )
}

export default function Example() {
  return <Demo />
}
