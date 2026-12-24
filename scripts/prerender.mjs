// Prerenders every page in src/lib/routes.ts after `vite build`, so GitHub Pages answers each URL with status 200
// and its own title, description and link-preview tags. It also writes:
//   404.html      the branded not-found page, served by GitHub Pages for unknown paths with status 404
//   redirect stubs at each old URL in `redirects` (meta refresh, canonical, script and a visible link)
//   sitemap.xml   company pages including Midnight Alibi. The portfolio has /brandon/sitemap.xml.
// Needs Chromium for Playwright (`npx playwright install chromium`; CI installs it in deploy.yml).
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import { serveDist } from "./serve-dist.mjs";
import { routes, redirects, manifestProblems, canonicalUrl, SITE_URL } from "../src/lib/routes.ts";
import { pageJsonLd } from "../src/lib/structuredData.ts";

const root = path.resolve(import.meta.dirname, "..", "dist");
const NOT_FOUND_TITLE = "Page not found · Zweifel Tech LLC";

const problems = manifestProblems();
if (problems.length) {
  console.error(`Route manifest problems:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function snapshot(page, base, urlPath, expectedTitle) {
  const errors = [];
  const onError = (e) => errors.push(e.message);
  page.on("pageerror", onError);
  await page.goto(`${base}${urlPath}`, { waitUntil: "networkidle" });
  await page.waitForFunction((t) => document.title === t, expectedTitle, { timeout: 15000 });
  await page.waitForFunction(() => !document.querySelector("#main .page-loading"), null, { timeout: 15000 });
  page.off("pageerror", onError);
  if (errors.length) throw new Error(`${urlPath}: ${errors.join("; ")}`);
  // Keep the static snapshot still. Only the interactive page runs entrance effects.
  const html = await page.evaluate(() => {
    const root = document.documentElement.cloneNode(true);
    const node = root.querySelector("main");
    node.setAttribute("data-snapshot", "");
    // The still page can reuse the first pair of bands. Avoid serializing
    // another 76 long paths for each screen of a guide.
    const [first, ...copies] = root.querySelectorAll(".paper-flux svg");
    if (copies.length) {
      const groups = Array.from(first.children);
      groups.forEach((group, i) => { group.id = "paper-strands-" + i; });
      for (const layer of copies) {
        layer.replaceChildren(...groups.map(group => {
          const use = document.createElementNS(first.namespaceURI, "use");
          use.setAttribute("href", "#" + group.id);
          return use;
        }));
      }
    }
    // A rolling number holds its value for screen readers and its digits for the animation, so 80 saves
    // as "800" and 189 as "189189". Save only the value, with a space before a unit in the next element.
    // The page draws the animation again when it loads.
    for (const ticker of node.querySelectorAll(".fox-ticker")) {
      ticker.textContent = ticker.querySelector(".fox-ticker__spoken").textContent;
      if (ticker.nextSibling?.nodeType === Node.ELEMENT_NODE) ticker.after(" ");
    }
    // An animated product name holds its text for screen readers and again as letters, so "Midnight" saves
    // as "MidnightMidnight". Save the text only, with a space before the line break.
    for (const name of node.querySelectorAll(".fox-letter-reveal")) {
      name.textContent = name.querySelector(".fox-letter-reveal__source")?.textContent ?? name.textContent;
      if (name.nextSibling?.nodeType === Node.ELEMENT_NODE) name.after(" ");
    }
    // A prerendered contact form has no submit handler yet.
    node.querySelector(".inquiry-form button[type=submit]")?.setAttribute("disabled", "");
    return root.outerHTML;
  });
  return `<!DOCTYPE html>\n${html}\n`;
}

// Midnight Alibi has its own HTML outside React. Read the actual titles and descriptions
// without executing game scripts or rewriting the hand-authored and generated source files.
async function gamePage(page, url) {
  const pathname = new URL(url).pathname;
  const html = await readFile(path.join(root, "../public", pathname, "index.html"), "utf8");
  const metadata = await page.evaluate(source => {
    const doc = new DOMParser().parseFromString(source, "text/html");
    return {
      title: doc.title,
      description: doc.querySelector('meta[name="description"]')?.content,
      canonical: doc.querySelector('link[rel="canonical"]')?.href,
    };
  }, html);
  if (!metadata.title || !metadata.description || metadata.canonical !== url || !html.includes("</head>")) {
    throw new Error(`Missing or mismatched game page metadata: ${url}`);
  }
  const json = pageJsonLd({ ...metadata, path: pathname.slice(0, -1), section: "projects" });
  return html.replace("</head>", () => `  <script id="page-jsonld" type="application/ld+json">${json}</script>\n</head>`);
}

const gameUrls = await staticPages(path.join(root, "midnight-alibi"), `${SITE_URL}/midnight-alibi/`);
const { server, port } = await serveDist({ root, spa: true });
const base = `http://127.0.0.1:${port}`;
const browser = await chromium.launch();
const pages = new Map();
try {
  const page = await browser.newPage();
  for (const url of gameUrls) pages.set(new URL(url).pathname, await gamePage(page, url));
  for (const r of routes) pages.set(r.path, await snapshot(page, base, r.path, r.title));
  pages.set("404", await snapshot(page, base, "/this-page-does-not-exist", NOT_FOUND_TITLE));
} finally {
  await browser.close();
  server.close();
}

// Write only after every page rendered, so the SPA server above always served the untouched shell.
for (const [p, html] of pages) {
  const file = p === "404" ? path.join(root, "404.html") : path.join(root, p, "index.html");
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}

for (const { from, to } of redirects) {
  const target = canonicalUrl(to);
  const rel = to === "/" ? "/" : `${to}/`;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved · Zweifel Tech LLC</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${escapeHtml(target)}">
<meta http-equiv="refresh" content="0; url=${escapeHtml(rel)}">
<script>location.replace(${JSON.stringify(rel)} + location.search + location.hash)</script>
</head>
<body>
<p>This page has moved to <a href="${escapeHtml(rel)}">${escapeHtml(target)}</a>.</p>
</body>
</html>
`;
  const file = path.join(root, from, "index.html");
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}

// The static Midnight Alibi pages: every folder under dist/midnight-alibi with an index.html
async function staticPages(dir, urlBase) {
  const out = [];
  try {
    await stat(path.join(dir, "index.html"));
    out.push(urlBase);
  } catch {
    // no page here
  }
  for (const entry of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    if (entry.isDirectory() && entry.name !== "assets") out.push(...(await staticPages(path.join(dir, entry.name), `${urlBase}${entry.name}/`)));
  }
  return out;
}

async function writeSitemap(dir, urls) {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${escapeHtml(u)}</loc></url>`).join("\n")}
</urlset>
`;
  await writeFile(path.join(root, dir, "sitemap.xml"), sitemap);
}

const companyUrls = routes.filter(r => r.section !== "personal").map(r => canonicalUrl(r.path));
const personalUrls = routes.filter(r => r.section === "personal").map(r => canonicalUrl(r.path));
await writeSitemap(".", [...companyUrls, ...gameUrls]);
await writeSitemap("brandon", personalUrls);
console.log(`Prerendered ${routes.length} pages and 404.html, wrote ${redirects.length} redirects and sitemaps for ${companyUrls.length + gameUrls.length} company and ${personalUrls.length} personal URLs.`);
