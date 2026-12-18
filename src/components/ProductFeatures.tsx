import "./product-features.css";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, FileCode2, History, SquareTerminal } from "lucide-react";
import type { Project } from "@/lib/projects";

const questions = [
  {
    icon: FileCode2, label: "Code", question: "Where do we send a receipt?",
    source: "checkout / receipts.py", answer: "send_receipt() runs when an order is marked paid.",
  },
  {
    icon: BookOpen, label: "Glossary", question: "What counts as paid?",
    source: "Team glossary / Paid", answer: "The balance is zero. A customer can pay entirely with store credit.",
  },
  {
    icon: History, label: "Decisions", question: "Why did we stop waiting for a card charge?",
    source: "Decision / Receipt timing", answer: "Orders paid with store credit never trigger a card charge. Those customers missed their receipts.",
  },
];

function AssistantExample({ project }: { project: Project }) {
  const [index, select] = useState(0);
  const current = questions[index];
  return (
    <div className="gallery-feature">
      <div>
        <span className="feature-label">Coding assistants</span>
        <h3>Code, terms and decisions</h3>
        <p>Tracing a missing receipt through checkout.</p>
        <a href={project.support.help}>Read the docs <ArrowUpRight size={16} /></a>
      </div>
      <div className="assistant-example">
        <p className="flex items-center gap-2 text-xs"><SquareTerminal size={18} /> Sample conversation · Checkout</p>
        <div aria-live="polite">
          <div key={index} className="panel-in">
            <strong>{current.question}</strong>
            <p>{current.answer}</p>
            <code>{current.source}</code>
          </div>
        </div>
        <div role="group" aria-label="Ask about the checkout example" className="flex flex-wrap gap-1">
          {questions.map(({ icon: Icon, label }, i) => (
            <button key={label} type="button" onClick={() => select(i)} data-preview={label} aria-pressed={index === i}>
              <Icon size={16} />{label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function PuzzleBook() {
  return (
    <div className="gallery-feature">
      <div>
        <span className="feature-label">Paperback &amp; hardcover</span>
        <h3>80 cases on paper</h3>
        <p>Twenty puzzles per level, with solutions in the back.</p>
        <a href="/midnight-alibi/#book">Find the book <ArrowRight size={16} /></a>
      </div>
      <a className="book-art" href="/midnight-alibi/#book" aria-label="See the print editions of Midnight Alibi">
        <img loading="lazy" src="/midnight-alibi/assets/book-cover.webp" alt="Midnight Alibi puzzle book" width="480" height="722" />
      </a>
    </div>
  );
}

function FloorArea() {
  const [width, resize] = useState(14);
  const depth = 12;
  const scale = 9;
  return (
    <div className="gallery-feature">
      <div>
        <span className="feature-label">Sample floor plan</span>
        <h3>Floor area</h3>
        <p>Drag to resize the room.</p>
      </div>
      <div className="floor-area">
        <svg aria-hidden="true" viewBox="0 0 320 144" fill="none">
          <defs>
            <pattern id="floorboards" width="30" height="12" patternUnits="userSpaceOnUse" x="24" y="27">
              <path d="M0 0H30M0 6H30M0 0V6M15 6V12" stroke="currentColor" opacity=".4" />
            </pattern>
          </defs>
          <g transform="translate(24 27)">
            <rect width={width * scale} height={depth * scale} fill="url(#floorboards)" />
            <path d={`M38 108H${width * scale}V0H0V108H10`} stroke="currentColor" strokeWidth="3" />
            <path d="M10 108V80Q38 80 38 108" stroke="currentColor" />
            <path d={`M0 -5v-6m0 3h${width * scale}m0 -3v6`} stroke="var(--spot)" />
            <text x={width * scale / 2} y="-13">{width} ft</text>
            <text transform="translate(-7 54) rotate(-90)">{depth} ft</text>
          </g>
        </svg>
        <output htmlFor="room-width">{width * depth} <span>sq ft</span></output>
        <label htmlFor="room-width" className="flex items-center gap-4 text-sm">
          Width
          <input id="room-width" type="range" min={8} max={20} value={width} aria-valuetext={`${width} feet`}
            onChange={event => resize(event.target.valueAsNumber)} />
          <span className="shrink-0 tabular-nums">{width} ft</span>
        </label>
      </div>
    </div>
  );
}

export default function ProductFeatures({ project }: { project: Project }) {
  if (project.slug === "foxtrail") return <AssistantExample project={project} />;
  if (project.slug === "midnight-alibi") return <PuzzleBook />;
  return <FloorArea />;
}
