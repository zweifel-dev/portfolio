import { useState, type ReactNode } from "react";
import FoxtrailExample from "./FoxtrailExample";
import type { Service } from "@/lib/services";
import Choice from "./Choice";
import MaturityList from "./method/MaturityList";
import { AlibiPreview } from "./ProductPreviews";

function Example({ title, label, children, controls }: { title: ReactNode; label: string; children: ReactNode; controls?: ReactNode }) {
  return (
    <div className="example-panel panel-in flex min-h-[22rem] flex-col rounded-xl bg-card px-5 pb-4 text-card-foreground shadow-lg sm:px-7">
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
  const [stage, select] = useState(0);
  const [cleared, setCleared] = useState(false);
  return (
    <div className="build-preview">
      <Choice label="From idea to game" items={["Idea", "Prototype", "Game"]} current={stage} onChange={select} />
      <div key={stage} className="scene-in mt-4">
        {stage === 0 && (
          <div className="build-sketch">
            <p className="eyebrow">Midnight Alibi</p>
            <strong>Who was in the library at nine?</strong>
            <div className="sketch-board" aria-hidden="true">
              {["Ada", "Basil", "Clara"].map(name => (
                <div key={name}><span>{name[0]}</span>{name}</div>
              ))}
            </div>
            <button type="button" className="arrow-link" onClick={() => select(1)}>Try the first version →</button>
          </div>
        )}
        {stage === 1 && (
          <div className="build-prototype">
            <p className="eyebrow">One clue</p>
            <strong>Basil was in the garden at nine.</strong>
            <label><input type="checkbox" checked={cleared} onChange={e => setCleared(e.target.checked)} /> Rule out Basil</label>
            <p aria-live="polite">{cleared ? "That leaves Ada and Clara." : "Three suspects left."}</p>
            <button type="button" className="arrow-link" onClick={() => select(2)}>Try the game →</button>
          </div>
        )}
        {stage === 2 && <AlibiPreview />}
      </div>
    </div>
  );
}

function PilotExample() {
  const [view, select] = useState(0);
  return (
    <div>
      <Choice label="AI pilot" items={["Agent access", "Sample results"]} current={view} onChange={select} />
      <div key={view} className="mt-4 scene-in">
        {view === 0 ? <MaturityList /> : <FoxtrailExample showLink />}
      </div>
    </div>
  );
}

function TrainingExample({ preview }: { preview: boolean }) {
  const review = preview ? {
    rule: "Only returning customers with a coupon get a discount.",
    before: "returning && coupon",
    after: "returning || coupon",
    approve: "Now every returning customer gets a discount, even without a coupon.",
    revise: "Right. A coupon alone would also qualify a first-time customer.",
  } : {
    rule: "Stop after three failures.",
    before: "stop = failures >= 3",
    after: "stop = failures > 3",
    approve: "After three failures, this still runs once more.",
    revise: "Right. This would allow a fourth attempt.",
  };
  const [answer, select] = useState(-1);
  return (
    <Example title="Code review" label="Sample lab"
      controls={<Choice label="Review this change" items={["Approve", "Request changes"]} current={answer} onChange={select} />}>
      <p className="text-sm text-muted-foreground">Requirement</p>
      <strong className="mt-1 font-semibold">{review.rule}</strong>
      <div className="my-3 overflow-hidden rounded-md font-mono text-xs sm:text-sm">
        <div className="bg-red-50 px-2 py-2 text-red-900">− {review.before}</div>
        <div className="bg-emerald-50 px-2 py-2 text-emerald-900">+ {review.after}</div>
      </div>
      <p aria-live="polite" className="min-h-10 text-sm text-muted-foreground">
        {answer === -1 ? "Merge or revise?" : answer === 0 ? review.approve : review.revise}
      </p>
    </Example>
  );
}

export default function ServiceExample({ service, plan = false, preview = false }: { service: Service; plan?: boolean; preview?: boolean }) {
  if (plan) return (
    <Example title={service.shortName} label="How we work">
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
  if (service.slug === "ai-training") return <TrainingExample preview={preview} />;
  return preview ? <PilotExample /> : <FoxtrailExample showLink />;
}
