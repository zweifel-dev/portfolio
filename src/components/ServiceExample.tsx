import { useState, type ReactNode } from "react";
import FoxtrailExample from "./FoxtrailExample";
import type { Service } from "@/lib/services";
import Choice from "./Choice";

function Example({ title, label, children, controls, game }: { title: ReactNode; label: string; children: ReactNode; controls?: ReactNode; game?: boolean }) {
  return (
    <div data-product={game ? "ma" : undefined} className="example-panel panel-in flex min-h-[22rem] flex-col rounded-xl bg-card px-5 pb-4 text-card-foreground shadow-lg sm:px-7">
      <div className="flex min-h-16 items-center justify-between gap-3 border-b">
        <strong className="flex items-center gap-1.5 text-lg font-semibold tracking-tight">{title}</strong>
        <span className="text-right text-xs text-muted-foreground sm:text-sm">{label}</span>
      </div>
      <div className="flex flex-1 flex-col justify-center py-5">{children}</div>
      {controls}
    </div>
  );
}

function BuildExample() {
  const [index, select] = useState(0);
  return (
    <Example game title="Midnight Alibi" label="iOS & Android"
      controls={<Choice label="Game screenshots" items={["Game board", "Clues"]} current={index} onChange={select} />}>
      <div className="h-52 overflow-hidden rounded-md bg-project-ma-bg">
        <img key={index} src={`/midnight-alibi/assets/screens/${index ? "evidence" : "board"}.webp`}
          alt={index ? "Four suspects with their pinned clues" : "Case 1004, showing where each suspect was by hour"}
          style={{ objectPosition: index ? "50% 45%" : "50% 60%" }} className="scene-in h-full w-full object-cover" />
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
        {answer === -1 ? "Merge or revise?" : answer === 0
          ? "Check the boundary at three failures."
          : "Correct. This allows a fourth attempt."}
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
