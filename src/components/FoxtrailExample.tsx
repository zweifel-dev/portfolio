import StudioButton from "./StudioButton";
import { usePanelHeight } from "@/hooks/usePanelHeight";
import { Tabs } from "./clever-fox/tabs";
import { useState } from "react";
import { ArrowUpRight, ChartNoAxesColumn, GitPullRequest, ArrowRight } from "lucide-react";
import { changes, metrics, traceLabels } from "@/lib/foxtrail";
import Choice from "./Choice";
import StepPanel, { StepLabel } from "./StepPanel";

function ChangeTrace() {
  const [step, setStep] = useState(0);
  const change = changes[step];
  const content = usePanelHeight(step);
  const next = (step + 1) % changes.length;
  return (
    <div className="change-trace">
      <div className="change-path" role="group" aria-label="Follow a sample change">
        <div className="change-line"><span style={{ transform: `scaleX(${step / (changes.length - 1)})` }} /></div>
        {changes.map(({ label, icon: Icon }, i) => (
          <button type="button" key={label} aria-pressed={step === i} data-done={step >= i} onClick={() => setStep(i)}>
            <span><Icon size={19} /></span>{label}
          </button>
        ))}
      </div>
      <div ref={content} aria-live="polite">
        <StepPanel step={step}>
          <strong>{change.title}</strong>
          <p>{change.detail}</p>
        </StepPanel>
      </div>
      <StudioButton className="trace-next" type="button" onClick={() => setStep(next)}>
        <StepLabel labels={traceLabels} index={next} /> <ArrowRight size={16} />
      </StudioButton>
    </div>
  );
}

function MetricBody({ index }: { index: number }) {
  const metric = metrics[index];
  const max = metric.max ?? Math.max(...metric.values);
  const [amount, ...unit] = metric.result.split(" ");
  return (
    <div className="metric-body" aria-live="polite" aria-atomic="true">
      <StepPanel step={index}>
        <div className="metric-heading">
          <p>{metric.label}</p>
          <div className="metric-result"><strong>{amount}</strong> {unit.join(" ")}</div>
        </div>
      </StepPanel>
      {["With AI", "Without AI"].map((name, i) => (
        <div key={name} className="metric-lane">
          <div><span>{name}</span><strong key={index} className="value-change">{metric.format(metric.values[i])}</strong></div>
          <div className="metric-track">
            <span className="metric-bar" style={{ width: `${100 * metric.values[i] / max}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function FoxtrailExample({ showLink = false, tabs = false }: { showLink?: boolean; tabs?: boolean }) {
  const [trace, setTrace] = useState(false);
  const [index, select] = useState(0);
  const panelRef = usePanelHeight(trace ? "trace" : index);
  const names = metrics.map(m => m.name);
  return (
    <div ref={panelRef} className="fox-panel" data-product="ft">
      <div className="fox-top">
        {showLink ? (
          <a href="https://foxtrail.tech" target="_blank" rel="noopener noreferrer">
            <img src="/brand/foxtrail.png" alt="" width={27} height={27} />Foxtrail <ArrowUpRight size={14} />
          </a>
        ) : <span>Sample data</span>}
        <StudioButton type="button" data-preview="trace" onClick={() => setTrace(!trace)} aria-pressed={trace}>
          {trace ? <ChartNoAxesColumn size={16} /> : <GitPullRequest size={16} />}
          {trace ? "Compare deliveries" : "Trace a change"}
        </StudioButton>
      </div>
      {showLink && <span className="text-xs text-slate-300">Sample data</span>}
      <StepPanel step={Number(trace)}>
        {trace ? <ChangeTrace /> : tabs ? (
          <Tabs label="Compare delivery metrics" value={index} onChange={select}
            items={names.map((label, value) => ({ label, value, panel: <MetricBody index={value} /> }))} />
        ) : (
          <>
            <MetricBody index={index} />
            <Choice label="Compare delivery metrics" items={names} current={index} onChange={select} />
          </>
        )}
      </StepPanel>
    </div>
  );
}
