'use client'

import { GridPlane } from './index.js'
import { useState } from 'react'

function Demo() {
  const [size, set] = useState(42)
  return (
    <div className="fox-grid-plane-demo">
      <GridPlane size={size} />
      <div className="fox-grid-plane-demo__tools">
        <label>
          Spacing
          <input
            type="range"
            min="26"
            max="72"
            value={size}
            onChange={(e) => set(+e.target.value)}
          />
        </label>
        <span>Tap to lift the wires</span>
      </div>
    </div>
  )
}

export default function Example() {
  return <Demo />
}
