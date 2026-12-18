import { useState, type ReactNode } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
  name: string;
  marker?: string;
  details: [string, ReactNode][];
}

// The same path can show a workflow, an ordered set of controls or a case study.
export default function StepMap({ label, steps }: { label: string; steps: Step[] }) {
  const [index, select] = useState(0);
  const selected = steps[index];
  const last = index === steps.length - 1;
  const Next = last ? RotateCcw : ArrowRight;
  return (
    <div className="surface-card overflow-hidden">
      <div className="bg-muted px-2 py-4 sm:px-5 sm:py-6">
        <div role="group" aria-label={label}
          className={cn("grid gap-y-3", steps.length > 7 ? "grid-cols-6" : steps.length === 7 ? "grid-cols-4 sm:grid-cols-7" :
            steps.length === 6 ? "grid-cols-3 sm:grid-cols-6" : steps.length === 5 ? "grid-cols-5" : "grid-cols-4")}>
          {steps.map((step, i) => (
            <button type="button" key={step.name} aria-label={`${step.marker ?? i + 1} ${step.name}`} aria-pressed={i === index}
              className="group relative flex min-h-11 flex-col items-center gap-2 px-0.5" onClick={() => select(i)}>
              <span aria-hidden="true" className={cn("absolute inset-x-0 top-[21px] h-0.5 transition-colors", i <= index ? "bg-accent" : "bg-border")} />
              <span className={cn("relative grid h-11 w-11 max-w-full place-items-center rounded-full border font-mono text-sm transition-colors",
                i === index ? "border-primary bg-primary text-primary-foreground" : "bg-card group-hover:border-primary")}>
                {step.marker ?? i + 1}
              </span>
              <span className={cn("hidden text-balance text-xs leading-snug [overflow-wrap:anywhere] sm:block",
                i === index ? "font-semibold" : "text-muted-foreground")}>{step.name}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="px-5 pb-6 pt-4 sm:px-7" aria-live="polite" aria-atomic="true">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-xl">{selected.name}</h3>
          <button type="button" onClick={() => select(last ? 0 : index + 1)} className="arrow-link shrink-0 text-sm">
            {last ? "Restart" : "Next"} <Next />
          </button>
        </div>
        <dl key={index} className="panel-in mt-4 grid gap-4 sm:grid-cols-2 sm:gap-6">
          {selected.details.map(([name, value]) => (
            <div key={name} className={cn("border-l-2 border-accent pl-4", selected.details.length > 2 && "last:sm:col-span-2")}>
              <dt className="eyebrow">{name}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
