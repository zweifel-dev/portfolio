import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { useReducedMotion } from "motion/react";
import { activeProjects } from "@/lib/projects";
import { cn } from "@/lib/utils";
import ProjectTile from "./ProjectTile";
import { Button } from "./ui/button";

export default function ProductCarousel({ detailed = false, product }: { detailed?: boolean; product?: string }) {
  const startIndex = Math.max(0, activeProjects.findIndex(p => p.slug === product));
  const [viewport, api] = useEmblaCarousel({ loop: true, duration: 24, startIndex });
  const reduce = useReducedMotion();
  const [current, setCurrent] = useState(startIndex);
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
  const Heading = detailed ? "h1" : "h2";
  return (
    <section className="page-container py-10 lg:py-12" aria-roledescription="carousel" aria-label="Products">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="eyebrow mb-2">Projects</p>
          <Heading>Our products</Heading>
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-3 hidden font-mono text-sm text-muted-foreground sm:block">{current + 1} / {activeProjects.length}</span>
          <Button variant="outline" size="icon" aria-label="Previous product" onClick={() => api?.scrollPrev(reduce)}>
            <ArrowLeft />
          </Button>
          <Button variant="outline" size="icon" aria-label="Next product" onClick={() => api?.scrollNext(reduce)}>
            <ArrowRight />
          </Button>
        </div>
      </div>
      <div className="my-5 flex gap-1 sm:gap-4" role="group" aria-label="Choose a product">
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
            aria-pressed={current === i}
            className={cn("flex min-h-11 flex-1 items-center justify-center gap-2 border-b-2 px-1 text-xs font-semibold transition-colors sm:flex-none sm:px-4 sm:text-sm",
              current === i ? "border-accent text-foreground" : "border-transparent text-muted-foreground hover:border-border hover:text-primary")}>
            <img src={p.art.image} className="hidden h-7 w-7 rounded object-cover sm:block" alt="" loading="lazy" />
            {p.name}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{project.name}, {current + 1} of {activeProjects.length}</p>
      {/* Keep the track and its slides on the same coordinate system when resizing. */}
      <div ref={viewport} className="product-viewport relative overflow-hidden rounded-xl">
        <div className="flex touch-pan-y">
          {activeProjects.map((p, i) => (
            <div key={p.slug} className="min-w-0 flex-[0_0_100%]" role="group" aria-roledescription="slide"
              aria-label={`${i + 1} of ${activeProjects.length}`}>
              <ProjectTile project={p} />
            </div>
          ))}
        </div>
      </div>
      {detailed ? (
        <div key={project.slug} className="panel-in mt-6 grid gap-8 md:grid-cols-[2fr_1fr]">
          <div>
            <h2 className="mb-4 text-xl">Inside {project.name}</h2>
            <ul className="divide-y">
              {project.built.map(item => (
                <li key={item} className="flex items-baseline gap-3 py-3 text-muted-foreground">
                  <span className="h-0.5 w-3 shrink-0 bg-accent" />{item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg bg-muted p-6 md:self-start">
            <h2 className="text-xl">Using {project.name}?</h2>
            <a className="arrow-link mt-2" href={project.support.help}>{project.support.helpLabel} <ArrowRight /></a>
            <div><Link className="arrow-link" to="/support">Support, privacy and terms <ArrowRight /></Link></div>
          </div>
        </div>
      ) : <Link to={current === 0 ? "/projects" : `/projects?product=${project.slug}`} className="arrow-link mt-3">All projects <ArrowRight /></Link>}
    </section>
  );
}
