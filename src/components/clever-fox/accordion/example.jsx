'use client'

import { Accordion } from './index.js'
import { useState } from 'react'

function Route() {
  const [more, setMore] = useState(false)
  return (
    <>
      Take the east trail from the visitor center.
      <button
        type="button"
        aria-expanded={more}
        onClick={() => setMore(!more)}
        style={{
          display: 'block',
          padding: '8px 0',
          border: 0,
          color: 'var(--fox-accent)',
          cursor: 'pointer',
          background: 'transparent',
          font: 'inherit',
          fontWeight: 600,
          textDecoration: 'underline',
        }}
      >
        {more ? 'Hide directions' : 'Show directions'}
      </button>
      {more && (
        <div>
          Cross the footbridge and follow the blue markers. The lookout is on
          the left just past the tree line.
        </div>
      )}
    </>
  )
}

const items = [
  { id: 'trail', question: 'How do I reach the lookout?', answer: <Route /> },
  {
    id: 'schedule',
    question: 'When does the trail open?',
    answer:
      'The gates open at sunrise and close one hour after sunset. Allow two hours for the round trip.',
  },
  {
    id: 'kit',
    question: 'What should I bring?',
    answer:
      'Pack a light shell and a headlamp. A pair of binoculars helps you spot the peregrines above the ridge.',
  },
]

const frame = {
  width: 'min(100%,26rem)',
  display: 'grid',
  gap: 18,
  color: 'var(--fox-text)',
  textAlign: 'start',
}

function Demo() {
  return (
    <div style={frame}>
      <Accordion items={items} defaultOpen="trail" />
    </div>
  )
}

export default function Example() {
  return <Demo />
}
