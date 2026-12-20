import { AnimatePresence, motion, useIsPresent } from "motion/react";
import type { ReactNode } from "react";

// Overlap the destination labels so the controls reserve the space they
// actually need at this width, even when a long name wraps onto two lines.
export function StepLabel({ labels, index }: { labels: string[]; index: number }) {
  return (
    <span className="step-label">
      {labels.map((label, i) => <span key={label} aria-hidden={i !== index}>{label}</span>)}
    </span>
  );
}

// The outgoing text stays visible briefly, but no longer participates in
// sizing, keyboard navigation or the live announcement of the new step.
function Panel({ children }: { children: ReactNode }) {
  const active = useIsPresent();
  return (
    <motion.div
      className="step-panel"
      aria-hidden={!active}
      {...(!active && { inert: "" })}
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0, transition: { delay: .1, duration: .28, ease: [.2, .78, .24, 1] } }}
      exit={{ opacity: 0, x: -5, transition: { duration: .14, ease: "easeIn" } }}
    >
      {children}
    </motion.div>
  );
}

export default function StepPanel({ step, children }: { step: number; children: ReactNode }) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <div className="step-panels">
      {reduced ? children : (
        <AnimatePresence initial={false}>
          <Panel key={step}>{children}</Panel>
        </AnimatePresence>
      )}
    </div>
  );
}
