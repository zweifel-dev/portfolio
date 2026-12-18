// All tracks share one viewBox, so the pulses follow the curves at every screen size.
const paths = Array.from({ length: 31 }, (_, i) => {
  const t = i / 30;
  return `M-20 ${320 + 270 * t} C360 ${730 - 340 * t} 510 ${700 - 410 * t} 780 ${350 + 105 * t}
    S1140 ${40 + 290 * t} 1460 ${52 + 410 * t}`;
});

export default function ProductTrails() {
  return (
    <svg aria-hidden="true" className="product-trails" viewBox="0 0 1440 640" fill="none" preserveAspectRatio="none">
      {paths.map((d, i) => (
        <path key={i} d={d} stroke="currentColor" strokeWidth=".85" opacity={.08 + .14 * Math.sin(i / 30 * Math.PI)} />
      ))}
      {[1, 8, 15, 22, 29].map((i, index) => (
        <path className="flow-pulse" key={i} d={paths[i]} pathLength="1000" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeDasharray="1 6 26 967"
          style={{ animationDelay: `${-index * 1.6}s` }} />
      ))}
    </svg>
  );
}
