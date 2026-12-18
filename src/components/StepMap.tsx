import { useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";

export interface Step {
  name: string;
  marker?: string;
  details: [string, ReactNode][];
}

// The same path can show a workflow, an ordered set of controls or a case study.
export default function StepMap({ label, steps }: { label: string; steps: Step[] }) {
  const [index, select] = useState(0);
  const selected = steps[index];
  const reduced = useReducedMotion();
  const count = steps.length;
  const last = index === count - 1;
  const Next = last ? RotateCcw : ArrowRight;
  const move = (direction: number) => select((index + direction + count) % count);
  return (
    <div className="step-map">
      <div role="group" aria-label={label} className="step-dial">
        <svg viewBox="0 0 300 300" fill="none" aria-hidden="true">
          <circle cx="150" cy="150" r="123" stroke="#617195" strokeWidth="1.5" />
          <circle cx="150" cy="150" r="95" stroke="#8b9ab9" strokeDasharray="1 4" strokeWidth="5" />
          <motion.circle cx="150" cy="150" r="123" stroke="hsl(var(--accent))" strokeWidth="3"
            transform="rotate(-90 150 150)" initial={false} animate={{ pathLength: index / count }}
            transition={{ duration: reduced ? 0 : .45, ease: [.2,.7,.2,1] }} />
        </svg>
        <div className="step-center" aria-live="polite">
          <p className="font-mono text-xs text-accent">{index + 1} / {count}</p>
          <h3 key={index} className="panel-in">{selected.name}</h3>
        </div>
        {steps.map((step, i) => {
          const angle = 2 * Math.PI * i / count;
          return (
            <button type="button" key={step.name} aria-label={`${step.marker ?? i + 1} ${step.name}`} aria-pressed={i === index}
              title={step.name} className="step-pin"
              style={{ left: `${50 + 41 * Math.sin(angle)}%`, top: `${50 - 41 * Math.cos(angle)}%` }}
              onClick={() => select(i)}
              onKeyDown={event => {
                if (!["ArrowRight", "ArrowLeft"].includes(event.key)) return;
                event.preventDefault();
                const next = (i + (event.key === "ArrowRight" ? 1 : -1) + count) % count;
                event.currentTarget.parentElement.querySelectorAll("button")[next].focus();
                select(next);
              }}>
              {step.marker ?? i + 1}
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-5">
        <dl className="grid gap-4" aria-live="polite" aria-atomic="true">
          {selected.details.map(([name, value], i) => (
            <div key={index + name} className="panel-in" style={{ animationDelay: `${i * 60}ms` }}>
              <dt className="eyebrow">{name}</dt>
              <dd className="mt-1 text-sm leading-relaxed">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-auto flex items-center gap-3">
          <button type="button" className="round-control" aria-label="Previous step" onClick={() => move(-1)}><ArrowLeft size={17} /></button>
          <button type="button" onClick={() => move(1)} className="spot-action inline-flex min-h-11 items-center gap-3 rounded-full bg-accent px-5 text-sm font-semibold text-[#071724]">
            {last ? "Restart" : "Next"} <Next size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}
