// The site's one list of pages. It drives the router (App.tsx), page titles and link previews (PageMeta),
// the navigation, the prerender step, redirects and sitemap.xml (scripts/prerender.mjs).
// Keep this file free of `@/` imports and JSX: scripts/prerender.mjs loads it directly with Node.
import { lazy } from "react";
import { activeProjects, foxDeliveryArt, productPath } from "./projects.ts";
import { guides, methodPath } from "./guides.ts";
import type { ComponentType, LazyExoticComponent } from "react";

export type Section = "company" | "services" | "method" | "projects" | "personal";

/** A lazily loaded page that can also be loaded ahead of the first render (see src/main.tsx). */
export type PageComponent = LazyExoticComponent<ComponentType> & { preload: () => Promise<void> };

export interface RouteEntry {
  path: string;
  component: PageComponent;
  title: string;
  description: string;
  ogImage?: string;
  nav?: { area: "primary" | "footer"; label: string; order: number };
  section: Section;
  prerender?: boolean;
}

export interface RedirectEntry {
  from: string;
  to: string;
}

export const SITE_URL = "https://zweifel.tech";
export const DEFAULT_OG_IMAGE = "/brand/og-default.png";

type PageModule = { default: ComponentType };

/**
 * React.lazy with a preload hook. Once preloaded, the page renders on the first pass instead of showing the
 * loading spinner, so the prerendered HTML is replaced by identical content without a flash.
 */
function page(loader: () => Promise<PageModule>): PageComponent {
  let loaded: PageModule | undefined;
  const load = () => loader().then((m) => (loaded = m));
  // A thenable that resolves synchronously when the module is already loaded, so React does not suspend
  const component = lazy(() =>
    loaded ? ({ then: (resolve: (m: PageModule) => void) => resolve(loaded) } as unknown as Promise<PageModule>) : load()
  );
  return Object.assign(component, { preload: () => load().then(() => undefined) });
}

const Home = page(() => import("../pages/Home"));
const ServicesIndex = page(() => import("../pages/services/ServicesIndex"));
const SoftwareArchitecture = page(() => import("../pages/services/SoftwareArchitecture"));
const AiSdlc = page(() => import("../pages/services/AiSdlc"));
const AiTraining = page(() => import("../pages/services/AiTraining"));
const Guides = page(() => import("../pages/Guides"));
const MethodPage = page(() => import("../pages/method/MethodPage"));
const MidnightAlibi = page(() => import("../pages/midnight-alibi/MidnightAlibi"));
const Projects = page(() => import("../pages/Projects"));
const Company = page(() => import("../pages/Company"));
const Support = page(() => import("../pages/Support"));
const Contact = page(() => import("../pages/Contact"));
const PersonalAbout = page(() => import("../pages/personal/About"));
const PersonalWork = page(() => import("../pages/personal/Work"));
const PersonalContact = page(() => import("../pages/personal/Contact"));
const AIAugmentedSDLC = page(() => import("../pages/AIAugmentedSDLC"));
const TeamScalingLeadership = page(() => import("../pages/TeamScalingLeadership"));
const DeltaFrameworkImplementation = page(() => import("../pages/DeltaFrameworkImplementation"));
const Reflections = page(() => import("../pages/Reflections"));

