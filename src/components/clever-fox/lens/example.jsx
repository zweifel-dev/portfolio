'use client'

import { Lens } from './index.js'

const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')

const ring = (n, fn) =>
  repeat(
    n,
    (i) => '<g transform="rotate(' + (360 * i) / n + ')">' + fn(i) + '</g>',
  )

const ticks = (count, r, tall, ink) =>
  ring(
    count,
    (i) =>
      '<path d="M0 -' +
      r +
      'v' +
      (i % 5 ? Math.round(tall * 0.38) : tall) +
      '" stroke="' +
      ink +
      '" stroke-width="' +
      (i % 5 ? 1.1 : 2.4) +
      '"/>',
  )

const screw =
  '<circle r="13" fill="#090a0c" stroke="#4c5051" stroke-width="2"/><circle r="10" fill="url(#metal)"/><path d="M-6 5 6-5" stroke="#101116" stroke-width="3"/>'

const subdial =
  '<circle r="58" fill="#151a20" stroke="#747b82" stroke-width="2"/><circle r="53" fill="#090f15"/>' +
  ticks(40, 51, 9, '#e0d6bd') +
  '<circle r="26" fill="url(#grain)"/><path d="M0 10 V-42" stroke="#fe6931" stroke-width="3"/><circle r="6" fill="url(#metal)"/>'

const drawing = `<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1440" viewBox="0 0 1200 720">
<defs>
 <linearGradient id="metal" x2=".89" y2=".8"><stop stop-color="#3c4147"/><stop offset=".19" stop-color="#d7d9cf"/><stop offset=".31" stop-color="#666b70"/><stop offset=".66" stop-color="#363b40"/><stop offset=".85" stop-color="#b5bab8"/><stop offset="1" stop-color="#3f444b"/></linearGradient>
 <radialGradient id="plate" cx=".45" cy=".23" r=".8"><stop stop-color="#464f57"/><stop offset="1" stop-color="#14171d"/></radialGradient>
 <radialGradient id="face" cx=".4" cy=".32"><stop stop-color="#2a3740"/><stop offset="1" stop-color="#10171d"/></radialGradient>
 <pattern id="grain" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 .5h3" stroke="#bbd9df" stroke-opacity=".1"/></pattern>
 <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" fill="none" stroke="#95a9b5" stroke-opacity=".14"/></pattern>
</defs>
<rect width="1200" height="720" fill="url(#plate)"/><rect width="1200" height="720" fill="url(#grain)"/>
<rect x="20" y="20" width="1160" height="680" fill="url(#grid)" rx="14" stroke="#74808a" stroke-width="1.5"/>
<g font-family="monospace" fill="#eceadb">
  ${[
    [46, 46],
    [1154, 46],
    [46, 674],
    [1154, 674],
  ]
    .map(
      ([x, y]) =>
        '<g transform="translate(' + x + ' ' + y + ')">' + screw + '</g>',
    )
    .join('')}
  <g transform="translate(82 100)">
    <text font-family="Arial" font-size="54" font-weight="900" letter-spacing="-3">V X / 7</text>
    <text y="30" font-size="13" letter-spacing="3">VECTOR LABS</text>
    <rect width="150" height="3" y="50" fill="#ff6c30"/>
    <text y="82" font-size="16">CALIBRATION</text>
    <text y="106" font-size="16" fill="#b0c1c9">PLATE #0086</text>
    ${repeat(16, (i) => '<path d="M0 ' + (200 + 12 * i) + 'h' + (i % 5 ? 42 : 96) + '" stroke="#c6d1d3"/><text x="110" y="' + (205 + 12 * i) + '" font-size="13">' + (1030 - i * 4) + '</text>')}
  </g>
  <g transform="translate(968 99)">
    <text font-size="19" letter-spacing="3">TEST MODE</text>
    ${repeat(5, (i) => '<rect x="' + i * 30 + '" y="22" width="22" height="8" rx="2" fill="' + (i < 3 ? '#ff753a' : '#080f14') + '"/>')}
    <g transform="translate(75 155)">${subdial}</g>
    <text x="75" y="244" text-anchor="middle" font-size="14" letter-spacing="2">TRIM</text>
    <g transform="translate(75 359) rotate(55)">${subdial}</g>
    <text x="75" y="450" text-anchor="middle" font-size="14" letter-spacing="2">GAIN</text>
    <text x="75" y="543" text-anchor="middle" font-size="14" fill="#a2bac5">VX–7 / REV 04</text>
  </g>
  <g transform="translate(600 360)" text-anchor="middle">
    <circle cy="12" r="322" fill="#090b10" opacity=".76"/>
    <circle r="322" fill="url(#metal)" stroke="#111" stroke-width="4"/>
    <circle r="314" fill="#161b21"/>${ticks(240, 313, 15, '#aeb9c1')}
    <circle r="294" fill="url(#metal)"/><circle r="286" fill="url(#face)" stroke="#05090a" stroke-width="5"/>
    <circle r="275" fill="none" stroke="#aaa999"/>
    ${ticks(180, 271, 24, '#d9d9cb')}
    ${ring(12, (i) => '<text y="-201" font-family="Arial" font-weight="700" font-size="44">' + String(i * 3).padStart(2, '0') + '</text>')}
    <circle r="186" fill="#1d2830" stroke="#848d91"/>
    ${ticks(120, 181, 16, '#a7c3c5')}
    <g transform="rotate(-22)">
      <circle r="152" fill="#10171b" stroke="#475862" stroke-width="4"/>
      ${ring(24, (i) => '<path d="M0 -150V-138" stroke="#6c7c7f"/><text y="-116" font-size="15" fill="#a6c6c9">' + i + '</text>')}
      <circle r="102" fill="url(#grain)" stroke="#9aa4a5"/>
      <path d="M0-92V92M-92 0H92" stroke="#536873"/>
      <text y="-64" font-size="13" letter-spacing="3">HEADING</text>
      <text y="73" font-size="11" fill="#ff7838" letter-spacing="3">CAL. 7</text>
    </g>
    <g transform="rotate(38)">
      <path d="M0 -248 16 -38 10 113 0 127 -10 113 -16 -38Z" fill="#050609" opacity=".5" transform="translate(6 6)"/>
      <path d="M0 -248 16 -38 10 113 0 127 -10 113 -16 -38Z" fill="#efede2"/>
      <path d="M0 -248 16 -38 0 -16 -16 -38Z" fill="#ff6127"/>
      <path d="M0 -244 16 -38 0 -16Z" fill="#ffc068"/>
      <path d="M0 43V109" stroke="#151619" stroke-width="4"/>
    </g>
    <circle r="32" fill="#080c10"/><circle r="28" fill="url(#metal)"/>
    <circle r="23" fill="#15191e"/>${ticks(24, 21, 5, '#fcb477')}
    ${screw}
    <path d="M-13 -285H13L0 -253Z" fill="#ff682b"/>
  </g>
</g></svg>`

const image = 'data:image/svg+xml,' + encodeURIComponent(drawing)

const alt =
  'VX–7 heading indicator with a pointer at 38 degrees and two adjustment dials'

function Demo() {
  return (
    <Lens
      src={image}
      alt={alt}
      diameter={206}
      zoom={2.5}
      defaultPosition={{ x: 0.6, y: 0.25 }}
    />
  )
}

export default function Example() {
  return <Demo />
}
