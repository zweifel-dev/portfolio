# zweifel.tech

Company site for Zweifel Tech LLC, featuring [Foxtrail](https://foxtrail.tech), [Midnight Alibi](https://zweifel.tech/midnight-alibi/) and [Vulpen Design](https://vulpendesign.com). Brandon Zweifel's personal site lives at [`/brandon`](https://zweifel.tech/brandon/).

**Live site:** [zweifel.tech](https://zweifel.tech)

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build:** Vite 5
- **Styling:** Tailwind CSS 3 + shadcn/ui (Radix UI)
- **Interactions** use Motion 12, Embla Carousel 8 and native HTML disclosures.
- **Routing** uses React Router 6 with prerendered HTML for every route.
- **Hosting:** GitHub Pages

## Getting Started

Use Node 22.18+ for the TypeScript route manifest. On Node 22.16, set `NODE_OPTIONS=--experimental-strip-types` before building.

```bash
npm install
npx playwright install chromium
npm run dev       # Dev server at http://localhost:8080
```

## Scripts

| Command            | Description              |
| ------------------ | ------------------------ |
| `npm run dev`      | Start dev server         |
| `npm run build`    | Production build         |
| `npm run build:dev`| Development build        |
| `npm run preview`  | Preview production build |
| `npm run lint`     | Run ESLint               |
| `npm run test:site`| Run Playwright and axe against the production build |

## Project Structure

```
src/
├── components/       # Layout, Navigation, PageHero, SectionHeading, Portrait, ScrollReveal
│   └── ui/           # shadcn/ui primitives (Radix-based)
├── pages/            # Route-level page components
├── lib/              # Utilities (cn helper) and profile data
└── index.css         # Tailwind config + CSS custom properties
```

## Interactive pages

Home starts with Zweifel Tech. Foxtrail is the first product. Changing products updates the example, artwork, guide selection, consulting links and footer. Each ring in the Foxtrail chart represents 100 agent runs. Totals come from the invoice routing and support triage rows in `public/brand/foxtrail-agents.webp`.

The AI SDLC directory at `/guides` shares its list with the chapter navigation at the existing `/method` URLs. Titles, topics and shortcuts live in `src/lib/guides.ts`. The selected topic stays in the directory URL. The seven covers in `src/components/GuideArt.tsx` appear in the directory, the reader and the homepage selection. The measurement guide includes first-pass accuracy with a Wilson interval, workflow reliability and cost per correct delivery. At `/method/measurement#rework`, `AgentReturns.tsx` compares a fresh retry with a retry that includes a failing test. Only returned tickets reach the next attempt. The sliders in `src/components/method/MeasurementLab.tsx` use illustrative data. Keep citations pointed at the public full text.

Consulting and AI Lab at `/services` covers AI pilots, software design and self-guided experiments. The AI Lab keeps the existing `/services/ai-training` URL and `training` contact topic. Links such as `/services?service=ai-training` jump to the corresponding chapter. The pilot streams in `src/components/ServiceScenes.tsx` use the October cohorts from Foxtrail's public [sample report](https://foxtrail.tech/sample-report). Update the counts alongside `src/components/FoxtrailExample.tsx` when the sample changes.

Home, Products, Company and Support share `src/lib/projects.ts`. The Products menu opens one page per product at `/products/foxtrail`, `/products/midnight-alibi` and `/products/vulpen-design`. Each page has a direct link to the product and its own interactive examples. Foxtrail leads with a comparison of time, cost and delivery success with and without AI. Old `/projects` links with a product slug or view still reach the relevant example. The Company dial links each product to the company’s work.

Shared motion durations, staggering and easing live in `src/index.css`. The default selection spring is set in `src/App.tsx`.

The guides and personal case studies use `StepMap` for interactive walkthroughs. The full chapters, timelines and case studies use native disclosures. Keep their contents in the prerendered HTML and respect reduced motion when adding transitions. The personal site remains directly available at `/brandon` and has its own navigation.

## Brand and motion

Company pages use navy and gold. Each product keeps its own palette in `src/index.css`, scoped to its previews in `src/showcase.css`. The colors come from Foxtrail's `web/shared/src/tokens/theme.css`, Midnight Alibi's `public/midnight-alibi/assets/site.css` and Vulpen Design's `src/ui/styles.css`. The site tests verify the rendered colors.

The carousel advances only on user input. Decorative motion is time-limited or tied to scrolling. Respect the system reduced-motion setting. The shared navigation follows each section’s `data-tone` and `data-label` attributes. The menu and footer styles live in `src/components/frame.css`. The guide directory and reading view use a shared navigation component and CSS view transitions where supported.

## Product imagery

Run `node scripts/optimize-previews.mjs` after replacing the originals to regenerate the WebP previews in `public/brand/`. The portfolio loads the smaller files and keeps the full-size report available by link.

The Foxtrail images in `public/brand/` come from `deploy/website/site/public/img/` in the Foxtrail repository. To refresh them, copy `logo.png`, `og.png` and `overview-mobile.webp` as `foxtrail.png`, `foxtrail-overview.png` and `foxtrail-overview-mobile.webp` respectively. Use the public screenshots with sample data. Copy `overview.webp` and `agents.webp` as `foxtrail-dashboard.webp` and `foxtrail-agents.webp` for the homepage. The additional report still `foxtrail-tour.webp` comes from `img/tour-poster.webp` in the same public folder.

The sample mystery uses portraits from `public/midnight-alibi/assets/suspects/` and the manor backdrop from the same game. The matching kitchen images in `public/brand/vulpen-plan.jpg` and `vulpen-3d.jpg` come from `src/assets/landing/plan.jpg` and `view3d.jpg` in Vulpen Design.

## Deployment

Pushes to `main` trigger a GitHub Actions workflow that builds and deploys to GitHub Pages. The workflow copies `CNAME` and `.nojekyll` into the build output and generates a `404.html` for SPA routing.