export const routes: RouteEntry[] = [
  {
    path: "/",
    component: Home,
    title: "Zweifel Tech LLC · Software, AI SDLC guides and consulting",
    description:
      "Explore Foxtrail for AI SDLC metrics, Midnight Alibi, Vulpen Design and Clever Fox UI. Read our guides to software delivery with AI.",
    section: "company",
  },
  {
    path: "/services",
    component: ServicesIndex,
    title: "Consulting and AI Lab · Zweifel Tech LLC",
    description:
      "Explore software design, AI pilots and hands-on experiments with AI delivery metrics.",
    nav: { area: "primary", label: "Consulting & AI Lab", order: 3 },
    section: "services",
  },
  {
    path: "/services/software-architecture",
    component: SoftwareArchitecture,
    title: "Software design, architecture and scale · Zweifel Tech LLC",
    description:
      "Go from idea to a working, well-structured product quickly, then scale it: architecture reviews, rapid builds and platform modernization.",
    section: "services",
  },
  {
    path: "/services/ai-sdlc",
    component: AiSdlc,
    title: "AI pilot for engineering teams · Zweifel Tech LLC",
    description:
      "Run a pilot with one team, compare its results and decide which tasks are ready for AI assistance.",
    section: "services",
  },
  {
    path: "/services/ai-training",
    component: AiTraining,
    title: "AI Lab · Zweifel Tech LLC",
    description:
      "Try an AI SDLC experiment with sample data. See how retries and human effort affect the cost of a successful delivery.",
    section: "services",
  },
  {
    path: "/guides",
    component: Guides,
    title: "AI SDLC guides · Zweifel Tech LLC",
    description:
      "Practical guides to setting up AI coding agents, checking their work and measuring how software delivery changes.",
    nav: { area: "primary", label: "AI guides", order: 2 },
    section: "method",
  },
  ...guides.map(guide => ({
    path: methodPath(guide.slug),
    component: MethodPage,
    title: `${guide.title} · AI guides · Zweifel Tech LLC`,
    description: guide.description,
    section: "method" as const,
  })),
  ...activeProjects.map((product, index): RouteEntry => ({
    path: productPath(product),
    component: product.colors === "ma" ? MidnightAlibi : Projects,
    title: `${product.name} · ${product.category} · Zweifel Tech LLC`,
    description: product.description,
    ogImage: { ft: foxDeliveryArt.large, ma: "/midnight-alibi/assets/og-image.jpg", vd: "/brand/kitchen.webp", cf: "/brand/clever-fox-share.webp" }[product.colors],
    nav: index === 0 ? { area: "primary", label: "Products", order: 1 } : undefined,
    section: "projects",
  })),
  {
    path: "/company",
    component: Company,
    title: "Company · Zweifel Tech LLC",
    description:
      "A small, veteran-owned software business in Illinois: our services, products, mailing address and how to reach us.",
    nav: { area: "primary", label: "Company", order: 4 },
    section: "company",
  },
  {
    path: "/support",
    component: Support,
    title: "Support · Zweifel Tech LLC",
    description:
      "Get support for Foxtrail, Midnight Alibi, Vulpen Design and Clever Fox UI. Find documentation, privacy policies, terms and data deletion instructions.",
    nav: { area: "footer", label: "Support", order: 1 },
    section: "company",
  },
  {
    path: "/contact",
    component: Contact,
    title: "Contact · Zweifel Tech LLC",
    description:
      "Start a new engagement with Zweifel Tech LLC, or reach product support, press and partnerships by email at brandon@zweifeltech.com.",
    section: "company",
  },
  {
    path: "/brandon",
    component: PersonalAbout,
    title: "About · Brandon Zweifel",
    description:
      "Brandon Zweifel shares his path from Army intelligence to engineering leadership and case studies on software, data and AI.",
    section: "personal",
  },
  {
    path: "/brandon/work",
    component: PersonalWork,
    title: "Work · Brandon Zweifel",
    description:
      "Leadership case studies by Brandon Zweifel on agent-augmented delivery, scaling a team through change and building a data culture.",
    section: "personal",
  },
  {
    path: "/brandon/work/ai-augmented-sdlc",
    component: AIAugmentedSDLC,
    title: "The AI-Augmented SDLC Organization · Brandon Zweifel",
    description:
      "A case study: agents draft at every stage of the software lifecycle while engineers review, decide and own what ships.",
    section: "personal",
  },
  {
    path: "/brandon/work/team-scaling-leadership",
    component: TeamScalingLeadership,
    title: "Scaling a Team Through Change · Brandon Zweifel",
    description:
      "A case study: growing an R&D team from 15 to more than 65 people through a merger, remote work and the AI transition.",
    section: "personal",
  },
  {
    path: "/brandon/work/delta-framework-implementation",
    component: DeltaFrameworkImplementation,
    title: "Building a Data Culture with DELTA Plus · Brandon Zweifel",
    description:
      "A case study: using the DELTA Plus model to turn post-merger data into trusted, shared infrastructure that made AI agents possible.",
    section: "personal",
  },
  {
    path: "/brandon/reflections",
    component: Reflections,
    title: "Reflections · Brandon Zweifel",
    description:
      "Short reflections by Brandon Zweifel on leading the AI transition, building before asking a team to adopt, and teams that change well.",
    section: "personal",
  },
  {
    path: "/brandon/contact",
    component: PersonalContact,
    title: "Contact · Brandon Zweifel",
    description:
      "Contact Brandon Zweifel by email or LinkedIn about engineering leadership, agentic AI or speaking engagements.",
    section: "personal",
  },
];

