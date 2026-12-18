import { useSearchParams } from "react-router-dom";
import { approvalExamples } from "@/lib/approvalExamples";
import StepMap, { type Step } from "@/components/StepMap";
import { method } from "@/content/method/data";
import type { MethodSlug } from "@/lib/method";
import MaturityList from "./MaturityList";

const proveActions = {
  predict: "Describe what the test should show",
  run: "Run one test",
  observe: "Record what happened, including errors",
  validate: "Compare the result with the prediction",
  evolve: "Decide whether to retry or ask for help",
};

const guides: Record<MethodSlug, { label: string; steps?: Step[] }> = {
  "": { label: "Agent autonomy" },
  foundation: {
    label: "Setup",
    steps: method.foundation.map(x => ({
      name: x.name, details: [["In place", x.tagline], ["Owner", x.suggestedOwner], ["Example", x.examples[0]]],
    })),
  },
  "stage-contract": {
    label: "One stage",
    steps: method.contract.map(x => ({
      name: x.name, details: [["Contract field", x.summary], ["In practice", x.implementationExample]],
    })),
  },
  prove: {
    label: "Agent reasoning",
    steps: method.prove.map(x => ({
      name: x.name, marker: x.name[0], details: [["Action", proveActions[x.key]], ["Watch for", x.failureMode.split(":")[0]]],
    })),
  },
  lifecycle: {
    label: "Delivery stages",
    steps: method.lifecycle.map(x => ({
      name: x.shortName, details: [["Work", x.summary], ["Output", x.output], ["Ready when", x.contract.validation]],
    })),
  },
  controls: {
    label: "Approval classes",
    steps: method.approvals.map(x => ({
      name: approvalExamples[x.id].action, marker: x.id,
      details: [["Permission", approvalExamples[x.id].reason], ["Other examples", x.examples.slice(-2).join(" · ")]],
    })),
  },
  measurement: {
    label: "Scorecard",
    steps: method.scorecard.map(x => ({
      name: x.name, details: [["Track", x.measures[0]], ["Ask", x.interpretation]],
    })),
  },
};

export default function ChapterGuide({ slug }: { slug: MethodSlug }) {
  const { label, steps } = guides[slug];
  const [params] = useSearchParams();
  const startAt = slug === "controls" ? Math.max(0, steps.findIndex(step => step.marker === params.get("action"))) : 0;
  return (
    <section>
      <h2 className="sr-only">{label}</h2>
      {steps ? <StepMap key={startAt} label={label} steps={steps} startAt={startAt} /> : <MaturityList />}
    </section>
  );
}
