import { useState, type ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Service } from "@/lib/services";
import Choice from "./Choice";

function Example({ title, label, children, controls }: { title: ReactNode; label: string; children: ReactNode; controls?: ReactNode }) {
  return (
    <div className="panel-in flex min-h-[22rem] flex-col rounded-xl bg-card px-5 pb-4 text-card-foreground shadow-lg sm:px-7">
      <div className="flex min-h-16 items-center justify-between gap-3 border-b">
        <strong className="flex items-center gap-1.5 text-lg font-semibold tracking-tight">{title}</strong>
        <span className="text-right text-xs text-muted-foreground sm:text-sm">{label}</span>
      </div>
      <div className="flex flex-1 flex-col justify-center py-5">{children}</div>
      {controls}
    </div>
  );
}

// Foxtrail's public October sample. Both bars share a zero baseline and the same scale.
const metrics = [
  { name: "Time", label: "Median time to production", result: "2.5 days sooner", values: [4, 6.5], format: (n: number) => n + " days" },
  { name: "Cost", label: "Estimated cost per success", result: "27.8% lower", values: [125, 173.08], format: (n: number) => "$" + n.toFixed(2) },
  { name: "Success", label: "Successful deliveries", result: "5.6 points higher", values: [92.3, 86.7], format: (n: number) => n + "%", max: 100 },
];

function FoxtrailExample() {
  const [index, select] = useState(0);
  const metric = metrics[index];
  const max = metric.max ?? Math.max(...metric.values);
  return (
    <Example
      title={
        <a href="https://foxtrail.tech" target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 hover:underline">
          <img src="/brand/foxtrail.png" alt="" width={32} height={32} />Foxtrail <ArrowUpRight size={16} />
        </a>
      }
      label="Sample data"
      controls={<Choice label="Compare delivery metrics" items={metrics.map(m => m.name)} current={index} onChange={select} />}
    >
      <div aria-live="polite" aria-atomic="true">
        <p className="text-sm font-medium text-muted-foreground">{metric.label}</p>
        <p key={metric.name} className="panel-in mt-1 text-[clamp(1.6rem,3.4vw,2.4rem)] font-semibold leading-tight tracking-[-0.045em] text-[#166b7b]">
          {metric.result}
        </p>
        {["With AI", "Without AI"].map((name, i) => (
          <div key={name} className="mt-4 text-sm">
            <div className="mb-1.5 flex justify-between"><span>{name}</span><strong>{metric.format(metric.values[i])}</strong></div>
            <div className="h-3 overflow-hidden rounded-sm bg-secondary">
              <div aria-hidden="true" className="h-full origin-left transition-transform duration-500"
                style={{ transform: `scaleX(${metric.values[i] / max})`, background: i ? "repeating-linear-gradient(-55deg, #5c9578 0 4px, transparent 4px 6px)" : "#166b7b" }} />
            </div>
          </div>
        ))}
      </div>
    </Example>
  );
}

function BuildExample() {
  const [index, select] = useState(0);
  return (
    <Example title="Midnight Alibi" label="iOS & Android"
      controls={<Choice label="Game screenshots" items={["Game board", "Clues"]} current={index} onChange={select} />}>
      <div className="h-52 overflow-hidden rounded-md bg-project-ma-bg">
        <img key={index} src={`/midnight-alibi/assets/screens/${index ? "evidence" : "board"}.webp`}
          alt={index ? "Four suspects with their pinned clues" : "Case 1004, showing where each suspect was by hour"}
          style={{ objectPosition: index ? "50% 45%" : "50% 60%" }} className="panel-in h-full w-full object-cover" />
      </div>
    </Example>
  );
}

function TrainingExample() {
  const [answer, select] = useState(-1);
  return (
    <Example title="Code review" label="Sample lab"
      controls={<Choice label="Review this change" items={["Approve", "Request changes"]} current={answer} onChange={select} />}>
      <p className="text-sm text-muted-foreground">Requirement</p>
      <strong className="mt-1 font-semibold">Stop after three failures.</strong>
      <div className="my-3 overflow-hidden rounded-md font-mono text-xs sm:text-sm">
        <div className="bg-red-50 px-2 py-2 text-red-900">− stop = failures &gt;= 3</div>
        <div className="bg-emerald-50 px-2 py-2 text-emerald-900">+ stop = failures &gt; 3</div>
      </div>
      <p aria-live="polite" className="min-h-10 text-sm text-muted-foreground">
        {answer === -1 ? "Would this change pass review?" : answer === 0
          ? "Check the boundary. At three failures, the new test is still false."
          : "Good catch. The change allows a fourth attempt."}
      </p>
    </Example>
  );
}

export default function ServiceExample({ service, plan = false }: { service: Service; plan?: boolean }) {
  if (plan) return (
    <Example title={service.shortName} label="Engagement plan">
      <ol className="divide-y">
        {service.steps.map(([name, detail], i) => (
          <li key={name} className="flex items-baseline gap-4 py-3 text-sm">
            <span className="font-mono text-accent-ink">0{i + 1}</span>
            <div><strong>{name}</strong><p className="mt-1 text-muted-foreground">{detail}</p></div>
          </li>
        ))}
      </ol>
    </Example>
  );
  if (service.slug === "software-architecture") return <BuildExample />;
  if (service.slug === "ai-training") return <TrainingExample />;
  return <FoxtrailExample />;
}
