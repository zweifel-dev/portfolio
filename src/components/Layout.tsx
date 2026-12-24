import { FocusRing } from "./clever-fox/focus-ring";
import { releaseControl } from "@/lib/controlFeedback";
import StudioPaper from "./StudioPaper";
import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Link from "@/components/PageLink";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import Navigation from "./Navigation";
import PageOutlet from "./PageOutlet";
import { company, copyright } from "@/lib/company";
import { navItems } from "@/lib/routes";
import { guides, methodPath } from "@/lib/guides";
import { activeProjects, productAt, productPath } from "@/lib/projects";
import "./frame.css";
import "@/studio.css";

// Observe a narrow strip below the sticky bar. No React updates on scroll.
function useSectionColors(path: string) {
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = frame.current;
    const header = root.querySelector("header");
    const label = header.querySelector(".section-label");
    const main = root.querySelector("main");
    const footer = root.querySelector("footer");
    let observer: IntersectionObserver;
    // The services overlap by 4vw. Sample inside that overlap, clear of
    // the fractional edge left by font swaps and anchor positioning.
    const probe = () => header.offsetHeight + Math.max(2, Math.round(innerWidth * .02));
    const update = () => {
      const edge = probe();
      // The diagonal service chapters overlap. Prefer the chapter that just entered.
      // A short final section might never get as far as the header.
      const sections = Array.from(main.querySelectorAll<HTMLElement>("[data-tone]"));
      const atEnd = scrollY > 0 && footer.getBoundingClientRect().bottom <= innerHeight + 1;
      const current = atEnd ? sections.at(-1) : sections.reverse().find(section => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= edge && bottom >= edge;
      });
      const tone = current?.dataset.tone || root.dataset.base;
      if (tone !== header.dataset.tone) {
        // Cross-fading light text and dark text loses contrast midway through the fade.
        const light = (value: string) => value === "paper" || value === "read" || value === "cf";
        header.toggleAttribute("data-fade", !!header.dataset.tone && light(header.dataset.tone) === light(tone));
        header.dataset.tone = tone;
      }
      label.textContent = current?.dataset.label || header.querySelector("a[aria-current]")?.textContent || "";
    };
    const watch = () => {
      observer?.disconnect();
      const top = probe();
      observer = new IntersectionObserver(update, {
        rootMargin: `-${top}px 0px -${Math.max(0, innerHeight - top - 1)}px 0px`,
      });
      main.querySelectorAll("[data-tone]").forEach(section => observer.observe(section));
      update();
    };
    const end = new IntersectionObserver(update, { threshold: 1 });
    end.observe(footer);
    // Lazy route boundaries and the selected product can replace the observed sections.
    const changes = new MutationObserver(records => {
      if (records.some(r => r.type === "attributes" || r.target === main ||
        [...r.addedNodes, ...r.removedNodes].some(n => n instanceof Element && (n.matches("[data-tone]") || n.querySelector("[data-tone]"))))) watch();
    });
    changes.observe(main, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-tone"] });
    watch();
    window.addEventListener("resize", watch);
    // A restored offset can land within the same intersection during reload.
    document.addEventListener("scrollend", update);
    return () => {
      changes.disconnect();
      observer.disconnect();
      end.disconnect();
      window.removeEventListener("resize", watch);
      document.removeEventListener("scrollend", update);
    };
  }, [path]);
  return frame;
}

function ending(path: string) {
  const guide = guides.findIndex(g => methodPath(g.slug) === path);
  if (guide >= 0 && guide < guides.length - 1) return;
  if (guide >= 0) {
    return ["Foxtrail", "Explore the sample report", "https://foxtrail.tech/sample-report"];
  }
  const product = productAt(path);
  if (product) return [product.name, "Help & privacy", "/support#" + product.slug];
  if (path === "/guides") return ["In practice", "Explore the AI Lab", "/services/ai-training"];
  if (path === "/company") return ["Zweifel Tech", "Get in touch", "/contact"];
  if (path === "/services") return ["Consulting", "Get in touch", "/contact?topic=engagement"];
  if (path === "/services/ai-training") return ["AI Lab", "Suggest an experiment", "/contact?topic=training"];
  if (path.startsWith("/services/")) return ["Consulting", "Talk through a project", "/contact?topic=engagement"];
}

export default function Layout() {
  const path = useLocation().pathname.replace(/\/+$/, "") || "/";
  const frame = useSectionColors(path);
  const product = productAt(path);
  const base = product?.colors ?? (path === "/" ? "home" : "paper");
  const tail = product?.colors ?? "paper";
  // These products include their own help and privacy sections.
  const next = ["ma", "vd", "cf"].includes(base) ? undefined : ending(path);
  const credit = <><img src={company.logo.mark.src96} alt="" width="34" height="34" loading="lazy" />{copyright()}</>;
  const footerLinks = [
    ...activeProjects.map(p => ({ path: productPath(p), label: p.name })),
    ...navItems("primary").filter(item => item.section !== "projects"),
    ...navItems("footer"),
    { path: "/contact", label: "Contact" },
  ];
  return (
    <div className="company-frame flex min-h-screen flex-col bg-background" data-base={base}
      data-studio={product ? undefined : "company"} ref={frame} onClickCapture={releaseControl}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60]">Skip to content</a>
      <Navigation initialTone={base} />
      <StudioPaper product={product?.colors}>
        <PageOutlet />
        {path === "/" ? (
          <footer className="home-footer">
            <FocusRing className="home-wrap">
              <a href="#root"><img src={company.logo.mark.src96} alt="" width="32" height="32" />{copyright()}</a>
              <nav aria-label="Footer">
                <Link to="/company">Company</Link>
                <Link to="/support">Support</Link>
                <Link to="/contact" aria-label="Contact us">Contact</Link>
                <a href="#root" aria-label="Back to top"><ArrowUp size={18} /></a>
              </nav>
            </FocusRing>
          </footer>
        ) : <footer className="site-end" data-tone={tail}>
          <FocusRing className="page-container">
            {next && <Link to={next[2]} className="next-page">
              <span><small>{next[0]}</small>{next[1]}</span><ArrowUpRight />
            </Link>}
            <div className="end-links">
              <p>{base === "vd" ? <Link to="/" className="gap-3">{credit}</Link> : credit}</p>
              <nav aria-label="Footer">
                {footerLinks.map(l =>
                  <Link key={l.path} to={l.path} aria-current={base === "vd" && path === l.path ? "page" : undefined}>{l.label}</Link>)}
              </nav>
            </div>
          </FocusRing>
        </footer>}
      </StudioPaper>
    </div>
  );
}
