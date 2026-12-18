import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { motion, useReducedMotion } from "motion/react";
import { activeProjects } from "@/lib/projects";
import ProductTrails from "./ProductTrails";
import ProjectTile from "./ProjectTile";


export default function ProductCarousel({ detailed = false, product }: { detailed?: boolean; product?: string }) {
  const startIndex = Math.max(0, activeProjects.findIndex(p => p.slug === product));
  const [viewport, api] = useEmblaCarousel({ loop: true, duration: 24, startIndex });
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState(startIndex);
  const [paused, pause] = useState(false);
  const project = activeProjects[current];

  useEffect(() => {
    if (!api) return;
    const sync = () => {
      const selected = api.selectedScrollSnap();
      setCurrent(selected);
      // Tab should enter the selected product without changing slides.
      api.slideNodes().forEach((slide, index) => { slide.inert = index !== selected; });
    };
    sync();
    api.on("select", sync).on("reInit", sync);
    return () => { api.off("select", sync).off("reInit", sync); };
  }, [api]);

  if (!project) return null;
  const Playback = paused ? Play : Pause;
  return (
    <>
      <section className="showcase" data-product={project.colors} data-paused={paused} aria-roledescription="carousel" aria-label="Products">
        <h1 className="sr-only">Zweifel Tech products</h1>
        <ProductTrails />
        <div className="page-container relative flex flex-col">
          <div className="product-controls">
            <div className="flex items-center justify-center gap-2">
              <button type="button" aria-label="Previous product" className="round-control" onClick={() => api?.scrollPrev(reduce)}>
                <ArrowLeft size={19} />
              </button>
              <span className="font-mono text-xs tracking-widest text-slate-300 sm:hidden">0{current + 1} / 0{activeProjects.length}</span>
              <button type="button" aria-label="Next product" className="round-control" onClick={() => api?.scrollNext(reduce)}>
                <ArrowRight size={19} />
              </button>
              <button type="button" aria-label={paused ? "Play motion" : "Pause motion"} className="round-control motion-reduce:hidden"
                onClick={() => pause(!paused)}>
                <Playback size={15} />
              </button>
            </div>
            <div className="product-picker" role="group" aria-label="Choose a product">
              {activeProjects.map((p, i) => (
                <button key={p.slug} type="button" onClick={() => api?.scrollTo(i, reduce)}
                  onKeyDown={event => {
                    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
                    event.preventDefault();
                    const count = activeProjects.length;
                    const next = (i + count + (event.key === "ArrowLeft" ? -1 : 1)) % count;
                    event.currentTarget.parentElement.querySelectorAll("button")[next].focus();
                    api?.scrollTo(next, reduce);
                  }}
                  data-product={p.colors} aria-pressed={current === i}>
                  {current === i && <motion.span className="product-marker" layoutId="selected-product"
                    transition={{ type: "spring", stiffness: 340, damping: 30 }} />}
                  <span className="dock-icon">
                    <img src={p.art.image} alt="" width="46" height="46" />
                  </span>
                  <span className="relative">{p.name}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="sr-only" aria-live="polite" aria-atomic="true">{project.name}, {current + 1} of {activeProjects.length}</p>
          <div ref={viewport} className="product-viewport relative -order-1 overflow-hidden">
            <div className="flex touch-pan-y">
              {activeProjects.map((p, i) => (
                <div key={p.slug} className="min-w-0 flex-[0_0_100%]" data-current={i === current}
                  role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${activeProjects.length}`}>
                  <ProjectTile project={p} paused={paused} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      {detailed && (
        <div key={project.slug} className="page-container panel-in grid gap-8 py-12 md:grid-cols-[2fr_1fr]">
          <div>
            <p className="eyebrow mb-3">{project.platforms.join(" · ")}</p>
            <details className="disclosure border-y">
              <summary><h2 className="text-2xl">Inside {project.name}</h2></summary>
              <ul className="divide-y pb-3">
                {project.built.map(item => (
                  <li key={item} className="flex items-baseline gap-3 py-3 text-muted-foreground">
                    <span className="h-0.5 w-3 shrink-0 bg-accent" />{item}
                  </li>
                ))}
              </ul>
              {project.slug === "foxtrail" && (
                <picture>
                  <source media="(max-width: 639px)" srcSet="/brand/foxtrail-overview-mobile.webp" />
                  <img src="/brand/foxtrail-overview.png" width="1200" height="630" loading="lazy" alt="Foxtrail sample dashboard" className="mb-6 rounded-lg border" />
                </picture>
              )}
            </details>
          </div>
          <div className="rounded-xl bg-muted px-6 py-4 md:self-start">
            <a className="arrow-link" href={project.support.help}>{project.support.helpLabel} <ArrowRight /></a>
            <div><Link className="arrow-link" to="/support">Support, privacy and terms <ArrowRight /></Link></div>
          </div>
        </div>
      )}
    </>
  );
}
