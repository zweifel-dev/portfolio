import { useInView } from "motion/react";
import RoomModel from "@/components/RoomModel";
import Scene from "@/components/Scene";
import GuideArt from "@/components/GuideArt";
import { useEffect, useRef, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import Link from "@/components/PageLink";
import { ArrowRight, ArrowUpRight, ClipboardList, FileCode2, GitBranch, TestTubeDiagonal, ChartNoAxesCombined, Timer } from "lucide-react";
import Choice from "@/components/Choice";
import ServiceArt from "@/components/ServiceArt";
import ProductCarousel from "@/components/ProductCarousel";
import ProductFeatures from "@/components/ProductFeatures";
import { activeProjects, foxDeliveryArt, productPath, type Project } from "@/lib/projects";
import { services } from "@/lib/services";
import { guideBySlug, guides, methodPath } from "@/lib/guides";
import "./guides.css";
import "./home.css";

// The two business workflows in Foxtrail's public Agent performance example.
const results = [
  { name: "Succeeded", invoices: 1100, support: 700, color: "var(--ft-pine)" },
  { name: "Escalated", invoices: 75, support: 80, color: "var(--spot)" },
  { name: "Failed", invoices: 25, support: 20, color: "#ff996a" },
];
const total = results.reduce((n,r) => n + r.invoices + r.support, 0);
const number = (n: number) => n.toLocaleString("en-US");

// Twenty rings of 100 dots. Distribute each outcome evenly across the rings.
const rings = Array.from({ length: 20 }, (_, i) => {
  let offset = 0;
  return results.map(({ invoices, support }, j) => {
    const start = offset;
    offset = j === results.length - 1 ? 100 : offset + Math.floor((invoices + support + i) / 20);
    return { start, end: offset };
  });
});

function RunReport() {
  const [highlight, select] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const followScroll = window.matchMedia("(min-width: 851px) and (prefers-reduced-motion: no-preference)");
    const items = Array.from(list.current.children);
    let last = -1;
    const follow = () => {
      if (!followScroll.matches) return;
      const middle = window.innerHeight * .52;
      for (let i = 0; i < items.length; i++) {
        const box = items[i].getBoundingClientRect();
        if (box.top <= middle && box.bottom > middle) {
          if (i !== last) select(i);
          last = i;
          break;
        }
      }
    };
    follow();
    window.addEventListener("scroll", follow, { passive: true });
    return () => window.removeEventListener("scroll", follow);
  }, []);
  const current = results[highlight];
  const count = current.invoices + current.support;
  return (
    <section className="run-report" data-tone="ft" data-label="Foxtrail" data-product="ft" aria-labelledby="report-title">
      <div className="page-container report-layout">
        <div className="report-intro">
          <p className="home-caption">Foxtrail · Sample report</p>
          <h2 id="report-title">{number(total)} agent runs</h2>
          <p>Invoice routing and support requests</p>
        </div>
        <div className="run-figure" aria-hidden="true">
          <svg viewBox="-250 -250 500 500" fill="none" strokeWidth="3.4" strokeLinecap="round">
            {rings.map((arcs,i) => (
              <g key={i} transform="rotate(-90)">
                {arcs.map(({ start, end }, j) => (
                  <circle key={j} r={121 + i*6.35} pathLength="100" stroke={results[j].color}
                    strokeDasharray={".01 .99 ".repeat(end - start - 1) + ".01 100"}
                    strokeDashoffset={-start} opacity={highlight === j ? 1 : .23} />
                ))}
              </g>
            ))}
          </svg>
          <div key={highlight} className="panel-in" style={{ color: current.color }}>
            <strong>{(100 * count / total).toLocaleString("en-US")}%</strong>
            <span>{current.name}</span>
          </div>
        </div>
        <ol ref={list} className="run-results">
          {results.map((r,i) => (
            <li key={r.name}>
              <button type="button" aria-pressed={i === highlight} onClick={() => select(i)} style={{ color: r.color }}>
                <strong>{number(r.invoices + r.support)}</strong> {r.name.toLowerCase()}
                <span className="row-percent">{number((r.invoices + r.support) / total * 100)}%</span>
              </button>
              <p>{number(r.invoices)} invoice runs · {r.support} support runs</p>
            </li>
          ))}
        </ol>
        <a className="report-source" href="/brand/foxtrail-agents.webp">View the original report <ArrowUpRight size={18} /></a>
      </div>
    </section>
  );
}

function ProductCard({ project }: { project: Project }) {
  const card = useRef<HTMLAnchorElement>(null);
  const visible = useInView(card, { amount: .25 });
  const art = { ma: "book", vd: "room", ft: "report" }[project.colors];
  const caption = {
    ma: "80 mysteries in print and in the app.",
    vd: "From floor plan to furnished room.",
    ft: "Delivery time, cost and success rates.",
  }[project.colors];

  return (
    <Link ref={card} className={`studio-${art}`} data-product={project.colors} data-visible={visible}
      to={productPath(project)} aria-label={`Explore ${project.name}`}>
      <Scene className="studio-art">
        <div className="studio-visual" aria-hidden="true">
          {art === "book" && <>
            <img className="studio-manor" loading="lazy" src="/brand/manor.webp" alt="" />
            {["ada","basil"].map(name => (
              <img key={name} className="studio-suspect" loading="lazy" src={`/midnight-alibi/assets/suspects/${name}.webp`} alt="" />
            ))}
            <img className="studio-cover" loading="lazy" src="/brand/book.webp" alt="" />
          </>}
          {art === "room" && <RoomModel lazy />}
          {art === "report" && <img loading="lazy" src={foxDeliveryArt.small} alt="" />}
        </div>
        <div className="studio-caption">
          <h3>{project.name}</h3>
          <p>{caption}</p>
          <ArrowUpRight aria-hidden="true" />
        </div>
      </Scene>
    </Link>
  );
}

