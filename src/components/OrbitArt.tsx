// Offset ellipses build a different silhouette for each page, without a video or canvas.
export default function OrbitArt({ phase = 0 }: { phase?: number }) {
  return (
    <svg className="orbit-art" viewBox="0 0 420 320" fill="none" aria-hidden="true">
      {Array.from({ length: 34 }, (_, i) => (
        <g key={i} transform={`rotate(${phase * 37 + i * 5.4} 210 160)`}>
          <ellipse cx={210 + Math.sin(i * .19) * 30} cy={160} rx={133 + 16 * Math.cos(phase + i * .09)}
            ry={46 + 14 * Math.sin(phase + i * .1)} stroke={i < 25 ? "hsl(var(--accent))" : "hsl(var(--navy-muted))"}
            opacity={.3 + i / 75} style={{ animationDelay: `calc(var(--motion-stagger) * ${i / 2})` }} />
        </g>
      ))}
    </svg>
  );
}
