'use client'

import { RangeSlider } from './index.js'
import { useState } from 'react'

const waveform = [
  12, 19, 33, 23, 31, 49, 68, 73, 51, 44, 61, 54, 42, 35, 52, 75, 96, 88, 71,
  91, 68, 39, 46, 30, 22, 17, 27, 32, 46, 64, 76, 53, 60, 40, 55, 72, 91, 84,
  76, 64, 86, 53, 37, 48, 27, 33, 18, 12,
]

function Demo() {
  const [level, setLevel] = useState(70)
  const decibels =
    level === 0 ? '−∞' : (20 * Math.log10(level / 100)).toFixed(1)
  return (
    <section className="fox-monitor">
      <div className="fox-monitor__window">
        <div className="fox-monitor__header">
          <span>Master bus</span>
          <span>{decibels} dB</span>
        </div>
        <div className="fox-monitor__signal" aria-hidden="true">
          {waveform.map((peak, index) => (
            <i
              key={index}
              style={{
                '--peak': peak + '%',
                '--amplitude': level / 100,
                '--delay': Math.abs(24 - index),
              }}
            />
          ))}
        </div>
      </div>
      <RangeSlider
        wake
        elastic
        label="Output level"
        value={level}
        step={5}
        unit="%"
        onChange={(event) => setLevel(event.currentTarget.valueAsNumber)}
      />
    </section>
  )
}

export default function Example() {
  return (
    <>
      <style>{".fox-monitor {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  gap: var(--fox-space-4);\n  box-sizing: border-box;\n  width: min(100%, 24rem);\n  padding: var(--fox-space-4);\n  background: var(--fox-surface);\n  border: 1px solid var(--fox-divider);\n  border-radius: var(--fox-radius-lg);\n  box-shadow: var(--fox-shadow-md);\n  font: var(--fox-font-md)/var(--fox-leading-body) var(--fox-font-sans);\n  color: var(--fox-text);\n}\n.fox-monitor__window {\n  display: grid;\n  gap: 0.5rem;\n  padding: 0.875rem;\n  border-radius: var(--fox-radius-md);\n  color: #e4fff9;\n  background:\n    linear-gradient(#74d8cf12 1px, transparent 1px) center / 18px 18px,\n    linear-gradient(90deg, #74d8cf12 1px, transparent 1px) center / 18px 18px,\n    radial-gradient(ellipse at bottom, #183b42, #101920);\n}\n.fox-monitor__header {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0.5rem;\n  justify-content: space-between;\n  font: 600 0.8125rem/1.5 var(--fox-font-mono);\n  letter-spacing: 0.02em;\n}\n.fox-monitor__signal {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  height: 5.5rem;\n  background: linear-gradient(#80e8d889, #80e8d889) center/100% 1px no-repeat;\n}\n.fox-monitor__signal i {\n  width: 1.1%;\n  border-radius: var(--fox-radius-pill);\n  height: var(--peak);\n  background: linear-gradient(#7ecbff, #98ffe5 45%, #66dabf);\n  box-shadow: 0 0 10px #4aeed236;\n  transform: scaleY(var(--amplitude));\n}\n@media (prefers-reduced-motion: no-preference) {\n  .fox-monitor__signal i {\n    transition: transform var(--fox-duration-normal) var(--fox-ease-spring)\n      calc(var(--delay) * 3ms);\n  }\n}\n@media (forced-colors: active) {\n  .fox-monitor__signal i {\n    background: CanvasText;\n  }\n}"}</style>
      <Demo />
    </>
  )
}
