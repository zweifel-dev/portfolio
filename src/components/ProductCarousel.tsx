import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { restorePreview } from "@/lib/preview";
import { activeProjects } from "@/lib/projects";
import ProductTrails from "./ProductTrails";
import ProjectTile from "./ProjectTile";

export default function ProductCarousel() {
  const section = useRef<HTMLElement>(null);
  // Ignore the strip hidden under the sticky header.
  const inView = useInView(section, { initial: true, margin: "-72px 0px 0px 0px" });
  const [viewport, api] = useEmblaCarousel({
    loop: true, duration: 24,
    watchDrag: (_, event) => !(event.target instanceof Element && event.target.closest("input,button,a")),
  });
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState(0);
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
    restorePreview();
    return () => { api.off("select", sync).off("reInit", sync); };
  }, [api]);

  const motionOff = paused || !inView;
  if (!project) return null;
  const Playback = paused ? Play : Pause;
  return (
    <section ref={section} className="showcase" data-product={project.colors} data-paused={motionOff} aria-roledescription="carousel" aria-label="Products">
      <h1 className="sr-only">Zweifel Tech products</h1>
      <div className="showcase-art" key={project.slug} aria-hidden="true">
        {project.slug === "foxtrail" ? <ProductTrails /> : <div className="showcase-landscape" />}
      </div>
      <div className="page-container relative flex flex-col">
        <div className="product-controls">
          <div className="product-arrows flex items-center justify-center gap-2">
            <Link to="/projects" className="mr-2 hidden min-h-11 items-center gap-1 text-sm hover:underline xl:flex">
              All products <ArrowRight size={16} />
            </Link>
            <button type="button" data-preview="prev" aria-label="Previous product" className="round-control" onClick={() => api?.scrollPrev(reduce)}>
              <ArrowLeft size={19} />
            </button>
            <button type="button" data-preview="next" aria-label="Next product" className="round-control" onClick={() => api?.scrollNext(reduce)}>
              <ArrowRight size={19} />
            </button>
            <button type="button" data-preview="pause" aria-label={paused ? "Play motion" : "Pause motion"} className="round-control motion-reduce:hidden"
              onClick={() => pause(!paused)}>
              <Playback size={15} />
            </button>
          </div>
          <div className="product-picker" role="group" aria-label="Choose a product">
            {activeProjects.map((p, i) => (
              <button key={p.slug} data-preview={p.slug} type="button" onClick={() => api?.scrollTo(i, reduce)}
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
        <div ref={viewport} className="product-viewport relative md:-order-1 overflow-hidden">
          <div className="flex touch-pan-y">
            {activeProjects.map((p, i) => (
              <div key={p.slug} className="min-w-0 flex-[0_0_100%]" data-current={i === current}
                role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${activeProjects.length}`}>
                <ProjectTile project={p} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
