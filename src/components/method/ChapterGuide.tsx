import StepMap, { type Step } from "@/components/StepMap";
import { method } from "@/content/method/data";
import type { MethodSlug } from "@/lib/method";
import MaturityList from "./MaturityList";

const proveActions = {
  predict: "Hypothesis and success criteria",
  run: "One bounded test",
  observe: "Raw results and errors",
  validate: "Evidence against the prediction",
  evolve: "Refine, repeat or escalate",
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
      name: x.name, marker: x.id, details: [["Example", x.examples[0]], ["Permission", x.authorization]],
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
  return (
    <section>
      <h2 className="sr-only">{label}</h2>
      {steps ? <StepMap label={label} steps={steps} /> : <MaturityList />}
    </section>
  );
}
