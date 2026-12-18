// Smoke suite for the built site (run `npm run build`, then `npm run test:site`).
// dist/ is served like GitHub Pages: folders answer with their index.html, /folder redirects to /folder/,
// and unknown paths get 404.html with status 404.
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { routes, redirects, canonicalUrl } from "../src/lib/routes";
import { guides } from "../src/lib/guides";
import { methodPages, methodPath } from "../src/lib/method";

const slash = (p: string) => (p === "/" ? "/" : `${p}/`);
const companyRoutes = routes.filter((r) => r.section !== "personal");
const personalRoutes = routes.filter((r) => r.section === "personal");

const hrefs = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));

test.describe("every page", () => {
  for (const r of routes) {
    test(`${r.path} is served with its own title and tags`, async ({ page }) => {
      const res = await page.goto(r.path);
      expect(res?.status()).toBe(200);
      expect(new URL(page.url()).pathname).toBe(slash(r.path));
      await expect(page).toHaveTitle(r.title);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", r.description);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonicalUrl(r.path));
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https:\/\/zweifel\.tech\/.+\.(png|jpg|webp)$/);
      await expect(page.locator("h1")).toHaveCount(1);

      // The prerendered HTML itself carries the title, before any script runs
      const raw = await (await page.request.get(slash(r.path))).text();
      expect(raw).toContain(`<title>${r.title.replace(/&/g, "&amp;")}</title>`);

      // Nothing left invisible by a scroll animation, and no downloads (the Method is read on the site)
      const hidden = await page.locator("main [style*='opacity']").evaluateAll((els) => els.filter((e) => getComputedStyle(e).opacity === "0").length);
      expect(hidden).toBe(0);
      const links = await hrefs(page, "a[href]");
      expect(links.filter((h) => /\.(pdf|docx?)(\?|#|$)/i.test(h))).toEqual([]);
      expect(await page.locator("a[download]").count()).toBe(0);
    });
  }

  test("titles and descriptions are unique", () => {
    expect(new Set(routes.map((r) => r.title)).size).toBe(routes.length);
    expect(new Set(routes.map((r) => r.description)).size).toBe(routes.length);
  });
});

test.describe("redirects", () => {
  for (const { from, to } of redirects) {
    test(`${from} lands on ${to}`, async ({ page }) => {
      await page.goto(from);
      await expect(page).toHaveURL((u) => u.pathname === slash(to) || u.pathname === to);
      await expect(page).toHaveTitle(routes.find((r) => r.path === to)!.title);
    });
  }
});

test("unknown paths get the branded not-found page with status 404", async ({ page }) => {
  const res = await page.goto("/no-such-page");
  expect(res?.status()).toBe(404);
  await expect(page).toHaveTitle("Page not found · Zweifel Tech LLC");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  const links = await hrefs(page, "main a");
  for (const p of ["/", "/services", "/guides", "/projects", "/contact"]) expect(links).toContain(p);
});

test.describe("company pages", () => {
  test("home leads with products and a working example from the approval guide", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText(/./);
    const links = await hrefs(page, "main a");
    for (const p of ["/services/software-architecture", "/services/ai-sdlc", "/services/ai-training", "/guides"]) {
      expect(links).toContain(p);
    }
    await expect(page.getByRole("link", { name: "Open Foxtrail" })).toHaveAttribute("href", "https://foxtrail.tech");
    expect(links).toContain("/midnight-alibi/");
    expect(links).toContain("https://vulpendesign.com");
    const chart = page.locator(".fox-panel");
    await expect(chart).toContainText("Sample data");
    await chart.getByRole("button", { name: "Cost" }).click();
    await expect(chart).toContainText("27.8% lower");
    await page.keyboard.press("ArrowRight");
    await expect(chart).toContainText("92.3%");
    await page.getByRole("button", { name: "Pause motion" }).click();
    await expect(page.locator(".flow-pulse").first()).toHaveCSS("animation-play-state", "paused");
    await page.getByRole("button", { name: "Play motion" }).click();
    await expect(page.locator(".service-options")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "All services" })).toHaveCount(0);
    await page.getByRole("button", { name: "Grant access" }).click();
    await expect(page.locator("#guides")).toContainText("Separate approval required");
    await page.getByRole("link", { name: "Read the approval guide" }).click();
    await expect(page.getByRole("heading", { name: "Grant access", exact: true })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "AI guides" })).toHaveAttribute("aria-current", "page");
  });

  test("the consulting page owns the interactive plans and keeps the selected workshop", async ({ page }) => {
    await page.goto("/services");
    const example = page.locator("#example");
    const exercise = page.getByRole("button", { name: "Exercise", exact: true });
    await exercise.click();
    await example.getByRole("button", { name: /L4/ }).click();
    await expect(example).toContainText("Adaptive");
    await example.getByRole("button", { name: "Sample results" }).click();
    await example.getByRole("button", { name: "Cost" }).click();
    await expect(example).toContainText("27.8% lower");
    await page.getByRole("button", { name: "Plan", exact: true }).click();
    await expect(page.locator("#file-page")).toContainText("Baseline");
    await page.getByRole("button", { name: "Software design" }).click();
    await exercise.click();
    await example.getByRole("button", { name: "Prototype" }).click();
    await example.getByRole("checkbox").check();
    await expect(example).toContainText("Ada and Clara");
    await example.getByRole("button", { name: "Game", exact: true }).click();
    await expect(example.getByRole("button", { name: "Reveal a clue" })).toBeVisible();
    await page.getByRole("button", { name: "AI code review workshops" }).click();
    await exercise.click();
    await example.getByRole("button", { name: "Approve" }).click();
    await expect(example).toContainText("even without a coupon");
    await example.getByRole("button", { name: "Request changes" }).click();
    await expect(example).toContainText("first-time customer");
    await expect(page).toHaveURL(/service=ai-training/);
    await expect(page.getByRole("button", { name: "AI code review workshops" })).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await exercise.click();
    await expect(example).toContainText("Only returning customers");
    await page.getByRole("link", { name: "Workshop outline" }).click();
    const related = page.getByRole("navigation", { name: "Guides for reviewing AI code" });
    await expect(related.getByRole("link", { name: "Check an agent’s work" })).toHaveAttribute("href", "/method/prove");
    await page.getByRole("link", { name: "Plan a workshop" }).click();
    await expect(page.locator("select[name=topic]")).toHaveValue("training");
  });

  test("each service lets visitors change the outcome of a worked example", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/services");
    const demo = page.locator("#file-page");
    const choose = (name: string) => demo.getByRole("button", { name, exact: true }).click();
    await expect(demo).toContainText("910 changes");
    await choose("Without AI");
    await expect(demo).toContainText("86.7%");
    await expect(demo).toContainText("420 changes");
    await choose("Replay example");
    await expect(demo).toContainText("420 changes");
    await page.getByRole("button", { name: "Software design" }).click();
    const kitchen = demo.getByRole("slider", { name: "Compare kitchen views" });
    await choose("2D plan");
    await expect(kitchen).toHaveValue("100");
    await choose("3D view");
    await expect(kitchen).toHaveValue("0");
    await page.getByRole("button", { name: "AI code review workshops" }).click();
    await choose("Original rule");
    await expect(demo).toContainText("Blocked");
    await choose("AI edit");
    await expect(demo).toContainText("Try 4");
  });

  test("services index lists the three services", async ({ page }) => {
    await page.goto("/services");
    const links = await hrefs(page, "main a");
    for (const p of ["/services/software-architecture", "/services/ai-sdlc", "/services/ai-training"]) expect(links).toContain(p);
  });

  test("consulting checklists, examples and next steps follow the selected service", async ({ page }) => {
    await page.goto("/services?service=ai-training");
    const main = page.locator("main");
    const checklist = main.getByRole("button", { name: "Checklist", exact: true });
    const readPlan = async (name: string) => {
      await main.getByRole("button", { name: "Plan", exact: true }).click();
      await main.getByText(name + " · Example").click();
    };
    await checklist.click();
    const prep = main.getByRole("region", { name: "Planning a workshop" });
    await prep.getByRole("checkbox").first().check();
    await expect(prep.getByRole("status")).toHaveText("1 of 3 ready");
    await expect(main.getByRole("link", { name: "Plan a workshop" })).toHaveAttribute("href", "/contact?topic=training");
    await readPlan("Review exercise");
    await expect(main.getByText("A retry limit")).toBeVisible();
    await main.getByRole("button", { name: "Software design" }).click();
    await checklist.click();
    await expect(main.getByRole("region", { name: "Planning a first release" }).getByRole("status")).toHaveText("0 of 3 ready");
    await readPlan("Release plan");
    await expect(main.getByText("A room planner")).toBeVisible();
    await main.getByRole("button", { name: "AI pilot" }).click();
    await readPlan("Pilot brief");
    await expect(main.getByText("Bug fixes in checkout")).toBeVisible();
    await expect(main.getByRole("link", { name: /Measure AI/ })).toHaveAttribute("href", "/method/measurement");
    await main.getByRole("button", { name: "AI code review workshops" }).click();
    await checklist.click();
    await expect(prep.getByRole("checkbox").first()).toBeChecked();
  });

  test("every service page has a contact action", async ({ page }) => {
    for (const p of ["/services/software-architecture", "/services/ai-sdlc", "/services/ai-training"]) {
      await page.goto(p);
      expect((await hrefs(page, "main a")).some((h) => h.startsWith("/contact"))).toBe(true);
    }
  });

  test("AI SDLC page links to every Method page and the Foxtrail sample report", async ({ page }) => {
    await page.goto("/services/ai-sdlc");
    const links = await hrefs(page, "main a");
    for (const m of methodPages) expect(links).toContain(methodPath(m.slug));
    expect(links).toContain("https://foxtrail.tech/sample-report");
  });

  test("training page covers audience and learning path", async ({ page }) => {
    await page.goto("/services/ai-training");
    const main = page.locator("main");
    await expect(main).toContainText("Developers");
    await expect(main).toContainText(/tech leads/i);
    await expect(main).toContainText(/managers/i);
    await expect(main).toContainText("Learning path");
    await expect(main).toContainText("Stop after three failures");
    await main.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(main).toContainText("runs once more");
    await main.getByRole("button", { name: "Request changes" }).click();
    await expect(main).toContainText("fourth attempt");
    for (const l of ["L1", "L2", "L3"]) await expect(main).toContainText(l);
    await main.getByRole("button", { name: /L3/ }).click();
    await expect(main.getByText("Agent limits")).toBeVisible();
  });

  test("projects page shows all products with their actions", async ({ page }) => {
    await page.goto("/projects");
    const main = page.locator("main");
    const foxtrail = main.locator("#foxtrail");
    await expect(foxtrail.getByRole("link", { name: "Open Foxtrail" })).toHaveAttribute("href", "https://foxtrail.tech");
    await expect(main).toContainText("Midnight Alibi");
    await expect(main).toContainText("Vulpen Design");
    const links = await hrefs(page, "main a");
    expect(links).toContain("/midnight-alibi/");
    expect(links).toContain("https://vulpendesign.com");
    await expect(main.getByRole("article")).toHaveCount(3);
    await expect(main.locator(".product-viewport")).toHaveCount(0);
    await main.getByRole("button", { name: "Follow the change · Review" }).click();
    await expect(main.getByText("One more test")).toBeVisible();
    await expect(main.getByRole("button", { name: "Review", exact: true })).toBeFocused();
    await main.getByRole("button", { name: "Tour", exact: true }).click();
    await main.getByRole("button", { name: "Follow a change", exact: true }).click();
    await expect(page).toHaveURL(/product=foxtrail/);
    await expect(main.getByText("A receipt went missing")).toBeVisible();
    await main.getByRole("button", { name: "Midnight Alibi", exact: true }).click();
    await main.getByRole("button", { name: "Try a clue in Midnight Alibi" }).click();
    await expect(main.getByRole("button", { name: "Reveal a clue" })).toBeVisible();
    await expect(foxtrail).toBeHidden();
    await main.getByRole("button", { name: "Vulpen Design", exact: true }).click();
    await main.getByRole("button", { name: "Details", exact: true }).click();
    await expect(main.getByText("Inside Vulpen Design")).toBeVisible();
    await main.getByRole("button", { name: "See both views", exact: true }).click();
    const comparison = main.getByRole("slider", { name: "Compare kitchen views" });
    await expect(comparison).toBeVisible();
    await page.reload();
    await expect(comparison).toBeInViewport();
  });

  test("product examples work independently of the gallery demos", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/projects");
    const main = page.locator("main");
    await main.getByRole("button", { name: /Watch the tour/ }).click();
    await expect.poll(() => main.locator("video").evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
    await main.locator("video").evaluate((v: HTMLVideoElement) => v.pause());
    await main.getByRole("button", { name: "Close tour" }).click();
    await main.getByRole("button", { name: "Code search" }).click();
    const choices = main.getByRole("group", { name: "Ask about the checkout example" });
    await choices.getByRole("button", { name: "Glossary" }).click();
    await expect(main.getByText("Team glossary / Paid")).toBeVisible();
    await choices.getByRole("button", { name: "Decisions" }).click();
    await expect(main.getByText("Decision / Receipt timing")).toBeVisible();
    await main.getByRole("button", { name: "Midnight Alibi", exact: true }).click();
    await main.getByRole("button", { name: "Puzzle book" }).click();
    await expect(main.getByRole("link", { name: "Find the book" })).toHaveAttribute("href", "/midnight-alibi/#book");
    await main.getByRole("button", { name: "Vulpen Design", exact: true }).click();
    await main.getByRole("button", { name: "Floor area" }).click();
    await expect(main.getByRole("heading", { name: "Vulpen Design" })).toBeInViewport();
    const width = main.getByRole("slider", { name: /Width/ });
    await width.press("End");
    await expect(main.locator("output")).toContainText("240 sq ft");
    await width.press("Home");
    await expect(main.locator("output")).toContainText("96 sq ft");
  });

  test("mobile product choices, delivery trace and interactive clues", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");
    const stage = page.getByRole("region", { name: "Products" });
    const choose = (name: string) => stage.getByRole("button", { name, exact: true });
    await expect(choose("Vulpen Design")).toBeInViewport();
    await expect(choose("Success")).toBeInViewport();
    await choose("Trace a change").click();
    await choose("Deploy").click();
    await expect(stage).toContainText("The fix is live");
    await choose("Compare deliveries").click();
    await choose("Midnight Alibi").click();
    await choose("Reveal a clue").click();
    await choose("Rule out Clara").click();
    await expect(stage).toContainText("No alibi for Clara yet");
    await choose("Rule out Basil").click();
    await choose("Rule out Ada").click();
    await expect(stage.getByRole("link", { name: /today’s case/ })).toBeVisible();
    await choose("Restart case").click();
    await expect(choose("Reveal a clue")).toBeVisible();
    await choose("Vulpen Design").click();
    await choose("3D view").click();
    const slider = stage.getByRole("slider");
    await expect(slider).toHaveValue("0");
    await slider.press("End");
    await expect(slider).toHaveValue("100");
    await expect(choose("Vulpen Design")).toHaveAttribute("aria-pressed", "true");
    await page.locator("header").getByRole("link", { name: "AI guides" }).click();
    await expect(page.locator("#guides")).toBeInViewport();
    await expect(stage).toHaveAttribute("data-paused", "true");
  });

  test("a metric selected while the main script loads is retained", async ({ page }) => {
    let release!: () => void;
    const waitForTap = new Promise<void>(resolve => { release = resolve; });
    await page.route("**/assets/index-*.js", async route => {
      await waitForTap;
      await route.continue();
    });
    await page.goto("/", { waitUntil: "commit" });
    const panel = page.locator(".fox-panel");
    await expect(page.locator("main[data-snapshot]")).toHaveCount(1);
    await panel.getByRole("button", { name: "Cost" }).click();
    release();
    await expect(panel).toContainText("27.8% lower");
    await expect(page.locator("[data-snapshot]")).toHaveCount(0);
  });

  test("product previews keep the original app palettes", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const stage = page.getByRole("region", { name: "Products" });
    for (const [name, background, ink, accent] of [
      ["Foxtrail", "rgb(14, 14, 16)", "rgb(250, 250, 250)", "rgb(91, 179, 196)"],
      ["Midnight Alibi", "rgb(20, 18, 23)", "rgb(236, 228, 209)", "rgb(214, 165, 77)"],
      ["Vulpen Design", "rgb(1, 14, 47)", "rgb(250, 245, 235)", "rgb(246, 191, 12)"],
    ]) {
      await stage.getByRole("button", { name, exact: true }).click();
      await expect(stage).toHaveCSS("background-color", background);
      const slide = stage.locator("[data-current=true]");
      await expect(slide.getByRole("heading", { name, exact: true })).toHaveCSS("color", ink);
      await expect(slide.locator(".spot-action")).toHaveCSS("background-color", accent);
    }
    const panel = stage.locator(".fox-panel");
    await expect(panel).toHaveCSS("background-color", "rgb(24, 24, 27)");
    await expect(panel.locator(".metric-bar").first()).toHaveCSS("background-color", "rgb(91, 179, 196)");
    await expect(panel.locator(".metric-bar").last()).toHaveCSS("background-color", "rgb(143, 199, 166)");
    await expect(stage.getByRole("button", { name: "Pause motion" })).toBeHidden();
  });

  test("keeps the selected product aligned across breakpoints with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 850 });
    await page.goto("/");
    await page.getByRole("button", { name: "Vulpen Design" }).click();
    await expect(page.getByRole("slider")).toBeInViewport();
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.getByRole("button", { name: "Vulpen Design" }).press("ArrowLeft");
    await expect(page.getByRole("button", { name: "Midnight Alibi" })).toBeFocused();
    await expect(page.getByRole("button", { name: "Reveal a clue" })).toBeVisible();
    const game = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Midnight Alibi" }) });
    await expect.poll(() => game.evaluate(slide =>
      Math.abs(slide.getBoundingClientRect().left - slide.closest(".product-viewport")!.getBoundingClientRect().left)
    )).toBeLessThan(1);
  });

  test("all product links remain available without JavaScript", async ({ browser, baseURL }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
    try {
      await page.goto("/projects/");
      const products = page.getByRole("article");
      await expect(products).toHaveCount(3);
      for (const article of await products.all()) {
        const link = article.getByRole("link").first();
        await link.scrollIntoViewIfNeeded();
        await expect(link).toBeInViewport();
      }
    } finally {
      await page.close();
    }
  });

  test("company page shows the mailing address and email without repeating the name", async ({ page }) => {
    await page.goto("/company");
    const main = page.locator("main");
    await expect(main).toContainText("Foxtrail");
    await main.getByRole("button", { name: "Contact" }).click();
    await expect(main.getByText("2501 Chatham Rd Ste 5816")).toBeVisible();
    await expect(main).toContainText("Springfield, IL 62704");
    await expect(main).toContainText("brandon@zweifeltech.com");
    expect(((await main.innerText()).match(/Zweifel Tech/g) ?? []).length).toBeLessThanOrEqual(1);
    await main.getByRole("button", { name: /Vulpen Design/ }).click();
    await main.getByRole("link", { name: "Explore Vulpen Design" }).click();
    await expect(page.getByRole("slider", { name: "Compare kitchen views" })).toBeVisible();
  });

  test("company decisions show retry costs and the print edition", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/company");
    const main = page.locator("main");
    const cost = main.locator(".retry-cost");
    await expect(cost).toContainText("$12");
    await cost.getByRole("button", { name: "Add a retry" }).click();
    await expect(cost).toContainText("$16");
    await expect(cost.getByRole("button", { name: "Add a retry" })).toBeDisabled();
    await cost.getByRole("button", { name: "Remove a retry" }).click();
    await expect(cost).toContainText("$12");
    await main.getByRole("button", { name: "Midnight Alibi", exact: true }).click();
    await expect(main.getByRole("link", { name: /puzzle book/ })).toBeInViewport();
    await expect(main.getByRole("link", { name: "Explore Midnight Alibi" })).toHaveAttribute("href", "/projects?product=midnight-alibi");
  });

  test("support page covers all products", async ({ page }) => {
    await page.goto("/support");
    const links = await hrefs(page, "main a");
    for (const p of ["https://docs.foxtrail.tech", "https://foxtrail.tech/privacy", "https://foxtrail.tech/terms", "mailto:support@foxtrail.tech"]) {
      expect(links).toContain(p);
    }
    for (const p of ["/midnight-alibi/privacy/", "/midnight-alibi/terms/", "/midnight-alibi/delete-account/"]) expect(links).toContain(p);
    expect(links.some((h) => h.startsWith("https://vulpendesign.com"))).toBe(true);
  });

  test("contact page is an intake form, not a mail link", async ({ page }) => {
    await page.goto("/contact?topic=training");
    const form = page.getByRole("form", { name: "Contact form" });
    await expect(form.getByLabel("Name")).toBeVisible();
    await expect(form.getByLabel("Email")).toBeVisible();
    await expect(form.getByLabel("What's it about?")).toHaveValue("training");
    await expect(form.getByLabel("Message")).toHaveAttribute("placeholder", /practice/);
    await form.getByLabel("What's it about?").selectOption("support");
    await expect(form.getByLabel("Message")).toHaveAttribute("placeholder", /Which app/);
    await form.getByLabel("Name").fill("Example");
    await expect(form).toContainText("1 / 3 required");
    expect(await page.locator('a[href^="tel:"]').count()).toBe(0);
  });

  test("service actions open the contact form", async ({ page }) => {
    for (const p of ["/", "/services", "/services/software-architecture", "/services/ai-sdlc", "/services/ai-training", "/method"]) {
      await page.goto(p);
      const links = await page.getByRole("link", { name: /Contact us|Plan a workshop/ }).evaluateAll((els) => els.map((e) => e.getAttribute("href")));
      expect(links.length, p).toBeGreaterThan(0);
      for (const h of links) expect(h, p).toMatch(/^\/contact(\?topic=\w+)?$/);
    }
  });
});

