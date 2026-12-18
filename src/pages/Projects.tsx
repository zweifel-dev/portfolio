import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { activeProjects, type Project } from "@/lib/projects";
import { ProductActions, ProductDemo } from "@/components/ProjectTile";
import "./projects.css";

const previews = {
  foxtrail: { image: "/brand/foxtrail-overview.png", alt: "Foxtrail delivery report for October", action: "Follow a change" },
  "midnight-alibi": { image: "/midnight-alibi/assets/manor-night.webp", alt: "The manor at night", action: "Try a clue" },
  "vulpen-design": { image: "/brand/vulpen-3d.jpg", alt: "A kitchen and laundry in Vulpen Design", action: "See both views" },
};

function GalleryPiece({ project, open, toggle }: { project: Project; open: boolean; toggle: () => void }) {
  const { image, alt, action } = previews[project.slug];
  const heading = `title-${project.slug}`;
  return (
    <article id={project.slug} aria-labelledby={heading} className="gallery-piece" data-product={project.colors}>
      <div className="gallery-caption">
        <div className="flex items-center gap-3 text-sm">
          <img src={project.art.image} alt="" className="rounded-lg" width="36" height="36" />{project.category}
        </div>
        <h2 id={heading}>{project.name}</h2>
        <p>{project.tagline}</p>
        <ProductActions project={project} gallery />
      </div>
      <div className="gallery-media">
        {open ? <div className="panel-in"><ProductDemo project={project} gallery /></div> : (
          <button type="button" className="gallery-cover" data-preview={`open-${project.slug}`} onClick={toggle} aria-label={`${action} in ${project.name}`}>
            <img src={image} alt={alt} />
            {project.slug === "midnight-alibi" && (
              <img className="case-cover" src="/midnight-alibi/assets/screens/board.webp" alt="" loading="lazy" />
            )}
            <span>{action} <ArrowUpRight size={17} /></span>
          </button>
        )}
      </div>
      <details open={open}>
        <summary onClick={event => { event.preventDefault(); toggle(); }}>
          Inside {project.name} <ChevronDown size={18} />
        </summary>
        <div className="panel-in">
          <p className="text-sm">{project.platforms.join(" · ")}</p>
          <ul>{project.built.map(item => <li key={item}>{item}</li>)}</ul>
          <div className="flex flex-wrap gap-x-6">
            <a href={project.support.help}>{project.support.helpLabel} <ArrowUpRight size={16} /></a>
            <Link to="/support">Support and privacy</Link>
          </div>
        </div>
      </details>
    </article>
  );
}

export default function Projects() {
  const [params, setParams] = useSearchParams();
  const product = params.get("product");
  useEffect(() => {
    if (activeProjects.some(p => p.slug === product)) {
      const article = document.getElementById(product);
      article?.scrollIntoView({ block: "start" });
      article?.querySelector<HTMLButtonElement>(".gallery-media button:not(:disabled)")?.focus({ preventScroll: true });
    }
  }, [product]);

  return (
    <section className="page-container py-9 lg:py-14">
      <h1 className="display-heading mb-8">Products</h1>
      <div className="gallery-grid">
        {activeProjects.map(project => (
          <GalleryPiece key={project.slug} project={project} open={product === project.slug}
            toggle={() => setParams(product === project.slug ? {} : { product: project.slug }, { replace: true })} />
        ))}
      </div>
    </section>
  );
}
