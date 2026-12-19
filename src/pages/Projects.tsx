import { useEffect } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { activeProjects, productAt, productPath, suspects, type Project } from "@/lib/projects";
import RoomModel from "@/components/RoomModel";
import Scene from "@/components/Scene";
import FoxtrailArtwork from "@/components/FoxtrailArtwork";
import { ProductActions, ProductDemo } from "@/components/ProjectTile";
import ProductFeatures from "@/components/ProductFeatures";
import "./projects.css";

const stories = {
  ft: ["Delivery time, cost and success rates", "Delivery metrics", "Compare similar changes with and without AI."],
  ma: ["A mystery in the library", "The nine o’clock alibi", "Read the testimony. Rule out two suspects."],
  vd: ["One room, two views", "From plan to kitchen", "Slide between the drawing and the finished room."],
};

function Showcase({ project }: { project: Project }) {
  const { slug, colors, name } = project;
  const [opening, demo, prompt] = stories[colors];
  return (
    <article className="gallery-piece" data-product={colors} data-tone={colors} data-label={name}
      id={slug} aria-labelledby={slug + "-title"}>
      {colors !== "ft" && (
        <div className="folio-background" aria-hidden="true">
          {colors === "ma" && <img alt="" src="/brand/manor.webp" />}
        </div>
      )}
      <div className="folio page-container">
        <div className="folio-name">
          <p className="feature-label">{project.category}</p>
          <h1 id={slug + "-title"}>{name}</h1>
          <p>{opening}</p>
        </div>
        <Scene className="folio-art">
          {colors === "ft" ?
            <FoxtrailArtwork /> : colors === "ma" ?
            <div className="alibi-portraits">
              {suspects.map(name => <figure key={name}>
                <img src={`/midnight-alibi/assets/suspects/${name.toLowerCase()}-full.webp`} alt="" width="320" height="480" />
                <figcaption>{name}</figcaption>
              </figure>)}
            </div> :
            <RoomModel />}
        </Scene>
        <ProductActions project={project} gallery />
      </div>
      <div className="page-container">
        <section className="chapter-demo" id={slug+"-demo"}>
          <div>
            <h2>{demo}</h2>
            <p>{prompt}</p>
            {colors === "ft" && (
              <a href="https://foxtrail.tech/sample-report" className="folio-report">
                <img loading="lazy" src="/brand/dashboard.webp" alt="Open the Foxtrail sample report" width="1280" height="816" />
              </a>
            )}
          </div>
          <ProductDemo project={project} />
        </section>
        <section className="chapter-extra" id={slug+"-feature"} aria-label={name+" example"}>
          <ProductFeatures project={project} />
        </section>
        <div className="folio-details" id={slug+"-about"}>
          <p>{project.platforms.join(" · ")}</p>
          <ul>{project.built.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  const { pathname, hash } = useLocation();
  const [params] = useSearchParams();
  const project = productAt(pathname);
  const slug = params.get("product");
  const view = params.get("view");
  // Old gallery links used both /projects#slug and /projects?product=slug&view=feature.
  const fromHash = activeProjects.find(p => p.slug === hash.slice(1));
  const legacy = fromHash ?? activeProjects.find(p => p.slug === slug);

  useEffect(() => {
    if (!hash || legacy) return;
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "instant" }));
    return () => cancelAnimationFrame(frame);
  }, [hash, legacy, pathname]);

  if (legacy) {
    const section = fromHash || view === "cover" ? "" : view === "feature" || view === "about" ? view : "demo";
    return <Navigate replace to={productPath(legacy) + (section ? "#" + legacy.slug + "-" + section : "")} />;
  }

  return <div className="catalog"><Showcase key={project.slug} project={project} /></div>;
}
