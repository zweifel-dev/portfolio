'use client'

import { PopUpBook } from './index.js'

function Material({ compact, ...props }) {
  return <PopUpBook {...props} />
}

export default function Example() {
  return <Material />
}
