import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check, FileText } from "lucide-react";
import ServicesExplorer from "@/components/ServicesExplorer";
import { services, serviceBySlug, type Service } from "@/lib/services";
import "./services.css";

const examples = {
  "ai-sdlc": {
    title: "Planning an AI pilot",
    bring: ["A task the team does often", "Similar changes to compare it with", "Someone who can review the results"],
    document: "Pilot brief",
    subject: "Bug fixes in checkout",
    notes: [
      ["Task", "Have an agent write a test for a missing receipt."],
      ["Baseline", "Compare time and rework on similar fixes without AI."],
      ["Decision", "If review takes longer, try a smaller task before expanding."],
    ],
  },
  "software-architecture": {
    title: "Planning a first release",
    bring: ["Who will use the first version", "A sketch of the main task", "Any systems it needs to work with"],
    document: "Release plan",
    subject: "A room planner",
    notes: [
      ["First release", "Draw a kitchen and place the cabinets."],
      ["Risk", "A cabinet moves in the plan but stays in the old spot in 3D."],
      ["Test", "Move the cabinet once. Check both views."],
    ],
  },
  "ai-training": {
    title: "Planning a workshop",
    bring: ["The roles of the people joining", "A code change with private details removed", "Your team’s rules for merging code"],
    document: "Review exercise",
    subject: "A retry limit",
    notes: [
      ["Rule", "Stop after three failed attempts."],
      ["Challenge", "Write a test that would catch a fourth attempt."],
      ["Review", "Run it against both versions and explain which change you’d merge."],
    ],
  },
};

function Preparation({ service }: { service: Service }) {
  const example = examples[service.slug];
  const [checked, setChecked] = useState<string[]>([]);
  const count = example.bring.filter(item => checked.includes(item)).length;
  return (
    <>
      <section className="preparation" aria-label={example.title}>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base">{example.title}</h3>
          <span className="font-mono text-sm" role="status">{count} of {example.bring.length} ready</span>
        </div>
        <div className="prep-track"><span style={{ transform: `scaleX(${count / example.bring.length})` }} /></div>
        {example.bring.map(item => (
          <label key={item}>
            <input type="checkbox" checked={checked.includes(item)}
              onChange={event => setChecked(event.target.checked ? [...checked, item] : checked.filter(value => value !== item))} />
            <span><Check size={16} /></span>{item}
          </label>
        ))}
      </section>
      <details className="sample-document disclosure" key={service.slug}>
        <summary><span className="flex items-center gap-2"><FileText size={18} />{example.document} · Example</span></summary>
        <h3>{example.subject}</h3>
        <dl className="mt-4 grid gap-3">
          {example.notes.map(([label, body]) => (
            <div key={label}>
              <dt className="text-sm font-semibold">{label}</dt>
              <dd className="text-muted-foreground">{body}</dd>
            </div>
          ))}
        </dl>
      </details>
    </>
  );
}

export default function ServicesIndex() {
  const [params, setParams] = useSearchParams();
  const service = services.find(s => s.slug === params.get("service")) ?? serviceBySlug("ai-sdlc");
  return (
    <ServicesExplorer service={service} select={s => setParams({ service: s.slug }, { replace: true })}>
      <Preparation service={service} />
    </ServicesExplorer>
  );
}
