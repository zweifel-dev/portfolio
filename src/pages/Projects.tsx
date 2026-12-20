import { useEffect } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { activeProjects, productAt, productPath, type Project } from "@/lib/projects";
import RoomModel from "@/components/RoomModel";
import Scene from "@/components/Scene";
import Foxtrail from "./Foxtrail";
import { ProductActions, ProductDemo } from "@/components/ProjectTile";
import ProductFeatures from "@/components/ProductFeatures";
import "./projects.css";

function Showcase({ project }: { project: Project }) {
  const { slug, colors, name } = project;
  if (colors === "ft") return <Foxtrail project={project} />;
  return (
    <article className="catalog gallery-piece" data-product={colors} data-tone={colors} data-label={name}
      id={slug} aria-labelledby={slug + "-title"}>
      <div className="folio-background" aria-hidden="true" />
      <div className="folio page-container">
        <div className="folio-name">
          <p className="feature-label">{project.category}</p>
          <h1 id={slug + "-title"}>{name}</h1>
          <p>One room, two views</p>
        </div>
        <Scene className="folio-art">
          <RoomModel />
        </Scene>
        <ProductActions project={project} gallery />
      </div>
      <div className="page-container">
        <section className="chapter-demo" id={slug+"-demo"}>
          <div>
            <h2>From plan to kitchen</h2>
            <p>Slide between the drawing and the finished room.</p>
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

  return <Showcase key={project.slug} project={project} />;
}