test.describe("AI guides", () => {
  test("the guide directory filters by topic and links to real sections", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Browse all 7 guides" }).click();
    await expect(page).toHaveURL(/\/guides\/?$/);
    const directory = page.locator(".guide-directory");
    for (const guide of guides) {
      const path = methodPath(guide.slug);
      await expect(directory.getByRole("link", { name: guide.title })).toHaveAttribute("href", path);
      await expect(directory.getByRole("link", { name: guide.shortcut })).toHaveAttribute("href", path + "#" + guide.anchor);
      expect(methodPages.find(p => p.slug === guide.slug)?.sections.some(s => s.id === guide.anchor)).toBe(true);
    }
    await page.getByRole("button", { name: "Setup" }).click();
    await expect(directory.locator("h2")).toHaveCount(2);
    await directory.getByRole("link", { name: "Setup checklist" }).click();
    await expect(page.locator("details#setup")).toHaveJSProperty("open", true);
    await expect(page.locator("details#setup summary")).toBeInViewport();
  });

  test("seven pages in order with previous and next links", async ({ page }) => {
    expect(methodPages).toHaveLength(7);
    for (const [i, m] of methodPages.entries()) {
      await page.goto(methodPath(m.slug));
      const pager = page.getByRole("navigation", { name: "Previous and next guides" });
      const links = await pager.locator("a").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
      if (i > 0) expect(links).toContain(methodPath(methodPages[i - 1].slug));
      if (i < methodPages.length - 1) expect(links).toContain(methodPath(methodPages[i + 1].slug));
    }
  });

  test("covers the maturity levels, contract fields, PROVE steps and twelve stages", async ({ page }) => {
    await page.goto("/method");
    for (const l of ["L0", "L1", "L2", "L3", "L4"]) await expect(page.locator("main")).toContainText(l);

    await page.goto("/method/stage-contract");
    for (const f of ["Event", "Input", "Execution", "Output", "Validation", "Transition"]) {
      await expect(page.locator("main")).toContainText(f);
    }

    await page.goto("/method/prove");
    for (const s of ["Predict", "Run", "Observe", "Validate", "Evolve"]) await expect(page.locator("main")).toContainText(s);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/method/lifecycle");
    await expect(page.getByRole("button", { name: "Specify", exact: true })).toBeInViewport();
    const text = await page.locator("main").innerText();
    for (let n = 1; n <= 12; n++) expect(text).toMatch(new RegExp(`\\b0?${n}\\b`));
    await page.getByRole("button", { name: "8 Review" }).click();
    await expect(page.getByRole("heading", { name: "Review", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Merge", exact: true }).click();
    await expect(page.getByRole("button", { name: "9 Merge" })).toHaveAttribute("aria-pressed", "true");
    await page.goto("/method/lifecycle/#gates");
    await expect(page.locator("details#gates")).toHaveJSProperty("open", true);
    await page.locator("#gates summary").click();
    await expect(page.locator("details#gates")).toHaveJSProperty("open", false);
  });
});

test.describe("brand", () => {
  test("header and footer belong to the company", async ({ page }) => {
    for (const r of companyRoutes) {
      await page.goto(r.path);
      const header = page.locator("header").first();
      await expect(header).toContainText("Zweifel Tech LLC");
      await expect(header).not.toContainText("BZ");
      await expect(page.locator("footer")).toContainText(
        `© ${new Date().getFullYear()} Zweifel Tech LLC`
      );
      await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "Zweifel Tech LLC");

      await expect(page.locator("a[href^='/brandon'], [data-founder]")).toHaveCount(0);
      await expect(page.locator("body")).not.toContainText("Brandon Zweifel");
      await expect(page.locator("main")).not.toContainText("R&D team growth");
    }
  });

  test("icons and manifest", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.locator('link[rel="icon"][href="/icons/fox.svg"]')).toHaveCount(1);
    await expect(page.locator('link[rel="icon"][href="/icons/favicon.ico"]')).toHaveCount(1);
    const manifest = await (await request.get("/site.webmanifest")).json();
    expect(manifest.name).toBe("Zweifel Tech LLC");
    expect(manifest.short_name).toBe("Zweifel Tech");
  });

  test("no personal phone or home town on company pages", async ({ request }) => {
    for (const r of companyRoutes) {
      const html = await (await request.get(slash(r.path))).text();
      expect(html, r.path).not.toMatch(/608\.?931|Roscoe|HHAeXchange/i);
    }
  });
});

