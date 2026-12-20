'use client'

import { HoverButton } from './index.js'
import { useState } from 'react'

const stack = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr)',
  justifyItems: 'center',
  gap: 20,
  textAlign: 'center',
  width: 'min(100%,21rem)',
}

const stages = ['Discovery', 'Wireframes', 'Prototype', 'Release']

function Roadmap({ plain = false }) {
  const [step, setStep] = useState(0)
  const next = () => setStep((index) => (index + 1) % stages.length)
  return (
    <div style={stack}>
      <output
        aria-label="Current milestone"
        style={{ display: 'grid', gap: 6, justifyItems: 'center' }}
      >
        <span
          style={{
            fontSize: 12,
            letterSpacing: '.12em',
            fontWeight: 600,
            textTransform: 'uppercase',
            color: 'var(--fox-muted)',
          }}
        >
          Milestone {step + 1} of {stages.length}
        </span>
        <strong
          style={{
            fontWeight: 580,
            fontSize: 26,
            letterSpacing: '-.04em',
            color: 'var(--fox-text)',
          }}
        >
          {stages[step]}
        </strong>
        <span
          aria-hidden="true"
          style={{ display: 'flex', gap: 5, marginTop: 6 }}
        >
          {stages.map((name, i) => (
            <span
              key={name}
              style={{
                display: 'block',
                width: i === step ? 38 : 12,
                height: 5,
                borderRadius: 8,
                background:
                  i === step ? 'var(--fox-accent)' : 'var(--fox-divider)',
                transition:
                  'width var(--fox-duration-slow) var(--fox-ease-spring), background-color var(--fox-duration-normal)',
              }}
            />
          ))}
        </span>
      </output>
      {plain ? (
        <button
          type="button"
          onClick={next}
          style={{ all: 'revert', font: 'inherit', padding: '9px 16px' }}
        >
          Next milestone
        </button>
      ) : (
        <HoverButton size="lg" onClick={next}>
          Next milestone
        </HoverButton>
      )}
    </div>
  )
}

function Demo() {
  return <Roadmap />
}

export default function Example() {
  return <Demo />
}
