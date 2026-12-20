'use client'

import { PillNav } from './index.js'
import { useState } from 'react'

const links = ['Work', 'About', 'Journal', 'Contact'].map((label) => ({
  label,
  value: label,
  href: '#' + label.toLowerCase(),
}))

function Routes({ plain = false, gooey = false }) {
  const [active, setActive] = useState('Work')
  function visit(next, event) {
    event.preventDefault()
    setActive(next)
  }
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0,1fr)',
        width: '100%',
        justifyItems: 'center',
        gap: 14,
        color: 'var(--fox-text)',
      }}
    >
      {plain ? (
        <nav
          aria-label="Plain"
          style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}
        >
          {links.map((item) => (
            <a
              key={item.value}
              style={{ color: 'inherit' }}
              href={item.href}
              onClick={(e) => visit(item.value, e)}
              aria-current={active === item.value ? 'page' : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
      ) : (
        <PillNav
          gooey={gooey}
          items={links}
          label="Portfolio"
          active={active}
          onNavigate={visit}
        />
      )}
      <span role="status" style={{ fontSize: 14 }}>
        {active}
      </span>
    </div>
  )
}

function Demo() {
  return <Routes />
}

export default function Example() {
  return <Demo />
}