// Old URLs that still have links pointing at them (LinkedIn, résumés, search results). Each lands on its new page in one hop.
export const redirects: RedirectEntry[] = [
  { from: "/projects", to: productPath(activeProjects[0]) },
  { from: "/products", to: productPath(activeProjects[0]) },
  { from: "/method/measurements", to: "/method/measurement" },
  { from: "/about", to: "/brandon" },
  { from: "/reflections", to: "/brandon/reflections" },
  { from: "/research", to: "/method" },
  { from: "/prove-pattern", to: "/method/prove" },
  { from: "/ai-development-lab", to: "/services/ai-training" },
  { from: "/ai-augmented-sdlc", to: "/brandon/work/ai-augmented-sdlc" },
  { from: "/team-scaling-leadership", to: "/brandon/work/team-scaling-leadership" },
  { from: "/delta-framework-implementation", to: "/brandon/work/delta-framework-implementation" },
  { from: "/ai-augmented-data-org", to: "/brandon/work/ai-augmented-sdlc" },
  { from: "/experity-analytic-assessment", to: "/brandon/work" },
  { from: "/ma-feature-parity", to: "/brandon/work" },
  { from: "/enterprise-data-transformation", to: "/brandon/work" },
  { from: "/ma-integration-strategy", to: "/brandon/work" },
  { from: "/enterprise-data-platform", to: "/brandon/work" },
];

export const findRoute = (path: string) => routes.find((r) => r.path === path);

/**
 * The public URL of a page. GitHub Pages serves each page from a folder (dist/services/index.html) and answers
 * /services with a 301 to /services/, so the slash form is the address that actually returns the page.
 */
export const canonicalUrl = (path: string) => `${SITE_URL}${path === "/" ? "/" : `${path}/`}`;

export const navItems = (area: "primary" | "footer") =>
  routes
    .filter((r) => r.nav?.area === area)
    .sort((a, b) => a.nav.order - b.nav.order)
    .map((r) => ({ path: r.path, label: r.nav.label, section: r.section }));

/** Problems with the manifest, empty when it is valid. The prerender step fails the build on any. */
export function manifestProblems(): string[] {
  const problems: string[] = [];
  const seen = (key: (r: RouteEntry) => string, label: string) => {
    const counts = new Map<string, number>();
    for (const r of routes) counts.set(key(r), (counts.get(key(r)) ?? 0) + 1);
    for (const [k, n] of counts) if (n > 1) problems.push(`${label} used ${n} times: ${k}`);
  };
  seen((r) => r.path, "path");
  seen((r) => r.title, "title");
  seen((r) => r.description, "description");
  for (const r of routes) {
    if (r.path !== r.path.toLowerCase()) problems.push(`path not lowercase: ${r.path}`);
    if (r.path !== "/" && r.path.endsWith("/")) problems.push(`path has a trailing slash: ${r.path}`);
    const len = r.description.length;
    if (len < 70 || len > 160) problems.push(`description is ${len} characters (70 to 160): ${r.path}`);
  }
  const paths = new Set(routes.map((r) => r.path));
  for (const { from, to } of redirects) {
    if (paths.has(from)) problems.push(`redirect source is also a page: ${from}`);
    if (!paths.has(to)) problems.push(`redirect target is not a page: ${from} -> ${to}`);
  }
  return problems;
}
