'use client'

import { PhysicalStory } from './index.js'

function Material({ compact, mode = 'interactive', ...props }) {
  return <PhysicalStory mode={mode} {...props} />
}

export default function Example() {
  return <Material />
}
