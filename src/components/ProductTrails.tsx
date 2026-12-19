// The paths bend around the report and continue down toward the sample.
const paths = Array.from({ length: 62 }, (_, i) => {
  const t = i / 61;
  return `M-55 ${390 + 290*t} C${420 - 160*t} ${990 - 370*t} 670 ${660 + 350*t} ${820 + 150*t} ${320 + 90*t}
    S${1230 - 60*t} ${-260 + 470*t} 1530 ${180 - 300*t}`;
});

export default function ProductTrails() {
  return (
    <svg aria-hidden="true" className="product-trails" viewBox="0 0 1440 800" fill="none" preserveAspectRatio="none">
      {paths.map((d, i) => (
        <path key={i} d={d} stroke={i < 31 ? "currentColor" : "var(--ft-pine)"} strokeWidth=".9"
          opacity={.12 + .3 * Math.sin(i / 61 * Math.PI)} />
      ))}
      {[2, 11, 21, 36, 51, 60].map((i, index) => (
        <path className="flow-pulse" key={i} d={paths[i]} pathLength="1000" stroke={i === 21 ? "var(--ft-ember)" : "currentColor"}
          strokeWidth="2" strokeLinecap="round" strokeDasharray="1 6 26 967"
          style={{ animationDelay: `calc(var(--motion-story) * ${-index} / 6)` }} />
      ))}
    </svg>
  );
}
