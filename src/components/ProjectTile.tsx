import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import type { Project } from "@/lib/projects";
import FoxtrailExample from "./FoxtrailExample";
import { AlibiPreview, RoomPreview } from "./ProductPreviews";

export function ProductActions({ project, gallery = false }: { project: Project; gallery?: boolean }) {
  const { external, href, label } = project.primaryAction;
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <div className="product-actions">
      <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}
        className="spot-action inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--spot)] px-5 text-sm font-semibold">
        {label}<Icon size={18} />
      </a>
      {project.slug === "foxtrail" ? (
        <a href="https://foxtrail.tech/sample-report" target="_blank" rel="noopener noreferrer">
          Sample report <ArrowUpRight size={16} />
        </a>
      ) : !gallery && (
        <Link to={`/projects?product=${project.slug}`}>Inside the {project.slug === "midnight-alibi" ? "game" : "app"} <ArrowRight size={16} /></Link>
      )}
    </div>
  );
}

export function ProductDemo({ project, gallery = false, initialStep }: { project: Project; gallery?: boolean; initialStep?: number }) {
  if (project.slug === "foxtrail") return <FoxtrailExample startWithTrace={gallery} initialStep={initialStep} />;
  return project.slug === "midnight-alibi" ? <AlibiPreview /> : <RoomPreview />;
}

export default function ProjectTile({ project }: { project: Project }) {
  return (
    <article className="product-stage" data-product={project.colors}>
      <div className="product-copy">
        <div className="flex items-center gap-3">
          <img src={project.art.image} alt="" width={42} height={42} className="h-9 w-9 rounded-lg object-cover sm:h-11 sm:w-11" />
          <span className="font-mono text-[.6875rem] font-medium uppercase tracking-[.16em] text-[var(--spot)] sm:text-xs">{project.category}</span>
        </div>
        <h2 className="product-title">{project.name}</h2>
        <p className="text-pretty text-base tracking-tight sm:text-xl">{project.tagline}</p>
        <ProductActions project={project} />
      </div>
      <div className="product-scene">
        {project.slug === "foxtrail" && <img className="report-underlay" src="/brand/foxtrail-dashboard.webp"
          width={2560} height={1632} alt="" />}
        <ProductDemo project={project} />
      </div>
    </article>
  );
}
