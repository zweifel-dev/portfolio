import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { featuredGuide, type Service } from "@/lib/services";
import { methodPath } from "@/lib/guides";
import Scene from "./Scene";
import ServiceExample from "./ServiceExample";
import ServiceScene from "./ServiceScenes";

const cases = {
  "ai-sdlc": {
    sample: "Delivery outcomes", exercise: "Set an agent’s permissions",
    story: "We pick one task with your team and compare similar work with and without AI.",
    outcome: "A pilot report on delivery time, cost and rework.",
  },
  "software-architecture": {
    sample: "Vulpen Design · One kitchen, two views", exercise: "Try the Midnight Alibi prototype",
    story: "We build the first version around one thing your customers need to do.",
    outcome: "A working release, the source code and a walkthrough for your engineers.",
  },
  "ai-training": {
    sample: "Three failures should stop the job", exercise: "Review a discount rule",
    story: "Your team reviews an AI edit, writes a test and decides whether to merge.",
    outcome: "Review rules your team can use on its next pull request.",
  },
};

function Drawing({ service }: { service: Service }) {
  const pilot = service.slug === "ai-sdlc";
  return (
    <div className="draft" data-drawing={service.slug} aria-hidden="true">
      {service.slug !== "software-architecture" && (
        <svg viewBox="0 0 1500 880" preserveAspectRatio="xMidYMid slice" fill="none">
          {pilot ? (
            <g stroke="currentColor">
              {Array.from({ length: 29 }, (_, i) => (
                <path key={i} d={`M-50 ${815 + i*4} C420 ${570 + i*16} 470 1120 870 ${430 + i*3} S1200 ${-90 + i*27} 1630 ${160 + i*7}`}
                  strokeWidth={i === 14 ? 4 : 1.1} stroke={i === 14 ? "#c28208" : undefined} />
              ))}
              {[85, 155, 225, 295].map((r, i) => (
                <circle key={r} cx="1440" cy="655" r={r} strokeDasharray={i % 2 ? "2 6" : "none"} />
              ))}
              <path d="M1390 716h50v-88h50M1440 655v175" />
              <circle cx="1440" cy="655" r="7" fill="#dda617" />
            </g>
          ) : (
            <g transform="rotate(-11 850 480)" fontFamily="monospace">
              {["-  stop = failures >= 3", "+  stop = failures > 3", "   if stop:", "       break", "   retry()"].map((line, i) =>
                <text x="650" y={170 + i*126} fontSize="65" key={line} fill="currentColor" xmlSpace="preserve">{line}</text>)}
              <path d="M1260 277c9-70 172-60 158-2s-192 70-167 0m170 38q87 27 65 168l-12-20m12 20 18-21"
                stroke="#ba5800" strokeWidth="6" />
              <path d="M-110 635h510m-510 65h710m-610 65h340m-470 65h620" stroke="currentColor" strokeWidth="18" strokeDasharray="120 32 16 16 64 24" />
            </g>
          )}
        </svg>
      )}
    </div>
  );
}

export default function ServicesExplorer({ service, index }: { service: Service; index: number }) {
  const example = cases[service.slug];
  const guide = featuredGuide(service);
  return (
    <section className="practice-chapter" id={service.slug} tabIndex={-1} aria-labelledby={`title-${service.slug}`}>
      <Scene className="chapter-scene">
        <Drawing service={service} />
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
