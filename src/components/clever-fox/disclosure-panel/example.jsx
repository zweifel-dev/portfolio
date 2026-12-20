'use client'

import { DisclosurePanel } from './index.js'
import { useState } from 'react'

function Mixer({ plain = false }) {
  const [mix, set] = useState(36)
  return (
    <div style={{ width: 'min(100%,20rem)', minHeight: 260 }}>
      <DisclosurePanel label="Monitor mix" summary={mix + '%'} motion={!plain}>
        <div style={{ display: 'grid', gap: 14 }}>
          <label style={{ display: 'grid', gap: 10 }}>
            Room level
            <input
              type="range"
              value={mix}
              onChange={(e) => set(Number(e.target.value))}
              style={{
                minWidth: 0,
                width: '100%',
                margin: 0,
                accentColor: 'var(--fox-focus)',
              }}
            />
          </label>
          <div
            aria-hidden="true"
            style={{
              height: 12,
              borderRadius: 3,
              background: 'var(--fox-subtle)',
              mask: 'repeating-linear-gradient(90deg,#000 0 5px,transparent 5px 7px)',
            }}
          >
            <div
              style={{
                width: mix + '%',
                height: '100%',
                background: 'linear-gradient(90deg,#176276,#39afa8)',
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => set(50)}
            style={{
              minHeight: 44,
              font: 'inherit',
              color: 'var(--fox-text)',
              background: 'var(--fox-subtle)',
              border: '1px solid var(--fox-border)',
              borderRadius: 10,
              cursor: 'pointer',
            }}
          >
            Balance at 50%
          </button>
        </div>
      </DisclosurePanel>
    </div>
  )
}

function Demo() {
  return <Mixer />
}

export default function Example() {
  return <Demo />
}
