'use client'

import { useState } from 'react'
import { RippleButton } from './index.js'

export default function Example() {
  const [count, setCount] = useState(0)
  return (
    <RippleButton duration={760} onClick={() => setCount(n => n + 1)}>
      {count ? 'Pulses sent · ' + count : 'Send a pulse'}
    </RippleButton>
  )
}
