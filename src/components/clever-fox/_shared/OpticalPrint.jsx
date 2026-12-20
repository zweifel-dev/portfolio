import { places } from './opticalLandscape.js'
export function OpticalPrint({ title, index }) {
  const color = ['#89bcc7', '#e0a782', '#8877bc', '#67948a', '#cf777b'][
    index % 5
  ]
  return (
    <div
      className="fox-optic-print"
      style={{
        background: 'linear-gradient(170deg,' + color + ', #ffdfb9 80%)',
      }}
    >
      <svg
        width="100%"
        height="100%"
        preserveAspectRatio="none"
        viewBox="0 0 900 500"
        style={{ position: 'absolute', inset: 0, zIndex: -1 }}
        aria-hidden="true"
      >
        {index % 5 === 2 &&
          Array.from({ length: 64 }, (_, i) => (
            <circle
              key={i}
              cx={(i * 239) % 900}
              cy={(i * 101) % 210}
              r={1 + (i % 2)}
              fill="#f9ecdc"
            />
          ))}
        <path
          d="M0 310L90 245 185 287 340 116 471 265 556 219 705 357 830 229 900 295V500H0Z"
          fill="#516878"
        />
        <path
          d="M250 215L340 116 394 179 357 165 362 193 317 172Z"
          fill="#eaf8f9"
        />
        <path
          d="M0 253L120 280 254 310 390 262 505 310 666 269 840 309 900 279V500H0Z"
          fill="#1c3445"
        />
        <path
          d="M0 338L127 327 301 406 466 359 675 396 900 282V500H0Z"
          fill="#0a1d2a"
        />
        {index % 5 === 1 && (
          <>
            <path d="M0 215H900V500H0Z" fill="#285e73" />
            {Array.from({ length: 33 }, (_, i) => (
              <rect
                key={i}
                x={(i * 59) % 860}
                y={221 + i * 9}
                width={30 + (i % 4) * 24}
                height="2"
                fill="#9ececc"
              />
            ))}
            <path
              d="M0 155L125 190L210 346L404 437L750 386L900 222V500H0Z"
              fill="#142d40"
            />
          </>
        )}
        {index % 5 === 3 &&
          Array.from({ length: 43 }, (_, i) => (
            <path
              key={i}
              transform={
                'translate(' +
                i * 22 +
                ' 500) scale(' +
                (0.48 + ((i * 37) % 10) * 0.11) +
                ')'
              }
              d="M0-250L-21-163H-13L-33-95H-22L-42 0H42L22-95H33L13-163H21Z"
              fill={i % 3 ? '#0b2a2d' : '#173b3b'}
            />
          ))}
        {index % 5 === 4 &&
          Array.from({ length: 18 }, (_, i) => (
            <g
              key={i}
              transform={
                'translate(' + i * 50 + ' ' + (119 + ((i * 79) % 142)) + ')'
              }
            >
              <rect
                width="51"
                height="400"
                fill={i % 3 ? '#29273e' : '#162130'}
              />
              {Array.from({ length: 14 }, (_, j) => (
                <rect
                  key={j}
                  x={((j * 59) % 39) + 3}
                  y={10 + j * 18}
                  width="6"
                  height="7"
                  fill={j % 3 ? '#f4b985' : '#9586ce'}
                />
              ))}
            </g>
          ))}
      </svg>
      <small style={{ color: '#142536' }}>
        IRIS &nbsp; / &nbsp; {places[index % 5].toUpperCase()}
      </small>
      <strong
        style={{
          font: 'italic 500 min(14cqw,25cqh)/1 Georgia',
          letterSpacing: '-.055em',
          marginTop: '10cqh',
          textShadow: '0 2px 18px #0d192e88',
        }}
      >
        {title}
      </strong>
      <span>STUDY &nbsp; / &nbsp; {String(index + 1).padStart(2, '0')}</span>
    </div>
  )
}
