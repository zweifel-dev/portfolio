import StepMap, { type Step } from "@/components/StepMap";
import { method } from "@/content/method/data";
import type { MethodSlug } from "@/lib/method";
import MaturityList from "./MaturityList";

const guides: Record<MethodSlug, { question: string; steps?: Step[] }> = {
  "": { question: "What can your team delegate?" },
  foundation: {
    question: "What does an agent need before it starts?",
    steps: method.foundation.map(x => ({
      name: x.name, details: [["In place", x.tagline], ["Owner", x.suggestedOwner], ["Examples", x.examples.join(" · ")]],
    })),
  },
  "stage-contract": {
    question: "How does a task move through implementation?",
    steps: method.contract.map(x => ({
      name: x.name, details: [["Contract field", x.summary], ["In practice", x.implementationExample]],
    })),
  },
  prove: {
    question: "How does an agent test an assumption?",
    steps: method.prove.map(x => ({
      name: x.name, marker: x.name[0], details: [["Action", x.what], ["Watch for", x.failureMode]],
    })),
  },
  lifecycle: {
    question: "What moves a requirement to production?",
    steps: method.lifecycle.map(x => ({
      name: x.shortName, details: [["Work", x.summary], ["Output", x.output], ["Ready when", x.contract.validation]],
    })),
  },
  controls: {
    question: "Which actions need approval?",
    steps: method.approvals.map(x => ({
      name: x.name, marker: x.id, details: [["Example", x.examples[0]], ["Permission", x.authorization]],
    })),
  },
  measurement: {
    question: "How do you know delivery improved?",
    steps: method.scorecard.map(x => ({
      name: x.name, details: [["Track", x.measures.join(" · ")], ["Ask", x.interpretation]],
    })),
  },
};

export default function ChapterGuide({ slug }: { slug: MethodSlug }) {
  const { question, steps } = guides[slug];
  return (
    <section>
      <h2 className="mb-5 text-2xl sm:text-3xl">{question}</h2>
      {steps ? <StepMap label={question} steps={steps} /> : <MaturityList />}
    </section>
  );
}
