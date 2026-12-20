import { RippleButton } from "./clever-fox/ripple-button";
import GuideArt from "./GuideArt";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { useState, type MouseEvent, type ReactNode } from "react";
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

function GuideResult({ children }: { children: ReactNode }) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  const closed = { height: 0, opacity: 0 };
  return (
    <motion.div className="guide-result" aria-hidden={!present} {...(!present && { inert: "" })}
      initial={closed} animate={{ height: "auto", opacity: 1 }} exit={closed}
      transition={{ duration: reduced ? 0 : .32, ease: [.34, .05, .18, 1] }}>
      {children}
    </motion.div>
  );
}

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
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  const rows = visible.map(({ title, slug, anchor, shortcut, group }) => {
    const Icon = icons[slug];
    const path = methodPath(slug);
    const jump = path+"#"+anchor;
    const name = <>
      <span data-print={group} style={{viewTransitionName: reading ? undefined : "guide-" + (slug || "intro")}}>
        {reading ? <Icon aria-hidden="true" /> : <GuideArt slug={slug} />}
      </span>
      {reading ? title : <><h2>{title}</h2><ArrowRight className="ml-auto shrink-0" size={20}/></>}
    </>;
    const row = (
      <div key={slug} className="guide-row">
        <Link className="guide-name" to={path} getState={getState} aria-current={slug===current ? "page" : undefined}
          onClick={slug === current ? returnToTop : undefined}>{name}</Link>
        {!reading && <Link className="guide-shortcut" to={jump} getState={getState}>
          <BookOpen size={16} aria-hidden="true"/>{shortcut}
        </Link>}
      </div>
    );
    return reading ? row : <GuideResult key={slug}>{row}</GuideResult>;
  });
  return (
    <nav onKeyDown={event => {
      if (event.key === "Escape" && expanded) {
        toggle(false);
        event.currentTarget.querySelector("button")?.focus();
      }
    }} className={reading ? "reader-nav" : "guide-directory"} aria-label={reading ? "AI guide topics" : "AI guides"}>
      {reading && <>
        <Link to={directory} getState={getState} className="guide-return"><ArrowLeft size={16}/> All AI guides</Link>
        <RippleButton emphasis="quiet" type="button" data-preview="reader-topics" aria-expanded={expanded} aria-controls="guide-list" onClick={()=>toggle(!expanded)}>
          Guide {selected+1} of {guides.length}<ChevronDown size={17}/>
        </RippleButton>
      </>}
      <div id="guide-list" data-open={expanded}>
        <div className="guide-rows">
          {reading ? rows : <AnimatePresence initial={false}>{rows}</AnimatePresence>}
        </div>
      </div>
    </nav>
  );
}
