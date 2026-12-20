import { useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, ChartNoAxesColumn, GitPullRequest, ScanSearch, SquareTerminal } from "lucide-react";
import { FluxLines } from "@/components/clever-fox/flux-lines";
import { Tabs } from "@/components/clever-fox/tabs";
import { RippleButton } from "@/components/clever-fox/ripple-button";
import { HoverButton } from "@/components/clever-fox/hover-button";
import { DisclosurePanel } from "@/components/clever-fox/disclosure-panel";
import { SegmentedControl } from "@/components/clever-fox/segmented-control";
import { NumberTicker } from "@/components/clever-fox/number-ticker";
import { CodeBlock } from "@/components/clever-fox/code-block";
import FoxtrailArtwork from "@/components/FoxtrailArtwork";
import StepPanel, { StepLabel } from "@/components/StepPanel";
import { metrics, changes, traceLabels } from "@/lib/foxtrail";
import type { Project } from "@/lib/projects";
import "./foxtrail.css";

const reportURL = "https://foxtrail.tech/sample-report";
const questions = [
  {
    label: "Code",
    question: "Where do we send a receipt?",
    source: "checkout / receipts.py",
    answer: "send_receipt() runs when an order is marked paid.",
  },
  {
    label: "Glossary",
    question: "What counts as paid?",
    source: "Team glossary / Paid",
    answer: "The balance is zero. A customer can pay entirely with store credit.",
  },
  {
    label: "Decisions",
    question: "Why did we stop waiting for a card charge?",
    source: "Decision / Receipt timing",
    answer: "Orders paid with store credit never trigger a card charge. Those customers missed their receipts.",
  },
];

function ExternalLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a className={className} href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </a>
  );
}

