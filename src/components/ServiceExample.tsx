import { useState, type ReactNode } from "react";
import FoxtrailExample from "./FoxtrailExample";
import type { Service } from "@/lib/services";
import Choice from "./Choice";
import { Accuracy } from "./method/MeasurementLab";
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

// One accepted change in each group, priced at the same hourly rate.
function CostExperiment() {
  const [rework, setRework] = useState(15);
  const hourly = 60;
  const manual = 120 * hourly / 60;
  const assisted = (60 + rework) * hourly / 60 + 10;
  const scale = Math.max(manual, assisted);
  return (
    <div className="lab-cost">
      {[manual, assisted].map((value, i) => (
        <div className="sample-cost" key={i}>
          {i ? "With AI" : "Without AI"}<b>${value}</b>
          <i><span style={{ width: `${100 * value / scale}%` }} /></i>
        </div>
      ))}
      <label>Rework with AI <b>{rework} min</b>
        <input type="range" min="0" max="120" step="5" value={rework} aria-label="Rework with AI"
          onChange={event => setRework(event.target.valueAsNumber)} />
      </label>
      <output>{assisted === manual ? "Break-even" : `$${Math.abs(manual-assisted)} ${assisted < manual ? "less" : "more"} with AI`}</output>
      <p className="mt-3 text-sm text-slate-300">One completed task at $60/hour. Two hours without AI, or one hour with AI plus $10 in tool costs and any rework.</p>
    </div>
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
  if (service.slug === "ai-training") return preview ? <div className="measure-lab"><Accuracy /></div> : <CostExperiment />;
  return preview ? <PilotExample /> : <FoxtrailExample showLink />;
}
