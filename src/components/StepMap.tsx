import { usePanelHeight } from "@/hooks/usePanelHeight";
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { RippleButton } from "./clever-fox/ripple-button";
import { HoverButton } from "./clever-fox/hover-button";
import StepPanel, { StepLabel } from "./StepPanel";

export interface Step {
  name: string;
  marker?: string;
  details: [string, ReactNode][];
}

export default function StepMap({ label, steps, startAt = 0 }: { label: string; steps: Step[]; startAt?: number }) {
  const [index, select] = useState(startAt);
  const panel = usePanelHeight(index);
  const strip = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const selected = steps[index];
  const last = index === steps.length - 1;
  const names = steps.map(step => step.name);

  // Move the strip only. Changing stages must never scroll the chapter vertically.
  useLayoutEffect(() => {
    const track = strip.current;
    if (track.scrollWidth <= track.clientWidth) return;
    const active = track.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    const left = active.getBoundingClientRect().left - track.getBoundingClientRect().left;
    const visible = left >= -1 && left + active.offsetWidth <= track.clientWidth + 1;
    // A quick reversal can select a visible step while the strip is still
    // scrolling away from it. Cancel that scroll at the current position.
    track.scrollTo({
      left: visible ? track.scrollLeft : track.scrollLeft + left + (active.offsetWidth - track.clientWidth) / 2,
      behavior: visible || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [index]);

  return (
    <div className="step-map">
      <div ref={strip} role="group" aria-label={label} className="step-track">
        <div className="step-stops" style={{
          "--steps": steps.length,
          "--progress": index / Math.max(1, steps.length - 1),
        } as CSSProperties}>
          <div className="step-rail" aria-hidden="true">
            <div className="step-progress" />
            <div className="step-halo" />
          </div>
          {steps.map((step, i) => (
            <RippleButton emphasis="quiet" duration={420} key={step.name} aria-label={`${step.marker ?? i + 1} ${step.name}`}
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
              <span className="step-marker">{step.marker ?? i + 1}</span>
              {step.name}
            </RippleButton>
          ))}
        </div>
      </div>
      <div className="step-content"
        onTouchStart={e => {
          if ((e.target as Element).closest("pre")) return;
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
        <div ref={panel} aria-live="polite" aria-atomic="true">
          <StepPanel step={index}>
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
          </StepPanel>
        </div>
        <div className="step-actions">
          <RippleButton emphasis="quiet" onClick={() => select(index - 1)} disabled={!index}>
            <ArrowLeft size={17} /> <StepLabel labels={["Previous", ...names.slice(0, -1)]} index={index} />
          </RippleButton>
          <HoverButton className="studio-next" indicator="chevron" onClick={() => select(last ? 0 : index + 1)} data-preview="next-stage">
            <StepLabel labels={[...names.slice(1), "Restart"]} index={index} />
          </HoverButton>
        </div>
      </div>
    </div>
  );
}