function MoreProducts({ project }: { project: Project }) {
  return (
    <section className="studio" data-tone="paper" data-label="Products" aria-labelledby="studio-title">
      <div className="page-container">
        <h2 id="studio-title">More from <em>Zweifel Tech</em></h2>
        <div className="studio-layout">
          {activeProjects.filter(p => p !== project).map(other => <ProductCard key={other.slug} project={other} />)}
        </div>
      </div>
    </section>
  );
}

const stages = [
  { name: "Plan", icon: ClipboardList, result: FileCode2, guide: "stage-contract", link: "Write a task", title: "One task, clear limits" },
  { name: "Build", icon: GitBranch, result: TestTubeDiagonal, guide: "prove", link: "Check the result", title: "A change you can test" },
  { name: "Measure", icon: Timer, result: ChartNoAxesCombined, guide: "measurement", link: "Measure the impact", title: "Time, cost and quality" },
] as const;

const featuredGuides = {
  ft: ["", "stage-contract", "measurement"],
  ma: ["foundation", "prove", "controls"],
  vd: ["foundation", "stage-contract", "lifecycle"],
} as const;

const examples = {
  ft: ["Define a successful delivery before the pilot starts.", "Check that retries count toward the cost of a change.", "Compare similar changes with and without AI. Include the work that needed a second try."],
  ma: ["Write a rule for what makes a mystery solvable.", "Run the solver. Each case should have exactly one solution.", "Count the cases that pass on the first attempt. Include rejected cases in the cost."],
  vd: ["Define how a room resize should affect the floor plan.", "Change one wall. Check that the plan and 3D view still agree.", "Track rework after release alongside time saved during development."],
};

function GuidePreview({ project }: { project: Project }) {
  const [selected, select] = useState({ ft: 2, ma: 1, vd: 0 }[project.colors]);
  const { icon: Action, result: Result, guide, link, title } = stages[selected];
  return (
    <section data-tone="paper" data-label="AI guides" id="guides" className="home-guides scroll-mt-16">
      <div className="page-container">
        <div>
          <h2 className="home-caption">Software delivery with AI</h2>
          <h3>AI SDLC <br /><em>guides</em></h3>
          <Link className="arrow-link mt-3" to={methodPath(guide)}>{link} <ArrowRight /></Link>
        </div>
        <div className="stage-example">
          <Choice label="Software delivery stages" items={stages.map(s => s.name)} current={selected} onChange={select} />
          <div className="stage-flow" key={selected} aria-hidden="true">
            <span><Action /></span><i /><span><Result /></span>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <div key={title} className="panel-in">
              <strong>{title}</strong>
              <p>{examples[project.colors][selected]}</p>
            </div>
          </div>
        </div>
        <nav aria-label="Featured AI guides" className="guide-shelf">
          {featuredGuides[project.colors].map((slug) => (
            <Link key={slug} to={methodPath(slug)}>
              <GuideArt slug={slug} />
              <span>{guideBySlug(slug).group}</span>
              <strong>{guideBySlug(slug).title}</strong><ArrowUpRight size={21} />
            </Link>
          ))}
          <Link className="arrow-link" to="/guides">Browse all {guides.length} guides <ArrowRight /></Link>
        </nav>
      </div>
    </section>
  );
}

export default function Home() {
  const [index, select] = useState(0);
  const project = activeProjects[index];
  const leadService = { ft: "ai-sdlc", ma: "ai-training", vd: "software-architecture" }[project.colors];
  const [params] = useSearchParams();
  const selected = services.find(service => service.slug === params.get("service"));
  if (selected) return <Navigate replace to={`/services?service=${selected.slug}`} />;

  return (
    <div className="home" data-lead={project.colors}>
      <ProductCarousel current={index} select={select} />
      {project.colors === "ft" ? <RunReport /> : (
        <section key={project.slug} className="product-chapter" data-tone={project.colors} data-product={project.colors} data-label={project.name}>
          <div className="page-container"><ProductFeatures project={project} /></div>
        </section>
      )}
      <MoreProducts project={project} />
      <GuidePreview key={"guide-" + project.slug} project={project} />
      <section id="services" className="home-services" data-tone={project.colors} data-label="Consulting" data-product={project.colors}>
        <div className="page-container">
          <div>
            <h2>Consulting <em>&amp;</em> AI Lab</h2>
            <Link to="/contact">Contact us <ArrowUpRight size={19} /></Link>
          </div>
          <nav aria-label="Consulting and AI Lab">
            {[...services].sort((a,b) => Number(b.slug === leadService) - Number(a.slug === leadService)).map(service => (
              <Link key={service.slug} to={`/services?service=${service.slug}`}>
                <ServiceArt slug={service.slug} />{service.shortName}<ArrowRight />
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </div>
  );
}