test.describe("personal site", () => {
  test("explores the timeline, work and case study walkthroughs", async ({ page }) => {
    await page.goto("/brandon");
    await page.locator("summary").filter({ hasText: "Founder" }).click();
    await expect(page.getByRole("link", { name: /Explore the products/ })).toBeVisible();
    await page.getByRole("link", { name: /Explore my work/ }).click();
    await page.getByRole("button", { name: "Team growth" }).click();
    await page.getByRole("link", { name: "Read the case study" }).click();
    await page.getByRole("button", { name: "2 Merger" }).click();
    await expect(page.getByRole("heading", { name: "Merger", exact: true })).toBeVisible();
    await page.locator("main summary").first().click();
    await expect(page.locator("main details").first()).toHaveJSProperty("open", true);
  });

  test("uses its own header with a link back to the company", async ({ page }) => {
    for (const r of personalRoutes) {
      await page.goto(r.path);
      await expect(page.locator("header").first()).toContainText("Brandon Zweifel");
      expect(await page.locator("a[href='/']").filter({ hasText: "Zweifel Tech LLC" }).count(), r.path).toBeGreaterThan(0);
      await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute("content", "Brandon Zweifel");
      expect(await page.locator('a[href^="tel:"]').count()).toBe(0);
    }
  });
});

