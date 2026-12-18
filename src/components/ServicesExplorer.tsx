import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { motion } from "motion/react";
import { featuredGuide, services, type Service } from "@/lib/services";
import { methodPath } from "@/lib/guides";
import Scene from "./Scene";
import ServiceArt from "./ServiceArt";
import ServiceExample from "./ServiceExample";
import ServiceScene from "./ServiceScenes";

const cases = {
  "ai-sdlc": { sample: "Delivery outcomes", exercise: "Agent permissions", work: "Compare one team’s delivery time and cost with and without AI." },
  "software-architecture": { sample: "Vulpen Design", exercise: "Midnight Alibi prototype", work: "From a working prototype to the first release." },
  "ai-training": { sample: "The retry limit", exercise: "Review a discount rule", work: "Code review labs for developers and team leads." },
};
const tabs = ["Example", "Exercise", "Plan", "Checklist"];

function DeskDrawing({ service }: { service: Service }) {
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

export default function ServicesExplorer({ service, select, children }: {
  service: Service; select: (service: Service) => void; children: ReactNode;
}) {
  const [page, turn] = useState(0);
  const example = cases[service.slug];
  const guide = featuredGuide(service);
  const titles = [example.sample, example.exercise, service.planLabel, "What to bring"];
  return (
    <Scene className="work-desk">
      <DeskDrawing key={service.slug} service={service} />
      <div className="page-container desk-layout">
        <div className="desk-index">
          <h1>Consulting <em>&amp;</em> <span>training</span></h1>
          <div role="group" aria-label="Consulting and training" className="service-options">
            {services.map(s => (
              <div className="service-row" key={s.slug} data-active={s === service}>
                <button type="button" data-preview={s.slug} onClick={() => { select(s); turn(0); }} aria-controls="work-file" aria-pressed={s === service}>
                  <ServiceArt slug={s.slug} />
                  <span>{s.shortName}<small>{s.audience}</small></span>
                  {s === service && <motion.span className="service-line" layoutId="service-line" transition={{ type: "spring", stiffness: 300, damping: 29 }} />}
                </button>
                <Link to={s.path} aria-label={s.name}><ArrowUpRight size={20} /></Link>
              </div>
            ))}
          </div>
          <div className="desk-action scene-in" key={service.slug}>
            <p>{example.work}</p>
            <Link className="arrow-link" to={service.path}>{service.detailLabel}<ArrowRight /></Link>
          </div>
        </div>

        <section id="work-file" aria-label={service.shortName}>
          <div className="file-tabs" role="group" aria-label="Explore this service">
            {tabs.map((tab,i) => (
              <button key={tab} type="button" data-preview={tab} aria-pressed={page === i}
                aria-controls="file-page" onClick={() => turn(i)}>{tab}</button>
            ))}
          </div>
          <div id="file-page" className="file-page" data-sheet={page}>
            <div className="file-heading">
              <h2 aria-live="polite">{titles[page]}</h2>
              <span aria-hidden="true">0{page + 1} / 04</span>
            </div>
            <div className="sheet-body" key={service.slug + page}>
              {page === 0 && <ServiceScene service={service} />}
              {page === 1 && <div id="example"><ServiceExample service={service} preview /></div>}
              {page === 2 && <ol className="file-steps">{service.steps.map(([title, detail], i) => (
                <li key={title}><span>0{i + 1}</span><div><strong>{title}</strong><p>{detail}</p></div></li>
              ))}</ol>}
            </div>
            {children}
            <div className="file-edges">
              <button type="button" disabled={!page} onClick={() => turn(page - 1)} aria-label="Previous page"><ArrowLeft size={19} /></button>
              {page < tabs.length - 1
                ? <button type="button" onClick={() => turn(page + 1)}>{titles[page + 1]} <ArrowRight size={18} /></button>
                : <button type="button" onClick={() => turn(0)}>Back to example <ArrowRight size={18} /></button>}
            </div>
          </div>
          <Link className="desk-guide" to={methodPath(guide.slug)}><BookOpen size={17} />{guide.title}<ArrowUpRight size={16} /></Link>
        </section>
        <div className="desk-contact">
          <Link className="arrow-link" to="/guides">AI guides <ArrowRight /></Link>
          <Link to={`/contact?topic=${service.cta.topic}`}>{service.cta.label} <ArrowUpRight size={16} /></Link>
        </div>
      </div>
    </Scene>
  );
}
