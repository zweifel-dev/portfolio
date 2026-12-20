'use client'

import { PreviewLink } from './index.js'
import { useState } from 'react'

const places = [
  ['Glacier', 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22960%22%20height%3D%22640%22%20viewBox%3D%220%200%20960%20640%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22sky%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%233d5280%22%2F%3E%3Cstop%20offset%3D%22.66%22%20stop-color%3D%22%23ffab91%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23393466%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22960%22%20height%3D%22640%22%20fill%3D%22url(%23sky)%22%2F%3E%3Ccircle%20cx%3D%22240%22%20cy%3D%22190%22%20r%3D%2292%22%20fill%3D%22%23fff2c5%22%2F%3E%3Cpath%20fill%3D%22%23393466%22%20opacity%3D%22.58%22%20d%3D%22M0%20321L239%20240%20313%20312%20612%20180%20960%20339V414H0Z%22%2F%3E%3Cpath%20fill%3D%22%23393466%22%20d%3D%22M0%20190L212%20353%20367%20309%20568%20420H0ZM960%20220L661%20420H960ZM0%20640V420L509%20640ZM960%20490L511%20640H960Z%22%2F%3E%3Cpath%20stroke%3D%22%23ffab91%22%20stroke-width%3D%228%22%20d%3D%22M340%20444H697M468%20471H770M355%20499H598%22%2F%3E%3C%2Fsvg%3E'],
  ['Dolomites', 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22960%22%20height%3D%22640%22%20viewBox%3D%220%200%20960%20640%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22sky%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%230b586a%22%2F%3E%3Cstop%20offset%3D%22.66%22%20stop-color%3D%22%23f7dfaa%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23285467%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22960%22%20height%3D%22640%22%20fill%3D%22url(%23sky)%22%2F%3E%3Ccircle%20cx%3D%22475%22%20cy%3D%22190%22%20r%3D%2292%22%20fill%3D%22%23fff2c5%22%2F%3E%3Cpath%20fill%3D%22%23285467%22%20opacity%3D%22.58%22%20d%3D%22M0%20321L239%20240%20313%20312%20612%20180%20960%20339V414H0Z%22%2F%3E%3Cpath%20fill%3D%22%23285467%22%20d%3D%22M0%20190L212%20353%20367%20309%20568%20420H0ZM960%20220L661%20420H960ZM0%20640V420L509%20640ZM960%20490L511%20640H960Z%22%2F%3E%3Cpath%20stroke%3D%22%23f7dfaa%22%20stroke-width%3D%228%22%20d%3D%22M340%20444H697M468%20471H770M355%20499H598%22%2F%3E%3C%2Fsvg%3E'],
  ['Canyon', 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22960%22%20height%3D%22640%22%20viewBox%3D%220%200%20960%20640%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22sky%22%20x2%3D%220%22%20y2%3D%221%22%3E%3Cstop%20stop-color%3D%22%23873b50%22%2F%3E%3Cstop%20offset%3D%22.66%22%20stop-color%3D%22%23ffc77c%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23722f4e%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22960%22%20height%3D%22640%22%20fill%3D%22url(%23sky)%22%2F%3E%3Ccircle%20cx%3D%22710%22%20cy%3D%22190%22%20r%3D%2292%22%20fill%3D%22%23fff2c5%22%2F%3E%3Cpath%20fill%3D%22%23722f4e%22%20opacity%3D%22.58%22%20d%3D%22M0%20321L239%20240%20313%20312%20612%20180%20960%20339V414H0Z%22%2F%3E%3Cpath%20fill%3D%22%23722f4e%22%20d%3D%22M0%20190L212%20353%20367%20309%20568%20420H0ZM960%20220L661%20420H960ZM0%20640V420L509%20640ZM960%20490L511%20640H960Z%22%2F%3E%3Cpath%20stroke%3D%22%23ffc77c%22%20stroke-width%3D%228%22%20d%3D%22M340%20444H697M468%20471H770M355%20499H598%22%2F%3E%3C%2Fsvg%3E'],
]

const box = {
  display: 'grid',
  width: 'min(100%,25rem)',
  gap: 6,
  color: 'var(--fox-text)',
  textAlign: 'start',
}

function Prints({ plain = false }) {
  const [place, set] = useState('Glacier')
  return (
    <nav aria-label={plain ? 'Plain' : 'Field notes'} style={box}>
      {places.map(([name, file]) => {
        const props = {
          href: '#' + name.toLowerCase(),
          onClick: (e) => {
            e.preventDefault()
            set(name)
          },
        }
        return plain ? (
          <a style={{ padding: 12, color: 'inherit' }} key={name} {...props}>
            {name}
          </a>
        ) : (
          <PreviewLink
            {...props}
            key={name}
            current={place === name}
            src={file}
          >
            {name}
          </PreviewLink>
        )
      })}
      <span role="status" style={{ fontSize: 14, marginTop: 10 }}>
        Viewing {place}
      </span>
    </nav>
  )
}

function Demo() {
  return <Prints />
}

export default function Example() {
  return <Demo />
}
