import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

const tone = {
  ft: { surface: "bg-project-ft-bg text-project-ft-ink", ink: "text-project-ft-accent", button: "bg-project-ft-accent text-project-ft-bg" },
  ma: { surface: "bg-project-ma-bg text-project-ma-ink", ink: "text-project-ma-accent", button: "bg-project-ma-accent text-project-ma-bg" },
  vd: { surface: "bg-project-vd-bg text-project-vd-ink", ink: "text-project-vd-accent", button: "bg-project-vd-accent text-project-vd-bg" },
};

function Preview({ project }: { project: Project }) {
  const [alternate, setAlternate] = useState(false);
  if (project.slug === "foxtrail") return (
    <figure>
      <picture>
        <source media="(max-width: 639px)" srcSet="/brand/foxtrail-overview-mobile.webp" />
        <img className="w-full rounded-lg max-sm:aspect-[8/9] max-sm:object-cover max-sm:object-[50%_76%]"
          width={1200} height={630} loading="lazy" src="/brand/foxtrail-overview.png"
          alt="Foxtrail compares estimated net value, delivery time and cost per success with and without AI." />
      </picture>
      <figcaption className="mt-2 text-xs opacity-80">Foxtrail overview with sample data</figcaption>
    </figure>
  );

  const game = project.slug === "midnight-alibi";
  const views = game ? [
    ["Board", "/midnight-alibi/assets/screens/board.webp", "The suspects and their whereabouts by hour"],
    ["Evidence", "/midnight-alibi/assets/screens/evidence.webp", "Case notes pinned to the evidence board"],
  ] : [
    ["2D plan", "/brand/vulpen-plan.jpg", "A dimensioned kitchen and laundry floor plan"],
    ["3D view", "/brand/vulpen-3d.jpg", "The same kitchen and laundry in 3D"],
  ];
  const [, src, alt] = views[Number(alternate)];
  return (
    <div>
      <div className="relative aspect-[1.9] overflow-hidden rounded-lg max-sm:aspect-[1.1]">
        {game && <img className="absolute inset-0 h-full w-full object-cover opacity-75" src={project.art.image} alt={project.art.alt} loading="lazy" />}
        <img key={src} src={src} alt={alt} loading="lazy"
          className={cn("panel-in relative h-full w-full object-cover", game ? "mx-auto w-[65%] rounded-lg" : "")}
          style={{ objectPosition: game ? (alternate ? "center 48%" : "center 60%") : (alternate ? "center" : "left center") }} />
      </div>
      <div role="group" aria-label={project.name + " preview"} className="mt-2 flex justify-center gap-3">
        {views.map(([label], i) => (
          <button key={label} type="button" aria-pressed={i === Number(alternate)} onClick={() => setAlternate(Boolean(i))}
            className="min-h-11 border-b-2 border-transparent px-3 text-sm opacity-80 transition-opacity hover:opacity-100 aria-pressed:border-current aria-pressed:font-semibold aria-pressed:opacity-100">
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ProjectTile({ project }: { project: Project }) {
  const t = tone[project.colors];
  const { external, href, label } = project.primaryAction;
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <article className={cn("grid h-full content-center items-center gap-7 p-6 sm:p-9 lg:grid-cols-[2fr_3fr] lg:gap-10 lg:p-10", t.surface)}>
      <div>
        <p className={cn("font-mono text-xs uppercase tracking-widest", t.ink)}>{project.category}</p>
        <h2 className="mt-3 text-3xl tracking-tight md:text-4xl">{project.name}</h2>
        <p className="mt-2 text-sm opacity-80">{project.platforms.join(", ")}</p>
        <p className="mt-4 max-w-md text-balance leading-relaxed">{project.tagline}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1">
          <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}
            className={cn("inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-opacity hover:opacity-90", t.button)}>
            {label}
            {!label.includes(project.name) && <span className="sr-only">, {project.name}</span>}
            <Icon size={16} />
          </a>
          {project.slug === "foxtrail" && <a href="https://foxtrail.tech/sample-report" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:underline">
            Sample report <ArrowUpRight size={16} />
          </a>}
        </div>
      </div>
      <Preview project={project} />
    </article>
  );
}
