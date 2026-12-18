import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowDown } from "lucide-react";
import { activeProjects, suspects, type Project } from "@/lib/projects";
import { ProductActions, ProductDemo } from "@/components/ProjectTile";
import ProductFeatures from "@/components/ProductFeatures";
import "./projects.css";

const stories = {
  ft: ["Delivery time, cost and success rates", "Delivery metrics", "Compare similar changes with and without AI."],
  ma: ["A mystery in the library", "The nine o’clock alibi", "Read the testimony. Rule out two suspects."],
  vd: ["One room, two views", "From plan to kitchen", "Slide between the drawing and the finished room."],
};

function Showcase({ project, index }: { project: Project; index: number }) {
  const { slug, colors, name } = project;
  const [opening, demo, prompt] = stories[colors];
  return (
    <article className="gallery-piece" data-product={colors} data-tone={colors} data-label={name}
      id={slug} aria-labelledby={slug + "-title"}>
      {colors !== "ft" && (
        <div className="folio-background" aria-hidden="true">
          <img loading="lazy" alt="" src={colors === "ma" ? "/brand/manor.webp" : "/brand/plan.webp"} />
        </div>
      )}
      <div className="folio page-container">
        <div className="folio-name">
          <p className="feature-label">0{index+1} &nbsp; / &nbsp; {project.category}</p>
          <h2 id={slug + "-title"}>{name}</h2>
          <p>{opening}</p>
        </div>
        <div className="folio-art">
          {colors === "ft" ?
            <a href="https://foxtrail.tech/sample-report" className="folio-report">
              <img src="/brand/dashboard.webp" alt="Open the Foxtrail sample report showing AI delivery metrics" width="1280" height="816" {...{fetchpriority:"high"}} />
            </a> : colors === "ma" ?
            <div className="alibi-portraits">
              {suspects.map(name => <figure key={name}>
                <img loading="lazy" src={`/midnight-alibi/assets/suspects/${name.toLowerCase()}-full.webp`} alt="" width="320" height="480" />
                <figcaption>{name}</figcaption>
              </figure>)}
            </div> :
            <img loading="lazy" src="/brand/kitchen.webp" alt="Vulpen Design kitchen and laundry in 3D" />}
        </div>
        <ProductActions project={project} gallery />
      </div>
      <div className="page-container">
        <section className="chapter-demo" id={slug+"-demo"}>
          <div><h3>{demo}</h3><p>{prompt}</p></div>
          <ProductDemo project={project} />
        </section>
        <section className="chapter-extra" id={slug+"-feature"} aria-label={name+" example"}>
          <ProductFeatures project={project} />
        </section>
        <div className="folio-details" id={slug+"-about"}>
          <p>{project.platforms.join(" · ")}</p>
          <ul>{project.built.map(item => <li key={item}>{item}</li>)}</ul>
          <Link to={"/support#"+slug}>Help &amp; privacy ↗</Link>
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  const [params] = useSearchParams();
  const slug = params.get("product");
  const view = params.get("view");
  useEffect(() => {
    const anchor = window.location.hash.slice(1);
    if (activeProjects.some(p => p.slug === anchor)) {
      document.getElementById(anchor)?.scrollIntoView({ behavior: "instant" });
      return;
    }
    if (!activeProjects.some(p => p.slug === slug)) return;
    const part = view === "cover" ? "" : view === "feature" || view === "about" ? "-" + view : "-demo";
    const frame = requestAnimationFrame(() => document.getElementById(slug + part)?.scrollIntoView({behavior:"instant"}));
    return () => cancelAnimationFrame(frame);
  }, [slug, view]);
  return (
    <div className="catalog">
      <div className="folio-index" data-tone="ft" data-label="Products">
        <div className="page-container">
          <h1>Products</h1>
          <nav aria-label="Jump to product">
            {activeProjects.map(p => <a key={p.slug} href={"#"+p.slug}>{p.name}<ArrowDown size={16}/></a>)}
          </nav>
        </div>
      </div>
      {activeProjects.map((project, i) => <Showcase project={project} index={i} key={project.slug}/>)}
    </div>
  );
}
