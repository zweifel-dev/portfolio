'use client'

import { Tabs } from './index.js'

const data = [
  ['Views', '28,410', [4, 2, 5, 7, 6, 8, 8, 5, 8, 9, 6, 10]],
  ['Visitors', '16,812', [5, 7, 4, 6, 9, 7, 5, 3, 6, 8, 7, 9]],
  ['Shares', '2,104', [2, 3, 4, 2, 3, 5, 4, 6, 8, 7, 9, 10]],
]

function Chart({ row }) {
  const [, total, bars] = row
  return (
    <div
      style={{
        background: 'var(--fox-bg)',
        borderRadius: 12,
        padding: '8px 10px',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          flexWrap: 'wrap',
          justifyContent: 'space-between',
        }}
      >
        <strong style={{ fontSize: 26, letterSpacing: '-.04em' }}>
          {total}
        </strong>
        <span style={{ color: 'var(--fox-muted)' }}>Last 12 days</span>
      </div>
      <div
        aria-hidden="true"
        style={{
          height: 76,
          display: 'flex',
          gap: 5,
          alignItems: 'end',
          marginTop: 7,
        }}
      >
        {bars.map((height, i) => (
          <span
            key={i}
            style={{
              flex: 1,
              height: height * 10 + '%',
              background:
                'linear-gradient(var(--fox-focus),color-mix(in srgb,var(--fox-focus) 22%,transparent))',
              borderRadius: 5,
              opacity: (i + 14) / 25,
            }}
          />
        ))}
      </div>
    </div>
  )
}

const items = data.map((row) => ({
  value: row[0],
  label: row[0],
  panel: <Chart row={row} />,
}))

function Demo() {
  return <Tabs label="Audience" items={items} />
}

export default function Example() {
  return <Demo />
}
