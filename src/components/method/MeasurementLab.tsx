import { usePanelHeight } from "@/hooks/usePanelHeight";
import { RangeSlider } from "../clever-fox/range-slider";
import { useState } from "react";
import AgentReturns from "./AgentReturns";
import "@/pages/guides.css";

// Worked checkout examples. Retain the raw minutes and probabilities until display.
const pct = (rate: number) => (100 * rate).toFixed(2) + "%";
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format;
const samples = 20;
const z = 1.96;

export function Accuracy() {
  const [passes, setPasses] = useState(16);
  const p = passes / samples;
  const denominator = 1 + z ** 2 / samples;
  const midpoint = (p + z ** 2 / (2 * samples)) / denominator;
  const margin = z * Math.sqrt(p * (1-p) / samples + z ** 2 / (4 * samples ** 2)) / denominator;
  return (
    <section>
      <h3>First-pass accuracy</h3>
      <p>One attempt per ticket. A reviewer checks the result against the same criteria each time.</p>
      <div className="equation">p̂ = passes ÷ attempts</div>
      <div className="attempts" aria-hidden="true">{Array.from({length:samples}, (_,i) => <i key={i} data-pass={i < passes}/>)}</div>
      <RangeSlider label="Tickets that passed" max={samples} value={passes} unit={` of ${samples}`}
        onChange={e => setPasses(e.target.valueAsNumber)} />
      <output><span className="value-change" key={passes}>{pct(p)} <small>95% Wilson interval · {pct(Math.max(0, midpoint-margin))} to {pct(Math.min(1, midpoint+margin))}</small></span></output>
      <details className="disclosure">
        <summary>How much uncertainty is left?</summary>
        <p>With only 20 independent, comparable tickets the range is wide. Repeating the same ticket 20 times measures something different.</p>
        <div className="equation">CI = (p̂ + z²/(2N) ± z√(p̂(1 − p̂)/N + z²/(4N²))) / (1 + z²/N)</div>
        <p>N is the sample size. For a two-sided 95% interval, z ≈ 1.96. <a href="https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm">Wilson interval · NIST</a></p>
      </details>
    </section>
  );
}

export function Reliability({ compact = false }: { compact?: boolean }) {
  const [steps, setSteps] = useState(5);
  const chart = usePanelHeight<HTMLOListElement>(steps);
  const [rate, setRate] = useState(96);
  const p = rate / 100;
  const target = .85;
  const required = Math.ceil(target ** (1 / steps) * 10000) / 100;
  return (
    <section className="reliability">
      <h3>First pass through the workflow</h3>
      <p>Start with 1,000 changes. Each must pass every step. This forecast assumes independent steps with the same pass rate.</p>
      <div className="equation">A = p<sup>n</sup> = {p.toFixed(2)}<sup>{steps}</sup></div>
      <RangeSlider label="Required steps" min={1} max={10} value={steps} onChange={e => setSteps(e.target.valueAsNumber)} />
      <RangeSlider label="Pass rate per step" min={50} max={100} value={rate} unit="%" onChange={e => setRate(e.target.valueAsNumber)} />
      <ol ref={chart} className="survival" aria-label="Expected changes still passing after each step">
        {Array.from({length:steps}, (_,i) => {
          const chance = p ** (i+1);
          return <li key={i}>Step {i+1}<span><i style={{width:pct(chance)}}/></span><b>{Math.round(1000*chance)}</b></li>;
        })}
      </ol>
      <output><span className="value-change" key={p ** steps}>{pct(p ** steps)}</span> <small>expected to pass every step on the first try</small></output>
      {!compact && <details className="disclosure">
        <summary>What would it take to reach 85%?</summary>
        <div className="equation">p = 0.85<sup>1/{steps}</sup> → {required.toFixed(2)}% per step</div>
        <p>Round up to the next hundredth of a percentage point to meet the target. With unequal or dependent steps, keep the same tickets linked throughout.</p>
        <div className="equation">P(all) = P(S₁) × P(S₂ | S₁) × … × P(Sₙ | S₁, …, Sₙ₋₁)</div>
        <p>At each step, count only tickets that passed all earlier steps. Check the assembled change separately. A passing component can still fail at a handoff. <a href="https://www.itl.nist.gov/div898/handbook/apr/section1/apr182.htm">Series model · NIST</a></p>
      </details>}
    </section>
  );
}

function DeliveryCost() {
  const [hourly, setHourly] = useState(65);
  const [correct, setCorrect] = useState(40);
  const submitted = 41;
  const minutes = 2008;
  const spend = 54.76 + 39.26;
  const total = spend + hourly * minutes / 60;
  return (
    <section>
      <h3>Cost per correct delivery</h3>
      <p>Four weeks of checkout work. Count every submission, retry and review. Only count a delivery as correct after its observation window closes.</p>
      <div className="equation">Cost = (S + λ × H) ÷ N<sub>correct</sub></div>
      <dl>
        <div><dt>Model and infrastructure · S</dt><dd>{money(spend)}</dd></div>
        <div><dt>Human time · H</dt><dd>2,008 min ÷ 60</dd></div>
        <div><dt>Total cost</dt><dd className="value-change" key={hourly}>{money(total)}</dd></div>
        <div><dt>Per submission · {submitted} changes</dt><dd className="value-change" key={hourly}>{money(total/submitted)}</dd></div>
      </dl>
      <RangeSlider label="Hourly rate · λ" aria-label="Hourly rate" max={200} value={hourly}
        formatValue={money} onChange={e => setHourly(e.target.valueAsNumber)} />
      <RangeSlider label="Verified correct" max={submitted} value={correct} unit={` of ${submitted}`}
        onChange={e => setCorrect(e.target.valueAsNumber)} />
      <output><span className="value-change" key={`${hourly}-${correct}`}>{correct ? money(total/correct) : "Undefined"}</span> <small>{correct ? "per verified correct delivery" : "No verified correct deliveries"}</small></output>
      <details className="disclosure">
        <summary>What’s included in the cost?</summary>
        <p>$54.76 for inference and $39.26 for pipelines and hosting. Of the 2,008 human minutes, 281 are estimates. The example holds that effort fixed when you change the number of correct deliveries.</p>
        <p>Keeping unresolved work in the numerator makes its cost visible. Compare teams using the same types of changes, cost rules and observation window.</p>
      </details>
    </section>
  );
}

export default function MeasurementLab() {
  return (
    <div className="measure-lab">
      <p className="eyebrow">Worked examples · Illustrative data</p>
      <h2>From one attempt to a release</h2>
      <a className="arrow-link mt-4" href="#rework">When an agent sends work back ↓</a>
      <Accuracy />
      <Reliability />
      <AgentReturns />
      <DeliveryCost />
      <a className="arrow-link" href="https://foxtrail.tech/sample-report">View a Foxtrail sample report ↗</a>
    </div>
  );
}
