import StepPanel from "../StepPanel";
import { usePanelHeight } from "@/hooks/usePanelHeight";
import { useState } from "react";
import { motion } from "motion/react";
import { method } from "@/content/method/data";

const examples = {
  L0: "People write, check and release the receipt fix.",
  L1: "A developer writes the fix. CI checks the receipt count.",
  L2: "An agent drafts the fix. A developer checks the tests and approves it.",
  L3: "An agent fixes and tests checkout within agreed limits. A person approves release.",
  L4: "An agent flags missing receipts after release and proposes a fix. The team owns the rollout rules.",
};

export default function MaturityList() {
  const [index, select] = useState(2);
  const panel = usePanelHeight(index);
  const level = method.maturity[index];
  return (
    <div ref={panel} className="maturity">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[.7rem] uppercase tracking-[.15em] text-accent">Agent autonomy</span>
        <span className="font-mono text-xs text-slate-300">L0 — L4</span>
      </div>
      <div role="group" aria-label="Maturity levels" className="flex gap-2 sm:gap-3">
        {method.maturity.map((l, i) => (
          <button type="button" key={l.id} data-preview={l.id} onClick={() => select(i)} aria-label={`${l.id} ${l.shortName}`} aria-pressed={i === index}>
            <motion.span className="level-column" initial={false}
              animate={{ scaleY: .18 + .17 * i + (i === index ? .12 : 0), backgroundColor: i <= index ? "hsl(42, 78%, 52%)" : "#40527b" }} />
            <span>{l.id}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-3">
        <StepPanel step={index}>
          <h3 className="text-2xl">{level.shortName}</h3>
          <p className="mt-1 text-sm text-slate-300">{examples[level.id]}</p>
        </StepPanel>
      </div>
      <details className="disclosure mt-4 border-t border-white/20 text-sm">
        <summary className="!pb-0">What happens at {level.id}?</summary>
        <StepPanel step={index}><p className="pt-3 leading-relaxed text-slate-300">{level.typicalBehavior}</p></StepPanel>
      </details>
    </div>
  );
}
