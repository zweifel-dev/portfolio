import { useLayoutEffect, useRef } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { RippleButton } from "@/components/clever-fox/ripple-button";
import GuideNav from "@/components/GuideNav";
import { guides } from "@/lib/guides";

const filters = ["All", ...new Set(guides.map(guide => guide.group))];
let previous: { key: string; offset: number };

export default function Guides() {
  const [params, setParams] = useSearchParams();
  const { key, state } = useLocation();
  const filtering = useRef(false);
  const group = filters.find(f => f === params.get("topic")) ?? "All";
  const count = guides.filter(guide => group === "All" || guide.group === group).length;
  useLayoutEffect(() => {
    const offset = previous?.key === key ? previous.offset : state?.offset;
    // Restore before the browser snapshots the directory for the transition.
    if (!filtering.current) window.scrollTo({ top: offset ?? 0, behavior: "instant" });
    filtering.current = false;
    return () => { previous = { key, offset: window.scrollY }; };
  }, [key,state]);
  return (
    <section className="page-container page-section">
      <h1 className="display-heading">AI SDLC guides</h1>
      <div className="guide-filters" role="group" aria-label="Filter guides">
        {filters.map(f => (
          <RippleButton emphasis="quiet" key={f} type="button" aria-pressed={group === f} data-preview={`guides-${f}`}
            onClick={() => {
              filtering.current = true;
              setParams(f === "All" ? {} : { topic:f }, { replace: true });
            }}>{f}</RippleButton>
        ))}
      </div>
      <p className="sr-only" role="status">{count} guides</p>
      <GuideNav group={group}/>
    </section>
  );
}
