# zweifel.tech

Company site for Zweifel Tech LLC, featuring [Foxtrail](https://foxtrail.tech), [Midnight Alibi](https://zweifel.tech/midnight-alibi/), [Vulpen Design](https://vulpendesign.com) and [Clever Fox UI](https://cleverfox.zweifel.tech). Brandon Zweifel's personal site lives at [`/brandon`](https://zweifel.tech/brandon/).

**Live site:** [zweifel.tech](https://zweifel.tech)

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build:** Vite 5
- **Styling:** Tailwind CSS 3 + shadcn/ui (Radix UI)
- **Interactions** use Motion 12, Clever Fox components and native HTML disclosures. The installed Clever Fox sources and their version lock live in `src/components/clever-fox/`.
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

The homepage and Consulting index share the cream background, waves and `DotWeave` texture from `StudioPaper`. The homepage opens with the Zweifel Tech emblem and a short introduction. The product accordion starts with Foxtrail. Selecting a product changes its illustration and description, and visitors can open a demo in the same row. The company colors, featured guides, consulting links and footer stay consistent.

The AI SDLC directory at `/guides` shares its list with the chapter navigation at the existing `/method` URLs. Titles, topics and shortcuts live in `src/lib/guides.ts`. The selected topic stays in the directory URL. The seven covers in `src/components/GuideArt.tsx` appear in the directory, the reader and the homepage selection. The measurement guide includes first-pass accuracy with a Wilson interval, workflow reliability and cost per correct delivery. At `/method/measurement#rework`, `AgentReturns.tsx` compares a fresh retry with a retry that includes a failing test. Only returned tickets reach the next attempt. The sliders in `src/components/method/MeasurementLab.tsx` use illustrative data. Keep citations pointed at the public full text.

Consulting and AI Lab at `/services` covers AI pilots, software design and self-guided experiments. The AI Lab keeps the existing `/services/ai-training` URL and `training` contact topic. Links such as `/services?service=ai-training` jump to the corresponding chapter. The pilot streams in `src/components/ServiceScenes.tsx` use the October cohorts from Foxtrail's public [sample report](https://foxtrail.tech/sample-report). Update the counts alongside `src/components/FoxtrailExample.tsx` when the sample changes.

The Consulting index and mobile Support page use `SectionNav` with Clever Fox `PillNav` to link to sections. Keep the destination IDs and native links in the prerendered page. `ServiceRoom` adds a separate magnifier to the kitchen comparison on the homepage and consulting pages. `GlassSurface` uses HTML in canvas where supported and a CSS lens elsewhere. Press Escape to return to the previous split.

Home, Products, Company and Support share `src/lib/projects.ts`. The Products menu opens one page per product at `/products/foxtrail`, `/products/midnight-alibi`, `/products/vulpen-design` and `/products/clever-fox-ui`. Each page has a direct link to the product and its own interactive examples. Foxtrail leads with a comparison of time, cost and delivery success with and without AI. Old `/projects` links with a product slug or view still reach the relevant example. The Company dial links each product to the company’s work.

Shared motion durations, staggering and easing live in `src/index.css`. The default selection spring is set in `src/App.tsx`.

The guides and personal case studies use `StepMap` for interactive walkthroughs. The full chapters, timelines and case studies use native disclosures. Keep their contents in the prerendered HTML and respect reduced motion when adding transitions. The personal site remains directly available at `/brandon` and has its own navigation.

## Brand and motion

Company and founder layouts opt in to `src/studio.css` with `data-studio`. The shared header keeps the brand, current route and Contact in the same places across those pages. It uses navy, gold and blue on dark sections and switches to cream with navy text on light sections. Each product keeps its own palette in `src/index.css`, scoped to its previews in `src/showcase.css`. The colors come from Foxtrail's `web/shared/src/tokens/theme.css`, Midnight Alibi's `public/midnight-alibi/assets/site.css`, Vulpen Design's `src/ui/styles.css` and Clever Fox UI's `apps/landing/landing.css`. The site tests verify the rendered colors.

On the homepage, `FluxLines` draws the blue and gold strands behind the emblem. `OrbitField` animates two lights around it while it is in view. The emblem and product illustrations respect the system reduced-motion setting. The shared navigation follows each section’s `data-tone` and `data-label` attributes. Shared styles live in `src/components/frame.css` and homepage styles in `src/pages/home.css`. The guide directory and reading view use a shared navigation component and CSS view transitions where supported.

## Interaction coverage

| Surface | Clever Fox and browser behavior |
| --- | --- |
| Headers, mobile menus, main content and footers | `FocusRing` follows keyboard focus. `PageLink` keeps the current page visible while an internal destination loads, shows progress on a slow request and uses a view transition where supported. External, email and skip links retain browser behavior. |
| Plans, guide questions, support and founder disclosures | Native `details` preserve keyboard activation and prerendered links. The grid row and chevron animate in both directions where the browser supports `::details-content`. |
| Home and demos | `Accordion`, `DisclosurePanel`, `Tabs` and `PreviewLink` handle the product rows, demos, metric views and guide previews. Escape closes the magnifier first, then the demo. |
| Guide steps, filters, case studies and company topics | `RippleButton` and `HoverButton` provide feedback on actions. The stage markers, maturity chart and company dial retain their own selection motion. `usePanelHeight` eases changes in content height. |
| Calculators and contact | `RangeSlider` preserves numeric and keyboard input. The room comparison keeps a full-image drag target. `Select` uses the native picker with enhanced motion where supported. Text fields keep browser autofill and validation. |

`tests/interactions.spec.ts` discovers the non-product routes from the route manifest and includes the 404 page. It checks focus and activation feedback without following external links or sending messages. The site suite also exercises navigation, touch, reduced motion and interruption during transitions.

## Product imagery

Run `node scripts/optimize-previews.mjs` after replacing the originals to regenerate the WebP previews in `public/brand/`. The portfolio loads the smaller files and keeps the full-size report available by link.

The Foxtrail images in `public/brand/` come from `deploy/website/site/public/img/` in the Foxtrail repository. To refresh them, copy `logo.png`, `og.png` and `overview-mobile.webp` as `foxtrail.png`, `foxtrail-overview.png` and `foxtrail-overview-mobile.webp` respectively. Use the public screenshots with sample data. Copy `overview.webp` and `agents.webp` as `foxtrail-dashboard.webp` and `foxtrail-agents.webp`. The additional report still `foxtrail-tour.webp` comes from `img/tour-poster.webp` in the same public folder. The homepage uses the responsive `foxtrail-particles` images and the matching paths in `src/components/FoxtrailArtwork.tsx`.

The sample mystery uses portraits from `public/midnight-alibi/assets/suspects/` and the manor backdrop from the same game. The matching kitchen images in `public/brand/vulpen-plan.jpg` and `vulpen-3d.jpg` come from `src/assets/landing/plan.jpg` and `view3d.jpg` in Vulpen Design.

The Vulpen Design product page pairs Clever Fox `CompareSlider` with `SegmentedControl` to show the two kitchen views. The dimensions and area are a snapshot of Vulpen's Kitchen and laundry template (verified at `c95c695`). When the sample changes, check `resolveRooms` and the project and room summaries from `buildBillOfMaterials` in Vulpen. Update `public/brand/vulpen-kitchen.svg` (one drawing unit per inch), the product images and the net areas in `src/pages/VulpenDesign.tsx` together. The 144-inch and 72-inch rooms share a 4½-inch partition and have a clear depth of 126 inches. Including both exterior walls brings the overall width to 229½ inches. The feature accordion switches drawing sheets, and Help & privacy opens the product links in place.

The Clever Fox UI page shows the free `RippleButton` with its duration on a `RangeSlider`. `src/components/RipplePreview.tsx` holds that demo for the page and the homepage. `src/components/WaveFox.tsx` draws the line field around the fox. Install commands, plans and the list of free components come from the public [library](https://cleverfox.zweifel.tech/library/?tier=Free) and [plans](https://cleverfox.zweifel.tech/pricing) pages. Check them there when a release changes the free components. Leave out prices, version numbers and component counts. `public/brand/clever-fox-share.webp` is a 1200 × 630 picture of the Clever Fox UI home page.

## Deployment

Pushes to `main` trigger a GitHub Actions workflow that builds and deploys to GitHub Pages. The workflow copies `CNAME` and `.nojekyll` into the build output and generates a `404.html` for SPA routing.
