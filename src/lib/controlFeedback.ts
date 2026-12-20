import type { MouseEvent } from "react";
import { durationMs } from "./motion";

// A quick tap or keyboard activation may never paint the CSS :active state.
export function releaseControl(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const control = event.target.closest("a[href], button:enabled, summary");
  if (!control || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  // The ink follows the pointer on these controls. Avoid a second flash over it.
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced && control.classList.contains("fox-ripple")) return;
  const tokens = getComputedStyle(document.documentElement);
  const steady = control.matches("summary, .section-nav a, .step-track button");
  control.animate(
    [steady ? { opacity: .86 } : reduced ? { opacity: .64 } : { opacity: .68, scale: ".97" }, {}],
    { duration: durationMs(tokens.getPropertyValue("--motion-quick")), easing: tokens.getPropertyValue("--ease-out"), id: "press" },
  );
}
