import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { productPath, type Project } from "@/lib/projects";
import FoxtrailExample from "./FoxtrailExample";
import { AlibiPreview, RoomPreview } from "./ProductPreviews";

export function FoxLandscape() {
  return (
    <img className="fox-landscape" src="/brand/foxtrail-landscape-1600.webp"
      srcSet="/brand/foxtrail-landscape-720.webp 720w, /brand/foxtrail-landscape-1600.webp 1600w"
      sizes="(max-width: 850px) 100vw, 65vw" alt="" width="1600" height="800" />
  );
}

export function ProductActions({ project, gallery = false }: { project: Project; gallery?: boolean }) {
  const { external, href, label } = project.primaryAction;
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <div className="product-actions">
      <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}
        className="spot-action inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--spot)] px-5 text-sm font-semibold">
        {label}<Icon size={18} />
      </a>
      {project.slug === "foxtrail" && gallery ? (
        <a href="https://foxtrail.tech/sample-report" target="_blank" rel="noopener noreferrer">
          Sample report <ArrowUpRight size={16} />
        </a>
      ) : null}
      {!gallery && (
        <Link to={productPath(project)}>Inside {project.name} <ArrowRight size={16} /></Link>
      )}
    </div>
  );
}

export function ProductDemo({ project }: { project: Project }) {
  if (project.slug === "foxtrail") return <FoxtrailExample />;
  return project.slug === "midnight-alibi" ? <AlibiPreview /> : <RoomPreview />;
}

export default function ProjectTile({ project, active }: { project: Project; active: boolean }) {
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
        {active && project.slug === "foxtrail" && <FoxLandscape />}
        {active && <ProductDemo project={project} />}
      </div>
    </article>
  );
}
