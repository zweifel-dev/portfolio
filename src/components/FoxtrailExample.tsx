import { useState } from "react";
import { ArrowUpRight, ChartNoAxesColumn, GitPullRequest, GitCommitHorizontal, CircleDot, Rocket, ArrowRight } from "lucide-react";
import Choice from "./Choice";

// Foxtrail's public October sample. Both bars share a zero baseline and the same scale.
const metrics = [
  { name: "Time", label: "Median time to production", result: "2.5 days sooner", values: [4, 6.5], format: (n: number) => n + " days" },
  { name: "Cost", label: "Estimated cost per success", result: "27.8% lower", values: [125, 173.08], format: (n: number) => "$" + n.toFixed(2) },
  { name: "Success", label: "Successful deliveries", result: "5.6 points higher", values: [92.3, 86.7], format: (n: number) => n + "%", max: 100 },
];

const changes = [
  { label: "Ticket", icon: CircleDot, title: "A receipt went missing", detail: "Customers who paid with store credit didn’t get a receipt." },
  { label: "Code", icon: GitCommitHorizontal, title: "One change to checkout", detail: "Send the receipt when the order is paid, even if no card was charged." },
  { label: "Review", icon: GitPullRequest, title: "One more test", detail: "The reviewer asked for a test with both store credit and a card." },
  { label: "Deploy", icon: Rocket, title: "The fix is live", detail: "Both tests passed. The release links back to the original ticket." },
];

function ChangeTrace({ initialStep }: { initialStep: number }) {
  const [step, setStep] = useState(initialStep);
  const change = changes[step];
  const next = (step + 1) % changes.length;
  return (
    <div className="change-trace panel-in">
      <div className="change-path" role="group" aria-label="Follow a sample change">
        <div className="change-line"><span style={{ transform: `scaleX(${step / (changes.length - 1)})` }} /></div>
        {changes.map(({ label, icon: Icon }, i) => (
          <button type="button" key={label} aria-pressed={step === i} data-done={step >= i} onClick={() => setStep(i)}>
            <span><Icon size={19} /></span>{label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <div className="panel-in" key={step}>
          <strong>{change.title}</strong>
          <p>{change.detail}</p>
        </div>
      </div>
      <button className="trace-next" type="button" onClick={() => setStep(next)}>
        {next ? `Next · ${changes[next].label}` : "Back to ticket"} <ArrowRight size={16} />
      </button>
    </div>
  );
}

export default function FoxtrailExample({ startWithTrace = false, showLink = false, initialStep = 0 }: { startWithTrace?: boolean; showLink?: boolean; initialStep?: number }) {
  const [trace, setTrace] = useState(startWithTrace);
  const [index, select] = useState(0);
  const metric = metrics[index];
  const max = metric.max ?? Math.max(...metric.values);
  const [amount, ...unit] = metric.result.split(" ");

  return (
    <div className="fox-panel" data-product="ft">
      <div className="fox-top">
        {showLink ? (
          <a href="https://foxtrail.tech" target="_blank" rel="noopener noreferrer">
            <img src="/brand/foxtrail.png" alt="" width={27} height={27} />Foxtrail <ArrowUpRight size={14} />
          </a>
        ) : <span>Sample data</span>}
        <button type="button" data-preview="trace" onClick={() => setTrace(!trace)} aria-pressed={trace}>
          {trace ? <ChartNoAxesColumn size={16} /> : <GitPullRequest size={16} />}
          {trace ? "Compare deliveries" : "Trace a change"}
        </button>
      </div>
      {showLink && <span className="text-xs text-slate-300">Sample data</span>}
      {trace ? <ChangeTrace initialStep={initialStep} /> : (
        <>
          <div className="metric-body" aria-live="polite" aria-atomic="true">
            <div className="metric-heading" key={metric.name}>
              <p>{metric.label}</p>
              <div className="metric-result"><strong>{amount}</strong> {unit.join(" ")}</div>
            </div>
            {["With AI", "Without AI"].map((name, i) => (
              <div key={name} className="metric-lane">
                <div><span>{name}</span><strong>{metric.format(metric.values[i])}</strong></div>
                <div className="metric-track">
                  <span className="metric-bar" style={{ width: `${100 * metric.values[i] / max}%` }} />
                </div>
              </div>
            ))}
          </div>
          <Choice label="Compare delivery metrics" items={metrics.map(m => m.name)} current={index} onChange={select} />
        </>
      )}
    </div>
  );
}
