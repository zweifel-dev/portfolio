import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

export interface Step {
  name: string;
  marker?: string;
  details: [string, ReactNode][];
}

export default function StepMap({ label, steps, startAt = 0 }: { label: string; steps: Step[]; startAt?: number }) {
  const [index, select] = useState(startAt);
  const strip = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const reduced = useReducedMotion();
  const selected = steps[index];
  const last = index === steps.length - 1;
  const Next = last ? RotateCcw : ArrowRight;

  // Move the strip only. Changing stages must never scroll the chapter vertically.
  useLayoutEffect(() => {
    const track = strip.current;
    const active = track.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    track.scrollTo({
      left: active.offsetLeft + (active.offsetWidth - track.clientWidth) / 2,
      behavior: reduced ? "instant" : "smooth",
    });
  }, [index, reduced]);

  return (
    <div className="step-map">
      <div ref={strip} role="group" aria-label={label} className="step-track">
        {steps.map((step, i) => (
          <button type="button" key={step.name} aria-label={`${step.marker ?? i + 1} ${step.name}`}
            aria-pressed={i === index} data-passed={i < index} data-preview={`step-${i}`}
            onClick={() => select(i)}
            onKeyDown={event => {
              if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === "Home" ? 0 : event.key === "End" ? steps.length - 1
                : (i + (event.key === "ArrowRight" ? 1 : -1) + steps.length) % steps.length;
              strip.current.querySelectorAll("button")[next].focus({ preventScroll: true });
              select(next);
            }}>
            <span>{step.marker ?? i + 1}</span>
            {step.name}
          </button>
        ))}
      </div>
      <div className="step-content"
        onTouchStart={e => {
          const touch = e.touches[0];
          start.current = e.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchCancel={() => { start.current = null; }}
        onTouchEnd={e => {
          if (!start.current) return;
          const dx = e.changedTouches[0].clientX - start.current.x;
          const dy = e.changedTouches[0].clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > Math.max(48, 1.5 * Math.abs(dy))) {
            select(Math.max(0, Math.min(index + (dx < 0 ? 1 : -1), steps.length - 1)));
          }
        }}>
        <div aria-live="polite" aria-atomic="true">
          <div className="panel-in" key={index}>
            <div className="mb-5 flex items-baseline justify-between gap-4">
              <h3>{selected.name}</h3>
              <span className="shrink-0 font-mono text-xs text-accent">{index + 1} / {steps.length}</span>
            </div>
            <dl>
              {selected.details.map(([name, value]) => (
                <div key={name}>
                  <dt className="eyebrow">{name}</dt>
                  <dd className="mt-1 text-sm leading-relaxed">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="step-actions">
          <button type="button" onClick={() => select(index - 1)} disabled={!index}>
            <ArrowLeft size={17} /> {index ? steps[index - 1].name : "Previous"}
          </button>
          <button type="button" onClick={() => select(last ? 0 : index + 1)} data-preview="next-stage">
            {last ? "Restart" : steps[index + 1].name} <Next size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
