import Link from "@/components/PageLink";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { featuredGuide, type Service } from "@/lib/services";
import { methodPath } from "@/lib/guides";
import ServiceDrawing from "./ServiceDrawing";
import Scene from "./Scene";
import ServiceExample from "./ServiceExample";
import ServiceScene from "./ServiceScenes";

const cases = {
  "ai-sdlc": {
    sample: "Delivery outcomes", exercise: "Set an agent’s permissions",
    story: "Pick a task. Compare time, cost and rework with and without AI.",
    outcome: "A pilot report on delivery time, cost and rework.",
  },
  "software-architecture": {
    sample: "Vulpen Design · One kitchen, two views", exercise: "Try the Midnight Alibi prototype",
    story: "One kitchen, drawn once. Switch from the plan to the finished room.",
    outcome: "A working release, the source code and a walkthrough for your engineers.",
  },
  "ai-training": {
    sample: "Workflow reliability · Sample data", exercise: "Try a first-pass accuracy example",
    story: "Change the pass rate to see how many tasks make it through the whole workflow.",
    outcome: "Use new tasks for each run so earlier attempts don’t give the answer away.",
  },
};

export default function ServicesExplorer({ service, index }: { service: Service; index: number }) {
  const example = cases[service.slug];
  const guide = featuredGuide(service);
  return (
    <section className="practice-chapter" data-service={service.slug} data-tone={index === 1 ? "vd" : "paper"} data-label={service.shortName} id={service.slug} tabIndex={-1} aria-labelledby={`title-${service.slug}`}>
      <Scene className="chapter-scene">
        <ServiceDrawing service={service} />
        <div className="page-container chapter-flow">
          <div className="practice-copy">
            <p className="practice-kicker">0{index + 1} &nbsp; / &nbsp; {service.audience}</p>
            <h2 id={`title-${service.slug}`}>{service.shortName}</h2>
            <p>{example.story}</p>
            <div className="practice-links">
              <Link className="arrow-link" to={service.path}>{service.detailLabel} <ArrowRight /></Link>
              <Link to={`/contact?topic=${service.cta.topic}`}>{service.cta.label} <ArrowUpRight size={17} /></Link>
            </div>
          </div>
          <figure className="practice-demo">
            <figcaption>{example.sample}</figcaption>
            <ServiceScene service={service} />
          </figure>
          <div className="practice-more">
            <details className="disclosure">
              <summary>{service.planLabel}</summary>
              <ol>{service.steps.map(([title, detail]) => (
                <li key={title}><strong>{title}</strong> {detail}</li>
              ))}</ol>
              <p>{example.outcome}</p>
            </details>
            <details className="disclosure">
              <summary>{example.exercise}</summary>
              <ServiceExample service={service} preview />
            </details>
            <Link to={methodPath(guide.slug)}><BookOpen size={18} />{guide.title}<ArrowUpRight size={17} /></Link>
          </div>
        </div>
      </Scene>
    </section>
  );
}
