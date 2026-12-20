'use client'

import { Loader } from './index.js'
import { useState, useEffect } from 'react'

function Demo() {
  const [state, setState] = useState('preview')
  const active = state !== 'ready' && state !== 'stopping'
  useEffect(() => {
    if (state !== 'quick' && state !== 'stopping') return
    const timer = setTimeout(
      () => setState('ready'),
      state === 'quick' ? 80 : 250,
    )
    return () => clearTimeout(timer)
  }, [state])
  return (
    <div className="fox-loader-demo">
      <div className="fox-loader-demo__space">
        <Loader
          size={86}
          active={active}
          label="Rendering preview"
          delay={state === 'preview' ? 0 : 260}
        />
        <span aria-hidden="true">{active ? 'Rendering preview' : 'Ready'}</span>
      </div>
      <div className="fox-loader-demo__buttons">
        <button
          type="button"
          onClick={() => setState(active ? 'stopping' : 'working')}
        >
          {active ? 'Stop' : 'Start'}
        </button>
        <button
          type="button"
          disabled={state !== 'ready'}
          onClick={() => setState('quick')}
        >
          Quick task
        </button>
      </div>
    </div>
  )
}

export default function Example() {
  return <Demo />
}
