import { useRef, useState } from "react";
import { useInView } from "motion/react";
import { ArrowUpRight, Check, RotateCcw, X } from "lucide-react";
import type { Service } from "@/lib/services";
import Choice from "./Choice";
import { RoomPreview } from "./ProductPreviews";

// October sample at foxtrail.tech/sample-report. Each stream's width is its share of the cohort.
const cohorts = [[679, 161, 42, 28], [259, 105, 56, 0]];
const outcomes = ["First pass", "After review", "Failed checks", "Never shipped"];

function DeliveryFlow({ run }: { run: number }) {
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
      <div className="stream-graphic" key={`${group}-${run}`}>
        <div aria-live="polite" aria-atomic="true" className="panel-in">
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
                      style={{ animationDelay: `${-.12 * (j % 13)}s` }} />
                  </g>;
                })}
              </g>
            );
          })}
        </svg>
        <ul>
          {counts.map((count,i) => <li className={`stream-${i} panel-in`} key={i}><b>{count}</b><span>{outcomes[i]}</span></li>)}
        </ul>
      </div>
    </div>
  );
}

function RetryRun({ run }: { run: number }) {
  const [edited, edit] = useState(1);
  return (
    <div className="retry-run">
      <Choice label="Test the rule" items={["Original rule", "AI edit"]} current={edited} onChange={edit} />
      <code>stop = failures <b>{edited ? ">" : ">="}</b> 3</code>
      <ol key={`${edited}-${run}`} aria-label="Failed attempts">
        {[1,2,3,4].map(n => {
          const blocked = n === 4 && !edited;
          return (
            <li key={n} data-blocked={blocked} style={{ animationDelay: `${(n - 1) * .3}s` }}>
              <span>{blocked ? <Check /> : <X />}</span>{blocked ? "Blocked" : `Try ${n}`}
            </li>
          );
        })}
      </ol>
      <p role="status" className="scene-result">{edited ? "The edit lets a fourth attempt through." : "Three failures stop the job."}</p>
    </div>
  );
}

export default function ServiceScene({ service }: { service: Service }) {
  const [run, replay] = useState(0);
  const scene = useRef<HTMLDivElement>(null);
  const active = useInView(scene, { amount: .25 });
  if (service.slug === "software-architecture") return <RoomPreview />;
  return (
    <div ref={scene} className="service-scene scene-in" data-active={active}>
      <div>
        {service.slug === "ai-sdlc" ? <DeliveryFlow run={run} /> : <RetryRun run={run} />}
      </div>
      <button className="replay" type="button" onClick={() => replay(run + 1)}><RotateCcw size={15} /> {service.slug === "ai-sdlc" ? "Replay flow" : "Replay attempts"}</button>
    </div>
  );
}
