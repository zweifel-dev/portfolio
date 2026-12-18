import { useState } from "react";
import Choice from "@/components/Choice";
import ServiceLayout from "@/components/ServiceLayout";
import { serviceBySlug } from "@/lib/services";

const labs = [
  {
    name: "L1 · Verify", title: "Can you trust the checks?",
    tasks: ["Run the build, tests and security scans", "Read CI evidence and branch rules", "Write a test that catches the faulty change"],
    outcome: "A repeatable check in your repository",
  },
  {
    name: "L2 · Review", title: "Does the change meet the spec?",
    tasks: ["Write repository instructions for an agent", "Choose a model and plan a small task", "Review the diff, tests and evidence together"],
    outcome: "A reviewed change and a reusable checklist",
  },
  {
    name: "L3 · Delegate", title: "When should the agent stop?",
    tasks: ["Define allowed actions and approval rules", "Set retry limits, timeouts and escalation paths", "Run the PROVE loop on a bounded task"],
    outcome: "An approved task with explicit stop conditions",
  },
];

export default function AiTraining() {
  const [index, select] = useState(0);
  const lab = labs[index];
  return (
    <ServiceLayout service={serviceBySlug("ai-training")}>
      <section className="page-container page-section grid items-start gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
        <div>
          <p className="eyebrow mb-3">Learning path</p>
          <h2>Three levels of practice</h2>
          <p className="mt-4 text-muted-foreground">Developers write tests. Tech leads review the changes. Managers decide which tasks to delegate.</p>
          <details className="disclosure mt-6 border-y text-sm">
            <summary>Inside the training lab</summary>
            <ul className="list-disc space-y-2 pb-5 pl-5 text-muted-foreground">
              <li>Eight guided notebooks and eight experiments</li>
              <li>Three agents for research, email and Q&amp;A</li>
              <li>LangGraph, CrewAI, Strands and OpenAI Agents SDK comparisons</li>
              <li>Local models and retrieval with Ollama, vLLM and Qdrant</li>
            </ul>
          </details>
        </div>
        <div className="surface-card p-4 sm:p-7">
          <Choice label="Learning path" items={labs.map(l => l.name)} current={index} onChange={select} />
          <div aria-live="polite">
            <div className="panel-in mt-6" key={lab.name}>
              <h3>{lab.title}</h3>
              <ol className="my-5 space-y-3">
                {lab.tasks.map((task, i) => <li key={task} className="flex gap-4 text-sm"><span className="font-mono text-accent-ink">0{i + 1}</span>{task}</li>)}
              </ol>
              <p className="border-t pt-4 font-medium">{lab.outcome}</p>
            </div>
          </div>
        </div>
      </section>
    </ServiceLayout>
  );
}
