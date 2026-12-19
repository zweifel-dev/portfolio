import GuideArt from "./GuideArt";
import { useState, type MouseEvent } from "react";
import { useLocation } from "react-router-dom";
import Link from "./PageLink";
import { ArrowLeft, ArrowRight, BookOpen, ChartNoAxesCombined, ChevronDown, ClipboardCheck, FileCode2, FolderCog, GitPullRequest, Route, SlidersHorizontal } from "lucide-react";
import { guides, methodPath, type MethodSlug } from "@/lib/guides";
import "@/pages/guides.css";

const icons = {
  "": SlidersHorizontal, foundation: FolderCog, "stage-contract": FileCode2,
  prove: ClipboardCheck, lifecycle: Route, controls: GitPullRequest, measurement: ChartNoAxesCombined,
};
type Props = { current?: MethodSlug; group?: string };

export default function GuideNav({ current, group = "All" }: Props) {
  const location = useLocation();
  const [expanded, toggle] = useState(false);
  const reading = current !== undefined;
  const directory = reading ? location.state?.directory || "/guides" : location.pathname + location.search;
  const visible = guides.filter(g => group === "All" || group === g.group);
  const selected = guides.findIndex(g => g.slug === current);
  const getState = () => ({ directory, offset: reading ? location.state?.offset : window.scrollY });
  function returnToTop(e: MouseEvent<HTMLAnchorElement>) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || location.hash) return;
    e.preventDefault();
    toggle(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  return (
    <nav onKeyDown={event => {
      if (event.key === "Escape" && expanded) {
        toggle(false);
        event.currentTarget.querySelector("button")?.focus();
      }
    }} className={reading ? "reader-nav" : "guide-directory"} aria-label={reading ? "AI guide topics" : "AI guides"}>
      {reading && <>
        <Link to={directory} getState={getState} className="guide-return"><ArrowLeft size={16}/> All AI guides</Link>
        <button type="button" aria-expanded={expanded} aria-controls="guide-list" onClick={()=>toggle(!expanded)}>
          Guide {selected+1} of {guides.length}<ChevronDown size={17}/>
        </button>
      </>}
      <div id="guide-list" data-open={expanded}>
        {visible.map(({ title, slug, anchor, shortcut, group }) => {
          const Icon = icons[slug];
          const path = methodPath(slug);
          const jump = path+"#"+anchor;
          const name = <>
            <span data-print={group} style={{viewTransitionName: reading ? undefined : "guide-" + (slug || "intro")}}>
              {reading ? <Icon aria-hidden="true" /> : <GuideArt slug={slug} />}
            </span>
            {reading ? title : <><h2>{title}</h2><ArrowRight className="ml-auto shrink-0" size={20}/></>}
          </>;
          return (
            <div key={slug} className="guide-row">
              <Link className="guide-name" to={path} getState={getState} aria-current={slug===current ? "page" : undefined}
                onClick={slug === current ? returnToTop : undefined}>{name}</Link>
              {!reading && <Link className="guide-shortcut" to={jump} getState={getState}>
                <BookOpen size={16} aria-hidden="true"/>{shortcut}
              </Link>}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
