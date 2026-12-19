import type { Service } from "@/lib/services";

// Isometric layers, an orbit, and a prompt. All share the same 120 × 100 canvas.
export default function ServiceArt({ slug }: { slug: Service["slug"] }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 100" fill="none" stroke="currentColor" strokeWidth="1.8" className="service-art">
      {slug === "software-architecture" ? (
        [2, 1, 0].map(i => (
          <g key={i} transform={`translate(0,${i * 17})`}>
            <g className="art-layer" style={{ animationDelay: `calc(var(--motion-stagger) * ${i * 2})` }}>
              <path d="M60 6 107 30 60 54 13 30Z" fill={["#fff5da", "hsl(var(--accent))", "hsl(var(--navy))"][i]} />
              <path d="M13 30v6l47 24 47-24v-6L60 54Z" fill="#fff" />
              <path d="M60 54v6m-25-41 47 24m-47 0 47-24" opacity=".45" />
            </g>
          </g>
        ))
      ) : slug === "ai-sdlc" ? (
        <g className="art-orbit">
          {[0, 60, 120].map(angle => (
            <g key={angle} transform={`rotate(${angle} 60 50)`}>
              <ellipse cx="60" cy="50" rx="46" ry="18" />
              <circle cx="106" cy="50" r="5" fill="hsl(var(--accent))" />
            </g>
          ))}
          <circle cx="60" cy="50" r="10" fill="#ecb638" />
        </g>
      ) : (
        <g className="art-terminal">
          <rect x="22" y="21" width="84" height="65" rx="10" fill="hsl(var(--accent))" />
          <rect x="14" y="13" width="84" height="65" rx="10" fill="#fff" />
          <path d="M14 31H98" />
          {[24,32,40].map(cx => <circle key={cx} cx={cx} cy="22" r="1.5" fill="currentColor" />)}
          <path d="m32 43 13 10-13 10" strokeWidth="5" />
          <path className="art-cursor" d="M51 64h23" stroke="#c78408" strokeWidth="5" />
        </g>
      )}
    </svg>
  );
}
