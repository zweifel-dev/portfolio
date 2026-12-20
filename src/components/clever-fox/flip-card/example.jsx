'use client'

import { FlipCard } from './index.js'
import { useState } from 'react'

function Pass({ plain = false }) {
  const [saved, set] = useState(false)
  const panel = {
    boxSizing: 'border-box',
    height: '100%',
    minHeight: 215,
    padding: '19px 21px',
    display: 'grid',
    alignContent: 'space-between',
    gap: 12,
  }
  return (
    <FlipCard
      motion={!plain}
      backLabel="Show set times"
      frontLabel="Show ticket"
      front={
        <div
          style={{
            ...panel,
            color: '#17253a',
            background: 'linear-gradient(132deg,#ffe396,#efaa5c)',
            position: 'relative',
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 300 205"
            width="100%"
            height="100%"
            preserveAspectRatio="xMidYMid slice"
            style={{ position: 'absolute', inset: 0 }}
          >
            {Array.from({ length: 31 }, (_, i) => (
              <ellipse
                key={i}
                cx="251"
                cy="77"
                rx={24 + i * 3}
                ry={64 + i}
                transform={'rotate(' + i * 5 + ' 251 77)'}
                fill="none"
                stroke="#461222"
                opacity=".6"
                strokeWidth="1"
              />
            ))}
          </svg>
          <span
            style={{
              font: '600 .74rem var(--fox-font-mono)',
              letterSpacing: 1.8,
            }}
          >
            LIVE · 08
          </span>
          <strong
            style={{
              fontSize: '2rem',
              letterSpacing: '-.04em',
              zIndex: 1,
              justifySelf: 'start',
              background: '#ffda87',
              paddingRight: 4,
            }}
          >
            Orbital
          </strong>
          <span style={{ font: '600 .8rem var(--fox-font-mono)' }}>
            HALL 3 · 19:00
          </span>
        </div>
      }
      back={
        <div
          style={{
            ...panel,
            color: '#fef4d6',
            background: 'linear-gradient(150deg,#33354a,#151a30)',
          }}
        >
          <strong style={{ fontSize: '1.1rem' }}>Set times</strong>
          <div>
            19:00 · Doors
            <br />
            20:00 · Opening set
            <br />
            21:15 · Orbital
          </div>
          <button
            type="button"
            aria-pressed={saved}
            style={{
              justifySelf: 'start',
              borderRadius: 11,
              padding: '10px 14px',
              border: 0,
              minHeight: 44,
              color: '#15263b',
              background: '#ffda87',
              font: 'inherit',
              cursor: 'pointer',
            }}
            onClick={() => set((v) => !v)}
          >
            {saved ? 'Saved' : 'Save set'}
          </button>
        </div>
      }
    />
  )
}

function Demo() {
  return <Pass />
}

export default function Example() {
  return <Demo />
}
