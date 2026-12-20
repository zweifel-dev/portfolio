'use client'

import { FocusRing } from './index.js'
import { useState } from 'react'

function Button({ emphasis, size, ...props }) {
  return <button type="button" {...props} />
}

const style = {
  display: 'grid',
  gap: 16,
  width: 'min(100%,21rem)',
  textAlign: 'start',
  gridTemplateColumns: 'minmax(0,1fr)',
}

const field = {
  width: '100%',
  padding: '14px 16px',
  boxSizing: 'border-box',
  font: 'inherit',
  fontSize: '1rem',
  color: 'var(--fox-text)',
  background: 'var(--fox-surface)',
  borderRadius: 12,
  border: '1px solid var(--fox-border)',
}

function Flight({ plain = false }) {
  const [route, setRoute] = useState(['Oslo', 'Bergen'])
  const [result, setResult] = useState('')
  const controls = (
    <>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <strong>Train route</strong>
        <svg
          width="105"
          height="28"
          viewBox="0 0 105 28"
          fill="none"
          stroke="var(--fox-focus)"
          strokeWidth="2"
          aria-hidden="true"
        >
          <circle cx="6" cy="22" r="4" />
          <path d="M10 22H33C50 22 54 6 71 6H95" />
          <circle cx="99" cy="6" r="4" />
        </svg>
      </div>
      {['From', 'To'].map((label, i) => (
        <label key={label} style={{ display: 'grid', gap: 6, minWidth: 0 }}>
          {label}
          <span style={{ overflow: 'hidden', borderRadius: 12 }}>
            <input
              style={field}
              value={route[i]}
              required
              onChange={(e) => {
                const next = [...route]
                next[i] = e.target.value
                setRoute(next)
                setResult('')
              }}
            />
          </span>
        </label>
      ))}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Button
          emphasis="secondary"
          onClick={() => {
            setRoute([...route].reverse())
            setResult('')
          }}
        >
          Reverse
        </Button>
        <Button type="submit">Use route</Button>
      </div>
      <output>{result}</output>
    </>
  )
  const submit = (e) => {
    e.preventDefault()
    setResult(route.join(' → '))
  }
  return plain ? (
    <form aria-label="Plain" style={style} onSubmit={submit}>
      {controls}
    </form>
  ) : (
    <FocusRing
      as="form"
      always
      aria-label="Train route"
      style={style}
      onSubmit={submit}
    >
      {controls}
    </FocusRing>
  )
}

function Demo() {
  return <Flight />
}

export default function Example() {
  return <Demo />
}
