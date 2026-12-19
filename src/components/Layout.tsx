import { useLayoutEffect, useRef, type MouseEvent } from "react";
import { useLocation } from "react-router-dom";
import Link from "@/components/PageLink";
import { ArrowUpRight } from "lucide-react";
import Navigation from "./Navigation";
import PageOutlet from "./PageOutlet";
import { company, copyright } from "@/lib/company";
import { navItems } from "@/lib/routes";
import { guides, methodPath } from "@/lib/guides";
import { activeProjects, productAt, productPath } from "@/lib/projects";
import "./frame.css";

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
    const update = () => {
      const edge = header.offsetHeight + 2;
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
        const light = (value: string) => value === "paper" || value === "read";
        header.toggleAttribute("data-fade", !!header.dataset.tone && light(header.dataset.tone) === light(tone));
        header.dataset.tone = tone;
      }
      label.textContent = current?.dataset.label || header.querySelector("a[aria-current]")?.textContent || "";
    };
    const watch = () => {
      observer?.disconnect();
      const top = header.offsetHeight + 2;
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
    return () => { changes.disconnect(); observer.disconnect(); end.disconnect(); window.removeEventListener("resize", watch); };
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
  if (path === "/") return ["Company", "About Zweifel Tech", "/company"];
  if (path === "/services") return ["Consulting", "Get in touch", "/contact?topic=engagement"];
  if (path === "/services/ai-training") return ["AI Lab", "Suggest an experiment", "/contact?topic=training"];
  if (path.startsWith("/services/")) return ["Consulting", "Talk through a project", "/contact?topic=engagement"];
}

// A quick tap or keyboard activation may never paint the CSS :active state.
function releaseControl(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const control = event.target.closest("a[href], button:enabled, summary");
  if (!control || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const tokens = getComputedStyle(document.documentElement);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  control.animate(
    [reduced ? { opacity: .64 } : { opacity: .68, scale: ".97" }, {}],
    { duration: parseFloat(tokens.getPropertyValue("--motion-quick")), easing: tokens.getPropertyValue("--ease-out"), id: "press" },
  );
}

export default function Layout() {
  const path = useLocation().pathname.replace(/\/+$/, "") || "/";
  const frame = useSectionColors(path);
  const guide = path.startsWith("/method") || path === "/guides";
  const product = productAt(path);
  const base = guide ? "read" : path === "/services" ? "paper" : product?.colors ?? "navy";
  const tail = product?.colors ?? (path === "/" || path === "/company" ? "navy" : path === "/services" ? "paper" : "read");
  const next = ending(path);
  const footerLinks = [
    ...activeProjects.map(p => ({ path: productPath(p), label: p.name })),
    ...navItems("primary").filter(item => item.section !== "projects"),
    ...navItems("footer"),
    { path: "/contact", label: "Contact" },
  ];
  return (
    <div className="company-frame flex min-h-screen flex-col bg-background" data-base={base} ref={frame} onClickCapture={releaseControl}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60]">Skip to content</a>
      <Navigation />
      <main id="main" className="flex-1"><PageOutlet /></main>
      <footer className="site-end" data-tone={tail}>
        <div className="page-container">
          {next && <Link to={next[2]} className="next-page">
            <span><small>{next[0]}</small>{next[1]}</span><ArrowUpRight />
          </Link>}
          <div className="end-links">
            <p><img src={company.logo.mark.src96} alt="" width="34" height="34" loading="lazy" />{copyright()}</p>
            <nav aria-label="Footer">
              {footerLinks.map(l =>
                <Link key={l.path} to={l.path}>{l.label}</Link>)}
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