function Comparison() {
  const [metric, select] = useState(metrics[0].name);
  const m = metrics.find((x) => x.name === metric) ?? metrics[0];
  const [amount, ...unit] = m.result.split(" ");
  const value = parseFloat(amount);
  const scale = m.max || Math.max(...m.values);
  return (
    <>
      <SegmentedControl
        label="Delivery metric"
        name="foxtrail-metric"
        options={metrics.map((row) => ({ value: row.name, label: row.name }))}
        value={metric}
        onChange={select}
      />
      <div aria-live="polite" aria-atomic="true" className="ft-result">
        <p key={metric} className="ft-appear">
          {m.label}
        </p>
        <div className="ft-score">
          <NumberTicker value={value} precision={1} startValue={value} duration={440} whenVisible={false} />
          <span key={metric} className="value-change">
            {amount.endsWith("%") ? "% " : ""}
            {unit.join(" ")}
          </span>
        </div>
        {["With AI", "Without AI"].map((label, i) => (
          <div className="ft-lane" key={label}>
            <div>
              {label}
              <b key={metric} className="value-change">{m.format(m.values[i])}</b>
            </div>
            <div className="ft-track">
              <i style={{ width: (100 * m.values[i]) / scale + "%" }} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
function Trace() {
  const [index, select] = useState(0);
  const current = changes[index];
  const next = (index + 1) % changes.length;
  return (
    <div className="ft-trace">
      <div
        className="ft-stops"
        role="group"
        aria-label="Stages of a change"
        style={{ "--position": (index / (changes.length - 1)) * 100 + "%" } as CSSProperties}
      >
        {changes.map(({ label, icon: Icon }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === index}
            data-through={i <= index}
            onClick={() => select(i)}
          >
            <span>
              <Icon size={18} />
            </span>
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <StepPanel step={index}>
          <strong>{current.title}</strong>
          <p>{current.detail}</p>
        </StepPanel>
      </div>
      <HoverButton indicator="chevron" className="ft-advance" onClick={() => select(next)}>
        <StepLabel labels={traceLabels} index={next} />
      </HoverButton>
    </div>
  );
}
function Metrics() {
  const [trace, setTrace] = useState(false);
  const [report, setReport] = useState(false);
  return (
    <section id="foxtrail-demo" className="ft-block ft-metrics" aria-labelledby="delivery-title">
      <div className="ft-caption">
        <h2 id="delivery-title">Delivery metrics</h2>
        <p>Compare similar changes with and without AI.</p>
      </div>
      <DisclosurePanel
        ref={(button: HTMLButtonElement | null) => {
          if (button) button.dataset.preview = "foxtrail-report";
        }}
        className="ft-report"
        open={report}
        onOpenChange={setReport}
        label={
          <>
            <ScanSearch size={18} />
            {report ? "Hide report preview" : "Preview sample report"}
          </>
        }
      >
        <ExternalLink className="folio-report" href={reportURL}>
          <img
            loading="lazy"
            alt="Foxtrail delivery overview"
            src="/brand/dashboard.webp"
            width="1280"
            height="816"
          />
          <span>
            Open sample report <ArrowUpRight size={15} />
          </span>
        </ExternalLink>
      </DisclosurePanel>
      <div className="ft-card ft-demo">
        <div className="ft-strip">
          <span>
            <i />
            Sample data
          </span>
          <RippleButton
            className="ft-change"
            emphasis="quiet"
            data-preview="trace"
            onClick={() => setTrace(!trace)}
            aria-pressed={trace}
          >
            {trace ? (
              <>
                <ChartNoAxesColumn size={15} />
                Compare deliveries
              </>
            ) : (
              <>
                <GitPullRequest size={15} />
                Trace a change
              </>
            )}
          </RippleButton>
        </div>
        <div className="ft-slot">
          <div aria-hidden={trace} {...(trace && { inert: "" })}>
            <Comparison />
          </div>
          <div aria-hidden={!trace} {...(!trace && { inert: "" })}>
            <Trace />
          </div>
        </div>
      </div>
    </section>
  );
}
function Checkout({ docs }: { docs: string }) {
  return (
    <section id="foxtrail-feature" aria-label="Foxtrail example" className="ft-block ft-assistant">
      <div className="ft-caption">
        <span className="ft-kicker">Coding assistants</span>
        <h2>Code, terms and decisions</h2>
        <p>Tracing a missing receipt through checkout.</p>
        <ExternalLink className="ft-textlink" href={docs}>
          Read the docs <ArrowUpRight size={16} />
        </ExternalLink>
      </div>
      <div className="ft-card ft-chat">
        <div className="ft-strip">
          <span>
            <SquareTerminal size={17} />
            Sample conversation · Checkout
          </span>
        </div>
        <Tabs
          ref={(tabs: HTMLDivElement | null) => {
            tabs?.querySelectorAll<HTMLButtonElement>('[role="tab"]').forEach((tab, i) => {
              tab.dataset.preview = "checkout-" + questions[i].label;
            });
          }}
          label="Checkout example"
          defaultValue="Code"
          items={questions.map((q) => ({
            value: q.label,
            label: q.label,
            panel: (
              <div className="ft-answer">
                <strong>{q.question}</strong>
                <p>{q.answer}</p>
                {q.label === "Code" ? (
                  <CodeBlock label="Receipt function call" language={q.source} code="send_receipt()" />
                ) : (
                  <span className="ft-source">{q.source}</span>
                )}
              </div>
            ),
          }))}
        />
      </div>
    </section>
  );
}

export default function Foxtrail({ project }: { project: Project }) {
  return (
    <article
      id={project.slug}
      data-product={project.colors}
      data-label={project.name}
      data-tone={project.colors}
      aria-labelledby="foxtrail-title"
    >
      <div className="ft-page">
        <section className="ft-hero" aria-labelledby="foxtrail-title">
          <FluxLines aria-hidden="true" className="ft-lines" interactive={false} speed={0.16} />
          <div className="ft-title">
            <div className="ft-kicker">
              <img width="24" height="24" src={project.art.image} alt="" />
              {project.category}
            </div>
            <h1 id="foxtrail-title">{project.name}</h1>
            <p>Delivery time, cost and success rates</p>
          </div>
          <FoxtrailArtwork />
          <div className="ft-actions">
            <ExternalLink className="ft-open spot-action" href={project.primaryAction.href}>
              {project.primaryAction.label} <ArrowUpRight size={16} />
            </ExternalLink>
            <ExternalLink href={reportURL}>
              Sample report <ArrowUpRight size={15} />
            </ExternalLink>
          </div>
        </section>

        <Metrics />
        <Checkout docs={project.support.help} />
        <div id="foxtrail-about" className="ft-bottom">
          <div className="ft-kicker">{project.platforms.join(" · ")}</div>
          <ul>
            {project.built.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
