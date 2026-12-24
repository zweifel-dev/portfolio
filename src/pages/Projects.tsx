import { useEffect } from "react";
import { Navigate, useLocation, useSearchParams } from "react-router-dom";
import { activeProjects, productAt, productPath } from "@/lib/projects";
import Foxtrail from "./Foxtrail";
import CleverFox from "./CleverFox";
import VulpenDesign from "./VulpenDesign";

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

  if (project.colors === "ft") return <Foxtrail project={project} />;
  if (project.colors === "cf") return <CleverFox project={project} />;
  return <VulpenDesign project={project} />;
}