test.describe("accessibility", () => {
  for (const r of routes) {
    test(`${r.path} has no contrast or WCAG A/AA violations`, async ({ page }) => {
      await page.goto(r.path);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 5).join(", ")}`);
      expect(summary).toEqual([]);
    });
  }

  test("links and buttons in the header, footer and actions are at least 44 px tall at 375 px", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    for (const r of routes) {
      await page.goto(r.path);
      const small = await page
        .locator("header a, header button, footer a, main button, main a.arrow-link, main a[class*='inline-flex']")
        .evaluateAll((els) =>
          els
            .filter((e) => (e as HTMLElement).offsetParent !== null)
            .map((e) => ({ text: (e.textContent ?? "").trim().slice(0, 40), h: e.getBoundingClientRect().height }))
            .filter((x) => x.h < 44)
        );
      expect(small, r.path).toEqual([]);
    }
  });
});

test.describe("screenshots for review", () => {
  for (const width of [1280, 375]) {
    test(`all pages at ${width} px`, async ({ page }, testInfo) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height: 900 });
      for (const r of routes) {
        await page.goto(r.path);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), r.path).toBeLessThanOrEqual(width);
        await testInfo.attach(`${r.path === "/" ? "home" : r.path.slice(1).replace(/\//g, "_")}-${width}.png`, {
          body: await page.screenshot({ fullPage: true }),
          contentType: "image/png",
        });
      }
    });
  }
});
