'use client'

import { CodeBlock } from './index.js'

const example = `export function exposure(stops) {
  const intensity = 2 ** stops
  return Math.round(100 * intensity) / 100
}`

function Demo() {
  return (
    <CodeBlock code={example} language="JavaScript" highlightLines={[2, 3]} />
  )
}

export default function Example() {
  return <Demo />
}
