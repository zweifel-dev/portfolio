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

Home opens on Foxtrail. As visitors scroll through the sample report, each ring in the chart represents 100 agent runs. The totals come from the invoice routing and support triage rows in `public/brand/foxtrail-agents.webp`. The page also features the puzzle book, the room planner and an interactive example from the approval guide. The directory at `/guides` uses `src/lib/guides.ts` for titles, topics and shortcuts into the seven guides at their existing `/method` URLs.

Consulting and training at `/services` presents all three offerings in reading order. Links such as `/services?service=ai-training` jump to the corresponding example, plan, exercise and related guide. The pilot streams in `src/components/ServiceScenes.tsx` use the October cohorts from Foxtrail's public [sample report](https://foxtrail.tech/sample-report). Update the counts alongside `src/components/FoxtrailExample.tsx` when the sample changes.

Home, Products, Company and Support share `src/lib/projects.ts`. The homepage carousel starts with Foxtrail. The Products shelf includes Foxtrail’s silent tour, a sample coding assistant conversation, a two-clue mystery, the puzzle book and an adjustable room plan. Use `/projects?product=vulpen-design` to open a specific demo. Add `&view=cover`, `&view=feature` or `&view=about` to link to other views. The Company dial connects products to design decisions and includes guides, consulting and contact links. The Foxtrail example follows a missing receipt from ticket to deployment.

The guides and personal case studies use `StepMap` for interactive walkthroughs. The full chapters, timelines and case studies use native disclosures. Keep their contents in the prerendered HTML and respect reduced motion when adding transitions. The personal site remains directly available at `/brandon` and has its own navigation.

## Brand and motion

Company pages use navy and gold. Each product keeps its own palette in `src/index.css`, scoped to its previews in `src/showcase.css`. The colors come from Foxtrail's `web/shared/src/tokens/theme.css`, Midnight Alibi's `public/midnight-alibi/assets/site.css` and Vulpen Design's `src/ui/styles.css`. The site tests verify the rendered colors.

The carousel advances only on user input. The pause control stops continuous motion, and the system reduced-motion setting disables it by default. `src/components/Scene.tsx` uses Motion springs to move the background layers with the pointer on Products, Consulting and Company. Shared transitions and the guide navigation are in `src/motion.css`.

## Product imagery

The Foxtrail images in `public/brand/` come from `deploy/website/site/public/img/` in the Foxtrail repository. To refresh them, copy `logo.png`, `og.png` and `overview-mobile.webp` as `foxtrail.png`, `foxtrail-overview.png` and `foxtrail-overview-mobile.webp` respectively. Use the public screenshots with sample data. Copy `overview.webp` and `agents.webp` as `foxtrail-dashboard.webp` and `foxtrail-agents.webp` for the homepage. The silent video and poster are copies of `video/tour.mp4` and `img/tour-poster.webp` from the same public folder, named `foxtrail-tour.mp4` and `foxtrail-tour.webp` here.

The sample mystery uses portraits from `public/midnight-alibi/assets/suspects/` and the manor backdrop from the same game. The matching kitchen images in `public/brand/vulpen-plan.jpg` and `vulpen-3d.jpg` come from `src/assets/landing/plan.jpg` and `view3d.jpg` in Vulpen Design.

## Deployment

Pushes to `main` trigger a GitHub Actions workflow that builds and deploys to GitHub Pages. The workflow copies `CNAME` and `.nojekyll` into the build output and generates a `404.html` for SPA routing.
