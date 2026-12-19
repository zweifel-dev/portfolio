import GuideArt from "./GuideArt";
import { useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, ChartNoAxesCombined, ChevronDown, ClipboardCheck, FileCode2, FolderCog, GitPullRequest, Route, SlidersHorizontal } from "lucide-react";
import { guides, methodPath, type MethodSlug } from "@/lib/guides";
import { findRoute } from "@/lib/routes";
import "@/pages/guides.css";

const icons = {
  "": SlidersHorizontal, foundation: FolderCog, "stage-contract": FileCode2,
  prove: ClipboardCheck, lifecycle: Route, controls: GitPullRequest, measurement: ChartNoAxesCombined,
};
type Props = { current?: MethodSlug; group?: string };

export default function GuideNav({ current, group = "All" }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const [expanded, toggle] = useState(false);
  const reading = current !== undefined;
  const directory = reading ? location.state?.directory || "/guides" : location.pathname + location.search;
  const visible = guides.filter(g => group === "All" || group === g.group);
  const selected = guides.findIndex(g => g.slug === current);
  async function follow(e: MouseEvent<HTMLAnchorElement>, to: string) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (reading && to === location.pathname && !location.hash) {
      toggle(false);
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const key = location.key;
    const before = window.location.href;
    const state = { directory, offset: reading ? location.state?.offset : window.scrollY };
    const jump = () => navigate(to, { state });
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return jump();
    // Wait for the destination chunk before taking the snapshot, so a spinner never becomes the destination.
    try { await findRoute(to.split(/[?#]/)[0].replace(/\/$/, ""))?.component.preload(); }
    catch { window.location.assign(to); return; }
    if (window.location.href !== before || (history.state?.key ?? "default") !== key) return;
    document.startViewTransition(() => flushSync(jump));
  }
  return (
    <nav onKeyDown={event => {
      if (event.key === "Escape" && expanded) {
        toggle(false);
        event.currentTarget.querySelector("button")?.focus();
      }
    }} className={reading ? "reader-nav" : "guide-directory"} aria-label={reading ? "AI guide topics" : "AI guides"}>
      {reading && <>
        <Link to={directory} onClick={e=>follow(e,directory)} className="guide-return"><ArrowLeft size={16}/> All AI guides</Link>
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
              <Link className="guide-name" to={path} state={{ directory }} aria-current={slug===current ? "page" : undefined}
                onClick={e=>follow(e,path)}>{name}</Link>
              {!reading && <Link className="guide-shortcut" to={jump} onClick={e=>follow(e,jump)}>
                <BookOpen size={16} aria-hidden="true"/>{shortcut}
              </Link>}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
