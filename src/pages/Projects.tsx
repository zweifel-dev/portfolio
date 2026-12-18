import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Play, Plus, X } from "lucide-react";
import { activeProjects, type Project } from "@/lib/projects";
import { ProductActions, ProductDemo } from "@/components/ProjectTile";
import Scene from "@/components/Scene";
import ProductFeatures from "@/components/ProductFeatures";
import "./projects.css";

const contents = {
  foxtrail: ["Tour", "Follow a change", "Code search"],
  "midnight-alibi": ["Casebook", "Try a clue", "Puzzle book"],
  "vulpen-design": ["Kitchen", "See both views", "Floor area"],
};

// A single change runs through the same stages as the interactive trace.
const stages = ["Ticket", "Code", "Review", "Deploy"];
function Trails({ select }: { select: (step: number) => void }) {
  return (
    <div className="catalog-trails" role="group" aria-label="Jump to a delivery step">
      <svg viewBox="0 0 1400 850" fill="none" preserveAspectRatio="none" aria-hidden="true">
        {Array.from({ length: 65 }, (_, i) => {
          const t = i / 64;
          const a = 130 * Math.sin(t * Math.PI);
          return <path key={i}
            d={`M-80 ${680 + 180*t}C320 ${360 + 640*t} ${480 + a} ${1050 - 500*t} 670 ${400 + 150*t}
              S${860 + 420*t} ${-225 + a} 1490 ${-100 + 680*t}`}
            stroke={i < 30 ? "var(--spot)" : "var(--ft-pine)"}
            strokeWidth="1" opacity={.1 + a / 530}
            pathLength={1000} strokeDasharray={i % 4 === 0 ? "1 3" : undefined}
            style={{ animationDelay: `${i * .009}s` }} />;
        })}
        <path className="highlight-trail" d="M-50 840 C100 632 200 672 260 700 S455 749 520 675 S694 592 780 633 S931 685 1040 650 S1240 633 1440 406"
          stroke="var(--spot)" pathLength="1" strokeWidth="2" />
      </svg>
      {stages.map((stage,i) => (
        <button key={stage} type="button" data-preview={`delivery-${i}`} onClick={() => select(i)} aria-label={`Follow the change · ${stage}`}
          style={{ left: `${260 * (i+1) / 14}%`, top: `${[700,675,633,650][i] / 8.5}%`, animationDelay: `${.2+i*.38}s` }}>
          {stage}
        </button>
      ))}
    </div>
  );
}

function Tour() {
  const video = useRef<HTMLVideoElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const [started, start] = useState(false);
  const [failed, setFailed] = useState(false);
  function close() {
    video.current.pause();
    start(false);
    requestAnimationFrame(() => playButton.current?.focus({ preventScroll: true }));
  }
  return (
    <div className="fox-tour" data-playing={started && !failed}
      onKeyDown={e => { if (e.key === "Escape" && started) close(); }}>
      <video ref={video} width={1280} height={800} muted playsInline controls={started} preload="none"
        aria-label="Foxtrail delivery report tour, silent" aria-describedby="tour-description"
        poster="/brand/foxtrail-tour.webp" src="/brand/foxtrail-tour.mp4"
        onPlay={() => start(true)} onEnded={() => start(false)} onError={() => setFailed(true)} />
      {started && !failed && <button type="button" className="tour-close" aria-label="Close tour"
        onClick={close}><X /></button>}
      {!failed && <button ref={playButton} hidden={started} type="button" className="tour-play" onClick={() => {
        video.current.play().then(() => video.current?.focus({ preventScroll: true })).catch(() => setFailed(true));
      }}><span><Play fill="currentColor" size={17} /> Watch the tour · 53s</span></button>}
      {failed
        ? <a className="tour-play" href="https://foxtrail.tech/#tour"><span>Watch on Foxtrail <ArrowUpRight size={16} /></span></a>
        : <a className="tour-fallback" href="/brand/foxtrail-tour.mp4">Watch the tour · 53s</a>}
      <p id="tour-description" className="sr-only">The October sample compares delivery time and costs with and without AI. The tour opens team spending, compares similar changes, then shows workflow results and review time.</p>
    </div>
  );
}

