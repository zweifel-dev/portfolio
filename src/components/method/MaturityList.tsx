import { useState } from "react";
import { method } from "@/content/method/data";
import { cn } from "@/lib/utils";

// More autonomy at each level. The selected level shows the evidence needed to move on.
export default function MaturityList() {
  const [index, select] = useState(2);
  const level = method.maturity[index];
  return (
    <div className="surface-card p-5 sm:p-7">
      <div role="group" aria-label="Maturity levels" className="relative flex justify-between">
        <div className="absolute inset-x-5 top-[21px] h-0.5 bg-border">
          <div className="h-full origin-left bg-accent transition-transform duration-300" style={{ transform: `scaleX(${index / (method.maturity.length - 1)})` }} />
        </div>
        {method.maturity.map((l, i) => (
          <button type="button" key={l.id} onClick={() => select(i)} aria-label={`${l.id} ${l.shortName}`} aria-pressed={i === index}
            className={cn("relative h-11 w-11 rounded-full border font-mono text-sm font-semibold transition-colors",
              i === index ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary")}>
            {l.id}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <div className="panel-in mt-5" key={level.id}>
          <h3>{level.name}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{level.typicalBehavior}</p>
          <p className="mt-3 text-sm font-medium"><span className="text-accent-ink">Evidence</span> · {level.exitEvidenceShort}</p>
        </div>
      </div>
    </div>
  );
}
