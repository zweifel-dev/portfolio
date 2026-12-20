'use client'

import { SegmentedControl } from './index.js'
import { useId, useState } from 'react'

const periods = [
  {
    value: 'day',
    label: 'Day',
    views: '3,482',
    change: '+6.3%',
    data: [19, 15, 11, 28, 43, 54, 82, 68, 57, 63, 42, 54, 88, 56, 42, 34],
  },
  {
    value: 'week',
    label: 'Week',
    views: '21,740',
    change: '+12.8%',
    data: [24, 42, 29, 58, 54, 74, 56, 36, 45, 38, 71, 82, 54, 76, 92, 79],
  },
  {
    value: 'month',
    label: 'Month',
    views: '84,602',
    change: '+18.2%',
    data: [14, 31, 23, 18, 47, 28, 32, 51, 74, 62, 49, 71, 61, 83, 76, 98],
  },
]

function Traffic({ plain = false }) {
  const group = useId()
  const [period, setPeriod] = useState('week')
  const { views, change, data } = periods.find((item) => item.value === period)
  return (
    <section className="fox-traffic">
      <span>Page views</span>
      <div className="fox-traffic__metric">
        <output aria-label="Page views">
          <span key={period}>{views}</span>
        </output>
        <span>{change}</span>
      </div>
      {!plain && (
        <div aria-hidden="true" className="fox-traffic__bars">
          {data.map((height, index) => (
            <i
              key={index}
              style={{ '--height': height / 100, '--column': index }}
            />
          ))}
        </div>
      )}
      {plain ? (
        <div
          role="radiogroup"
          aria-label="Time range"
          className="fox-traffic__plain"
        >
          {periods.map(({ value, label }) => (
            <label key={value}>
              <input
                type="radio"
                name={group}
                value={value}
                checked={period === value}
                onChange={() => setPeriod(value)}
              />{' '}
              {label}
            </label>
          ))}
        </div>
      ) : (
        <SegmentedControl
          directional
          label="Time range"
          name={group}
          options={periods}
          value={period}
          onChange={setPeriod}
        />
      )}
    </section>
  )
}

function Demo() {
  return <Traffic />
}

export default function Example() {
  return (
    <>
      <style>{".fox-traffic {\n  container-type: inline-size;\n  display: grid;\n  grid-template-columns: minmax(0, 1fr);\n  box-sizing: border-box;\n  width: min(100%, 22rem);\n  padding: var(--fox-space-4);\n  gap: var(--fox-space-1);\n  border-radius: var(--fox-radius-lg);\n  border: 1px solid var(--fox-divider);\n  background: var(--fox-surface);\n  box-shadow: var(--fox-shadow-md);\n  color: var(--fox-muted);\n  font: var(--fox-weight-label) var(--fox-font-sm)/var(--fox-leading-body)\n    var(--fox-font-sans);\n}\n.fox-traffic__metric,\n.fox-traffic__plain {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--fox-space-2);\n}\n.fox-traffic__metric output {\n  font-size: 2.125rem;\n  line-height: 1.15;\n  color: var(--fox-text);\n  font-variant-numeric: tabular-nums;\n  letter-spacing: -0.045em;\n}\n.fox-traffic__metric > span {\n  color: var(--fox-success);\n  border-radius: var(--fox-radius-pill);\n  padding: 2px 8px;\n  background: color-mix(in srgb, var(--fox-success) 9%, transparent);\n}\n.fox-traffic__bars {\n  display: flex;\n  justify-content: space-between;\n  block-size: 5rem;\n  margin-block: 0.75rem 1rem;\n  border-block-end: 1px solid var(--fox-divider);\n  background: repeating-linear-gradient(\n    to top,\n    transparent 0 calc(33.33% - 1px),\n    var(--fox-subtle) calc(33.33% - 1px) 33.33%\n  );\n}\n.fox-traffic__bars i {\n  width: 4.35%;\n  border-radius: 4px 4px 0 0;\n  transform-origin: bottom;\n  transform: scaleY(var(--height));\n  background: linear-gradient(\n    var(--fox-accent),\n    color-mix(in srgb, var(--fox-accent) 38%, transparent)\n  );\n}\n.fox-traffic__plain {\n  min-block-size: 3rem;\n}\n@container (width < 13rem) {\n  .fox-traffic .fox-segmented__track {\n    min-inline-size: 0;\n    grid-template-columns: minmax(0, 1fr);\n  }\n  .fox-traffic .fox-segmented__indicator {\n    inline-size: 100%;\n    block-size: calc(100% / var(--fox-segments));\n    transform: translateY(calc(100% * var(--fox-selection)));\n  }\n}\n@media (prefers-reduced-motion: no-preference) {\n  .fox-traffic__bars i {\n    transition: transform var(--fox-duration-slow) var(--fox-ease-spring)\n      calc(var(--column) * 7ms);\n  }\n  .fox-traffic:has(.fox-traffic__bars) output span {\n    display: inline-block;\n    animation: fox-traffic-number var(--fox-duration-normal) var(--fox-ease-out);\n  }\n}\n@keyframes fox-traffic-number {\n  from {\n    opacity: 0.4;\n    transform: translateY(0.25em);\n  }\n}\n@media (forced-colors: active) {\n  .fox-traffic__bars i {\n    background: CanvasText;\n  }\n}"}</style>
      <Demo />
    </>
  )
}
