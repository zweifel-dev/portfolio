import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, GitBranch, GitMerge, KeyRound, ShieldCheck, UserRoundCheck, LockKeyhole } from "lucide-react";
import { approvalExamples } from "@/lib/approvalExamples";
import Choice from "@/components/Choice";
import ServiceArt from "@/components/ServiceArt";
import ProductCarousel from "@/components/ProductCarousel";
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
    if (!window.matchMedia("(min-width: 851px) and (prefers-reduced-motion: no-preference)").matches) return;
    const items = Array.from(list.current.children);
    let last = -1;
    const follow = () => {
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
    <section className="run-report" data-product="ft" aria-labelledby="report-title">
      <div className="page-container report-layout">
        <div className="report-intro">
          <p className="home-caption">Foxtrail · Sample report</p>
          <h2 id="report-title">{number(total)} agent runs</h2>
          <p>The agents routed invoices and sorted support requests.</p>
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
              </button>
              <p>{number(r.invoices)} invoice runs · {r.support} support runs<span className="sr-only">, {number((r.invoices + r.support) / total * 100)}% of all runs</span></p>
            </li>
          ))}
        </ol>
        <a className="report-source" href="/brand/foxtrail-agents.webp">View the original report <ArrowUpRight size={18} /></a>
      </div>
    </section>
  );
}

function MoreProducts() {
  return (
    <section className="studio" aria-labelledby="studio-title">
      <div className="page-container studio-layout">
        <h2 id="studio-title">More from <em>Zweifel Tech</em></h2>
        <Link className="studio-book" data-product="ma" to="/projects?product=midnight-alibi&view=feature">
          <div className="studio-art">
            <img src="/midnight-alibi/assets/book-cover.webp" alt="" loading="lazy" width="480" height="722" />
          </div>
          <h3>Midnight Alibi <ArrowUpRight /></h3>
          <p>A book of 80 mysteries to solve on paper or in the app.</p>
        </Link>
        <Link className="studio-room" data-product="vd" to="/projects?product=vulpen-design">
          <div className="studio-art">
            <img src="/brand/vulpen-3d.jpg" alt="" loading="lazy" />
            <img src="/brand/vulpen-plan.jpg" alt="" loading="lazy" />
          </div>
          <h3>Vulpen Design <ArrowUpRight /></h3>
          <p>From floor plan to furnished room.</p>
        </Link>
      </div>
    </section>
  );
}

const examples = [
  { id: "B", icon: GitBranch, result: ShieldCheck },
  { id: "C", icon: GitMerge, result: UserRoundCheck },
  { id: "D", icon: KeyRound, result: LockKeyhole },
] as const;

function GuidePrint({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 156 118" fill="none" stroke="currentColor" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} style={{ transitionDelay: `${i * 20}ms` }}>
          {index === 0 && <rect x={16+i*6} y={9+i*3} width={59} height={75} rx="3" />}
          {index === 1 && <path d={`M${5+i*4} 54l35 35 71-71`} />}
          {index === 2 && <path d={`M10 ${96-i*3} l33 -25 29 11L144 ${26-i*2}`} />}
        </g>
      ))}
    </svg>
  );
}

function GuidePreview() {
  const [selected, select] = useState(1);
  const { icon: Action, result: Result, id } = examples[selected];
  const { decision, reason } = approvalExamples[id];
  return (
    <section id="guides" className="home-guides scroll-mt-16">
      <div className="page-container">
        <div>
          <h2 className="home-caption">AI guides for software teams</h2>
          <h3>Code review<br /><em>with AI</em></h3>
          <Link className="arrow-link mt-3" to={`${methodPath("controls")}?action=${id}`}>Read the approval guide <ArrowRight /></Link>
        </div>
        <div className="approval-example">
          <Choice label="Choose an agent action" items={examples.map(e => approvalExamples[e.id].action)} current={selected} onChange={select} />
          <div className="approval-flow" key={selected} aria-hidden="true">
            <span><Action /></span><i /><span><Result /></span>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <div key={decision} className="panel-in">
              <strong>{decision}</strong>
              <p>{reason}</p>
            </div>
          </div>
        </div>
        <nav aria-label="Featured AI guides" className="guide-shelf">
          {(["stage-contract","prove","measurement"] as const).map((slug,i) => (
            <Link key={slug} to={methodPath(slug)}>
              <GuidePrint index={i} />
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
  const [params] = useSearchParams();
  const selected = services.find(service => service.slug === params.get("service"));
  if (selected) return <Navigate replace to={`/services?service=${selected.slug}`} />;

  return (
    <div className="home">
      <ProductCarousel />
      <RunReport />
      <MoreProducts />
      <GuidePreview />
      <section id="services" className="home-services">
        <div className="page-container">
          <div>
            <h2>Consulting <em>&amp;</em> training</h2>
            <Link to="/contact">Contact us <ArrowUpRight size={19} /></Link>
          </div>
          <nav aria-label="Consulting and training">
            {services.map(service => (
              <Link key={service.slug} to={service.path}>
                <ServiceArt slug={service.slug} />{service.shortName}<ArrowRight />
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </div>
  );
}