function Cover({ project, play }: { project: Project; play: () => void }) {
  if (project.slug === "foxtrail") return <Tour />;
  return (
    <button type="button" className="catalog-cover" aria-label={`${contents[project.slug][1]} in ${project.name}`} onClick={play}>
      {project.slug === "midnight-alibi" ? (
        ["testimony", "board", "evidence"].map(name =>
          <img key={name} src={`/midnight-alibi/assets/screens/${name}.webp`} alt="" width="360" height="640" />)
      ) : (
        <><img src="/brand/vulpen-3d.jpg" alt="A kitchen and laundry in Vulpen Design" /><img className="cover-plan" src="/brand/vulpen-plan.jpg" alt="" /></>
      )}
      <span><Play size={15} fill="currentColor" />{contents[project.slug][1]}</span>
    </button>
  );
}

function ProductInfo({ project }: { project: Project }) {
  return (
    <div className="catalog-info">
      <h3>Inside {project.name}</h3>
      <p>{project.platforms.join(" · ")}</p>
      <ul>{project.built.map(item => <li key={item}>{item}</li>)}</ul>
      <div className="flex flex-wrap gap-x-6">
        <a href={project.support.help}>{project.support.helpLabel} <ArrowUpRight size={16} /></a>
        <Link to="/support">Support and privacy</Link>
      </div>
    </div>
  );
}

type View = "cover" | "demo" | "feature" | "about";
const views: View[] = ["cover", "demo", "feature", "about"];

export default function Projects() {
  const [params, setParams] = useSearchParams();
  const selected = activeProjects.find(p => p.slug === params.get("product")) ?? activeProjects[0];
  const view = views.find(v => v === params.get("view")) ?? (selected.slug === params.get("product") ? "demo" : "cover");
  const [step, setStep] = useState(0);
  function open(product: Project, next: View, initialStep = 0) {
    setStep(initialStep);
    setParams({ product: product.slug, ...(next !== "demo" && { view: next }) }, { replace: true });
  }

  return (
    <Scene className="catalog">
      <h1 className="sr-only">Products</h1>
      <div className="catalog-shelf">
        {activeProjects.map(product => {
          const active = selected === product;
          const labels = [...contents[product.slug], "Details"];
          return (
            <article key={product.slug} aria-label={product.name} className="catalog-volume" data-product={product.colors} data-active={active} data-view={view}>
              <button className="catalog-spine" data-preview={product.slug} type="button"
                aria-label={product.name} aria-expanded={active} aria-controls={product.slug}
                onClick={event => {
                  const keyboard = event.detail === 0;
                  open(product, "cover");
                  if (keyboard) requestAnimationFrame(() => document.getElementById(product.slug)?.focus({ preventScroll: true }));
                }}>
                <img src={product.art.image} width={48} height={48} alt="" />
                <span>{product.name}</span>
                <Plus />
              </button>
              <div className="catalog-page" id={product.slug} tabIndex={-1}>
                <div className="catalog-heading">
                  <div>
                    <span className="feature-label">
                      <img src={product.art.image} width="44" height="44" alt="" />
                      {product.category}
                    </span>
                    <h2>{product.name}</h2>
                    <p className="catalog-note">{product.tagline}</p>
                  </div>
                  <ProductActions project={product} gallery />
                </div>
                <div className="catalog-controls" role="group" aria-label={`Explore ${product.name}`}>
                  {views.map((v,j) => (
                    <button key={v} type="button" data-preview={`${product.slug}-${v}`} aria-pressed={view === v}
                      onClick={() => { if (v !== view) open(product, v); }}>{labels[j]}</button>
                  ))}
                </div>
                {active && product.slug === "foxtrail" && <Trails select={i => {
                  open(product, "demo", i);
                  requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(".change-path [aria-pressed=true]")?.focus({ preventScroll: true }));
                }} />}
                <div className="catalog-stage">
                  {active && view !== "about" && (
                    <div key={view} className="catalog-reveal">
                      {view === "cover" ? <Cover project={product} play={() => open(product, "demo")} />
                        : view === "demo" ? <ProductDemo project={product} gallery initialStep={step} />
                        : <ProductFeatures project={product} />}
                    </div>
                  )}
                  <div className="static-info" data-visible={active && view === "about"}><ProductInfo project={product} /></div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </Scene>
  );
}
