'use client'

import { OrbitField } from './index.js'
import { Cloud, Music, Sun, Pen, Globe, Code, Camera, Mic } from 'lucide-react'

const icons = (list) =>
  list.map((Icon, i) => <Icon key={i} size="56%" aria-hidden="true" />)

const rings = [
  { icons: icons([Sun, Pen, Cloud]), speed: 39 },
  { icons: icons([Globe, Music, Camera, Mic, Code]), speed: 23, direction: -1 },
]

function Demo() {
  return <OrbitField rings={rings} label="Creative tools in orbit" />
}

export default function Example() {
  return <Demo />
}
