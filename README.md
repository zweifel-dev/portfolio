# zweifel.tech

Company site for Zweifel Tech LLC, featuring [Foxtrail](https://foxtrail.tech), [Midnight Alibi](https://zweifel.tech/midnight-alibi/) and [Vulpen Design](https://vulpendesign.com). Brandon Zweifel's personal site lives at [`/brandon`](https://zweifel.tech/brandon/).

**Live site:** [zweifel.tech](https://zweifel.tech)

## Tech Stack

- **Framework:** React 18 + TypeScript
- **Build:** Vite 5
- **Styling:** Tailwind CSS 3 + shadcn/ui (Radix UI)
- **Animations:** Motion 12
- **Routing:** react-router-dom 6 (client-side SPA)
- **Hosting:** GitHub Pages

## Getting Started

```bash
npm install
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

## Project Structure

```
src/
├── components/       # Layout, Navigation, PageHero, SectionHeading, Portrait, ScrollReveal
│   └── ui/           # shadcn/ui primitives (Radix-based)
├── pages/            # Route-level page components
├── lib/              # Utilities (cn helper) and profile data
└── index.css         # Tailwind config + CSS custom properties
```

## Product listings

Home, Projects, Company and Support share the product details in `src/lib/projects.ts`. The AI adoption page also shows Foxtrail's dashboard and links to the [sample report](https://foxtrail.tech/sample-report).

The Foxtrail images in `public/brand/` come from `deploy/website/site/public/img/` in the Foxtrail repository. To refresh them, copy `logo.png`, `og.png` and `overview-mobile.webp` as `foxtrail.png`, `foxtrail-overview.png` and `foxtrail-overview-mobile.webp` respectively. Use the public screenshots with sample data.

## Deployment

Pushes to `main` trigger a GitHub Actions workflow that builds and deploys to GitHub Pages. The workflow copies `CNAME` and `.nojekyll` into the build output and generates a `404.html` for SPA routing.
