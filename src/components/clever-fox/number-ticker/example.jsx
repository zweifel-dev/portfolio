'use client'

import { NumberTicker } from './index.js'
import { useState } from 'react'

const area = {
  display: 'grid',
  width: 'min(100%,20rem)',
  gap: 14,
  font: '500 .875rem var(--fox-font-sans)',
  color: 'var(--fox-text)',
  containerType: 'inline-size',
}

function Altimeter({ plain = false }) {
  const [altitude, update] = useState(10002.5)
  return (
    <div style={area}>
      <div
        style={{
          padding: '14px 17px 17px',
          background: 'linear-gradient(145deg,#1f3547,#0b1323)',
          color: '#d3edf6',
          borderRadius: 19,
          boxShadow: 'inset 0 1px 1px #a5d7ef77,0 10px 20px -9px #04102266',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 12,
            letterSpacing: 1.2,
            marginBottom: 10,
          }}
        >
          <span>ALTITUDE</span>
          <span>m</span>
        </div>
        <div
          style={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            padding: '8px 12px',
            borderRadius: 11,
            minHeight: '1.2em',
            fontSize: 'clamp(20px,14cqw,44px)',
            fontWeight: 630,
            fontVariantNumeric: 'tabular-nums',
            background: 'linear-gradient(#030910,#0a1d29 54%,#06121c)',
            color: '#b4fcec',
            boxShadow: 'inset 0 3px 6px #0007,0 1px 1px #ffffff42',
          }}
        >
          {plain ? (
            altitude.toLocaleString('en-US', { minimumFractionDigits: 1 })
          ) : (
            <NumberTicker
              value={altitude}
              startValue={9997.5}
              precision={1}
              duration={1700}
            />
          )}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 9 }}>
        {[-5, 5].map((offset) => (
          <button
            key={offset}
            type="button"
            style={{
              flex: 1,
              minHeight: 46,
              borderRadius: 13,
              border: '1px solid var(--fox-border)',
              color: 'var(--fox-text)',
              font: 'inherit',
              background: 'var(--fox-surface)',
              cursor: 'pointer',
            }}
            onClick={() => update((n) => n + offset)}
          >
            {offset < 0 ? 'Descend' : 'Climb'}
          </button>
        ))}
      </div>
    </div>
  )
}

function Demo() {
  return <Altimeter />
}

export default function Example() {
  return <Demo />
}
