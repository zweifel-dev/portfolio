import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ChartNoAxesCombined, ClipboardCheck, FileCode2, FolderCog, GitPullRequest, Route, SlidersHorizontal } from "lucide-react";
import { guides, methodPath, type MethodSlug } from "@/lib/guides";
import "./guides.css";

const icons = {
  "": SlidersHorizontal, foundation: FolderCog, "stage-contract": FileCode2,
  prove: ClipboardCheck, lifecycle: Route, controls: GitPullRequest, measurement: ChartNoAxesCombined,
} satisfies Record<MethodSlug, typeof BookOpen>;
const filters = ["All", ...new Set(guides.map(guide => guide.group))];

export default function Guides() {
  const [group, setGroup] = useState("All");
  const visible = guides.filter(guide => group === "All" || group === guide.group);
  return (
    <section className="page-container page-section">
      <h1 className="display-heading">AI guides for software teams</h1>
      <div className="guide-filters" role="group" aria-label="Filter guides">
        {filters.map(filter => (
          <button key={filter} type="button" aria-pressed={group === filter} data-preview={`guides-${filter}`}
            onClick={() => setGroup(filter)}>{filter}</button>
        ))}
      </div>
      <p className="sr-only" role="status">{visible.length} guides</p>
      <nav aria-label="AI guides" className="guide-directory">
        {visible.map(({ title, slug, anchor, shortcut }) => {
          const Icon = icons[slug];
          const path = methodPath(slug);
          return (
            <div key={slug} className="guide-row panel-in">
              <Link className="guide-name" to={path}>
                <span><Icon aria-hidden="true" /></span>
                <h2>{title}</h2>
                <ArrowRight className="ml-auto shrink-0" size={20} />
              </Link>
              <Link className="guide-shortcut" to={`${path}#${anchor}`}>
                <BookOpen size={16} aria-hidden="true" />{shortcut}
              </Link>
            </div>
          );
        })}
      </nav>
    </section>
  );
}
