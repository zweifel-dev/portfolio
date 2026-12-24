import { useEffect, useRef } from "react";
import { animate } from "motion/react";
import { cn } from "@/lib/utils";
import "./ripple-preview.css";

const rings = Array.from({ length: 26 }, (_, i) => 44 + i * 7.4);
const steps = 36;

// Closed curves around the fox, after the wave field on the Clever Fox UI site.
// A wave pushes the lines outward as its front passes, from 0 at rest to 1 at the edge.
function ring(radius: number, front: number) {
  const gap = radius - front * 300;
  const push = front ? 15 * (1 - front) * Math.sin(gap / 13) * Math.exp(-((gap / 46) ** 2)) : 0;
  const drift = radius / 95;
  const points = Array.from({ length: steps }, (_, i) => {
    const angle = (i / steps) * 2 * Math.PI;
    const r = push + radius * (1 + 0.17 * Math.sin(2 * angle + drift) + 0.08 * Math.sin(3 * angle - drift * 1.4));
    return [300 + r * 1.16 * Math.cos(angle), 230 + r * 0.84 * Math.sin(angle)];
  });
  const middle = (i: number) => {
    const [a, b] = [points[i % steps], points[(i + 1) % steps]];
    return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  };
  return `M${middle(steps - 1)}` + points.map(([x, y], i) => `Q${x.toFixed(1)} ${y.toFixed(1)} ${middle(i)}`).join("") + "Z";
}
const still = rings.map(radius => ring(radius, 0));

function Lines() {
  return (
    <svg viewBox="0 0 600 460" fill="none" aria-hidden="true">
      {still.map((d, i) => (
        <path key={i} d={d} stroke={i < 11 ? "#cf4210" : "#6f5646"} opacity={(0.95 - (i / rings.length) * 0.75).toFixed(2)} />
      ))}
    </svg>
  );
}

/** The Clever Fox UI mark on its line field. With `interactive`, a press sends a wave through the lines. */
export default function WaveFox({ interactive = false, className }: { interactive?: boolean; className?: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const wave = useRef<ReturnType<typeof animate> | null>(null);
  useEffect(() => () => wave.current?.stop(), []);

  function send() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const paths = button.current.querySelectorAll("path");
    const draw = (front: number) => paths.forEach((path, i) => path.setAttribute("d", front ? ring(rings[i], front) : still[i]));
    wave.current?.stop();
    wave.current = animate(0.08, 1, { duration: 1.25, ease: "easeOut", onUpdate: draw, onComplete: () => draw(0) });
  }

  const art = <><Lines /><img src="/brand/clever-fox.svg" width="132" height="132" alt="" draggable={false} /></>;
  if (!interactive) return <div className={cn("wave-fox", className)} aria-hidden="true">{art}</div>;
  return (
    <button ref={button} type="button" className={cn("wave-fox", className)} aria-label="Send a wave through the lines" onClick={send}>
      {art}
    </button>
  );
}
