import StepPanel from "./StepPanel";
import { useRef, useState } from "react";
import { useInView } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { Service } from "@/lib/services";
import { Reliability } from "./method/MeasurementLab";
import Choice from "./Choice";
import ServiceRoom from "@/components/ServiceRoom";

// October sample at foxtrail.tech/sample-report. Each stream's width is its share of the cohort.
const cohorts = [[679, 161, 42, 28], [259, 105, 56, 0]];
const outcomes = ["First pass", "After review", "Failed checks", "Never shipped"];

function DeliveryFlow() {
  const [group, change] = useState(0);
  const counts = cohorts[group];
  const total = counts.reduce((a, b) => a + b);
  const success = (counts[0] + counts[1]) / total * 100;
  return (
    <div className="delivery-flow">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <a href="https://foxtrail.tech/sample-report" className="inline-flex min-h-11 items-center gap-2 text-sm hover:underline">
          <img src="/brand/foxtrail.png" width={25} height={25} alt="" />Foxtrail sample <ArrowUpRight size={15} />
        </a>
        <Choice label="Compare changes" items={["With AI", "Without AI"]} current={group} onChange={change} />
      </div>
      <StepPanel step={group}>
        <div className="stream-graphic">
          <div aria-live="polite" aria-atomic="true">
            <strong>{success.toFixed(1)}%</strong>
            <p>success rate</p>
            <span>{total} changes</span>
          </div>
          <svg viewBox="0 0 260 248" preserveAspectRatio="none" aria-hidden="true" fill="none">
            {counts.map((count, i) => {
              const thickness = 96 * count / total;
              const y = 76 + counts.slice(0, i).reduce((a, b) => a + b, 0) / total * 96 + thickness / 2;
              const end = 31 + i * 62;
              const line = (offset: number) => `M0 ${y + offset} C110 ${y + offset} 136 ${end + offset * .64} 260 ${end + offset * .64}`;
              const n = Math.max(2, Math.round(thickness / 3));
              return count > 0 && (
                <g key={i} className={`stream-${i}`} stroke="currentColor">
                  {Array.from({ length: n }, (_, j) => {
                    const d = line(((j + .5) / n - .5) * thickness);
                    return <g key={j}>
                      <path d={d} strokeWidth={thickness / n + .2} opacity=".18" />
                      <path d={d} strokeWidth="1" opacity=".43" />
                      <path className="current" d={d} pathLength={100} strokeWidth="1.8" strokeDasharray="1 4 10 85"
                        style={{ animationDelay: `calc(var(--motion-stagger) * ${-2 * (j % 13)})` }} />
                    </g>;
                  })}
                </g>
              );
            })}
          </svg>
          <ul>
            {counts.map((count,i) => <li className={`stream-${i}`} key={i}><b>{count}</b><span>{outcomes[i]}</span></li>)}
          </ul>
        </div>
      </StepPanel>
    </div>
  );
}

export default function ServiceScene({ service }: { service: Service }) {
  const scene = useRef<HTMLDivElement>(null);
  const active = useInView(scene, { amount: .25 });
  if (service.slug === "software-architecture") return <ServiceRoom />;
  if (service.slug === "ai-training") return <div className="measure-lab lab-preview"><Reliability compact /></div>;
  return (
    <div ref={scene} className="service-scene scene-in" data-active={active}>
      <DeliveryFlow />
    </div>
  );
}
