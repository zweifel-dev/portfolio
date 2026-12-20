'use client'

import { PaperDesk } from './index.js'

function Material({ compact, ...props }) {
  return <PaperDesk {...props} />
}

export default function Example() {
  return <Material />
}
