import { CodeBlock } from "@/components/clever-fox/code-block";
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

// One illustrative checkout change connects setup, specification, verification and delivery.
const setup = ["CODEOWNERS", "AGENTS.md", "docs/checkout.md", "tests/test_receipt.py", "issues · read only", "ci/checkout.yml"];
const task = {
  event: "A customer pays with store credit and gets no receipt.",
  input: "Sample order, payment status and receipt tests.",
  execution: "Change the receipt trigger. Leave payment handling alone.",
  output: "A patch and a test for an order paid entirely with credit.",
  validation: "One receipt per paid order. None for unpaid orders.",
  transition: "Send the passing change to its owner. Stop on a duplicate receipt.",
};
const trail = [
  "Support ticket · No email after checkout",
  "Rule · One receipt for every paid order",
  "Code · Only card charges trigger receipts",
  "Plan · Use the order’s paid status",
  "Risk · A repeated payment event could send two emails",
  "Patch · Send once when the balance reaches zero",
  "Tests · Credit, card and duplicate events pass",
  "Owner · Adds a mixed-payment case",
  "Merge · Required checks pass",
  "Rollout · Enable the change for a small group",
  "Monitor · Compare paid orders with unique receipts",
  "Follow-up · Keep the mixed-payment test in CI",
];

function Prediction({ step }: { step: string }) {
  const observed = step === "predict" ? "Pending" : step === "run" ? "Test started" : "0 sent";
  return (
    <div className="trial-result">
      <span>Expected<b>1 receipt</b></span>
      <span>Observed<b>{observed}</b></span>
    </div>
  );
}

const guides: Record<MethodSlug, { label: string; steps?: Step[] }> = {
  "": { label: "Agent autonomy" },
  foundation: {
    label: "Setup",
    steps: method.foundation.map((x,i) => ({
      name: x.name, details: [["In place", x.tagline], ["Example repository", <CodeBlock className="sample-tree"
        language="Repository" label="Example repository paths" code={setup.slice(0, i + 1).join("\n")} highlightLines={[i + 1]} />], ["Owner", x.suggestedOwner]],
    })),
  },
  "stage-contract": {
    label: "One stage",
    steps: method.contract.map(x => ({
      name: x.name, details: [["Contract field", x.summary], ["Receipt task", task[x.key]]],
    })),
  },
  prove: {
    label: "Agent reasoning",
    steps: method.prove.map(x => ({
      name: x.name, marker: x.name[0], details: [["Action", proveActions[x.key]], ["Store credit test", <Prediction step={x.key} />], ["Watch for", x.failureMode.split(":")[0]]],
    })),
  },
  lifecycle: {
    label: "Delivery stages",
    steps: method.lifecycle.map(x => ({
      name: x.shortName, details: [["Work", x.summary], ["Receipt example", trail[x.n - 1]], ["Ready when", x.contract.validation]],
    })),
  },
  controls: {
    label: "Approval classes",
    steps: method.approvals.map(x => ({
      name: approvalExamples[x.id].action, marker: x.id,
      details: [["Decision", approvalExamples[x.id].decision], ["Permission", approvalExamples[x.id].reason], ["Other examples", x.examples.slice(-2).join(" · ")]],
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
