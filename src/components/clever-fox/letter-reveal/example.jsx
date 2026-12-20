'use client'

import { LetterReveal } from './index.js'
import { useState } from 'react'

function Demo() {
  const [replay, set] = useState(0)
  const [progress, seek] = useState(undefined)
  const time = progress * 1570
  return (
    <div className="fox-letter-demo">
      <LetterReveal
        as="h2"
        replay={replay}
        duration={780}
        stagger={73}
        progress={progress == null ? undefined : time / 1364}
      >
        Crossfade
      </LetterReveal>
      <LetterReveal
        as="p"
        unit="word"
        delay={540}
        duration={650}
        stagger={76}
        replay={replay}
        progress={progress}
      >
        A season of moving type.
      </LetterReveal>
      <div>
        <button
          type="button"
          onClick={() => {
            set(replay + 1)
            seek(undefined)
          }}
        >
          Replay
        </button>
        <label>
          Scrub
          <input
            type="range"
            min="0"
            max="1"
            step=".01"
            value={progress ?? 1}
            onChange={(e) => seek(e.target.valueAsNumber)}
          />
        </label>
      </div>
    </div>
  )
}

export default function Example() {
  return <Demo />
}
