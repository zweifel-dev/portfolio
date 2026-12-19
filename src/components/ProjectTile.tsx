import { useRef, useState } from "react";
import { useInView } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { foxDeliveryArt, productPath, type Project } from "@/lib/projects";
import FoxtrailExample from "./FoxtrailExample";
import { AlibiPreview, RoomPreview } from "./ProductPreviews";

// Follow the tail's light trails using coordinates from the original artwork.
// Stop at the failed check, then follow the passing branch to the package.
const retryTrail = [
  "M202 413 Q224 446 261 457 C302 469 326 470 365 490",
  "M374 480 Q369 421 424 392 L467 373",
  "M391 507 Q455 562 515 556",
  "M620 556 C676 560 745 606 792 634",
  "M792 634 Q949 727 1060 723",
  "M1060 723 C1185 717 1264 662 1344 634",
];

export function FoxtrailArtwork() {
  const figure = useRef<HTMLDivElement>(null);
  const visible = useInView(figure, { amount: .75, once: true });
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="foxtrail-art" ref={figure}>
      <img src={foxDeliveryArt.large} srcSet={`${foxDeliveryArt.small} 720w, ${foxDeliveryArt.large} 1600w`}
        sizes="(max-width: 639px) calc(100vw - 2rem), (max-width: 850px) calc(100vw - 3rem), 65vw" width="1600" height="800" onLoad={() => setLoaded(true)}
        alt="An orange fox made of glowing facets. A trail through its tail shows a failed check, a passing check and the release." />
      {visible && loaded && (
        <svg aria-hidden="true" viewBox="0 0 1774 887" fill="none" stroke="#fff9dd" strokeWidth="10" strokeLinecap="round">
          {retryTrail.map((d, i) => (
            <path key={d} d={d} pathLength="1" style={{ animationDelay: `calc(var(--motion-story) * ${i} / ${retryTrail.length})` }} />
          ))}
        </svg>
      )}
    </div>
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
        {active && project.slug === "foxtrail" && <FoxtrailArtwork />}
        {active && <ProductDemo project={project} />}
      </div>
    </article>
  );
}
