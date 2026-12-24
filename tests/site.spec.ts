// Smoke suite for the built site (run `npm run build`, then `npm run test:site`).
// dist/ is served like GitHub Pages: folders answer with their index.html, /folder redirects to /folder/,
// and unknown paths get 404.html with status 404.
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import sharp from "sharp";
import { foxDeliveryArt } from "../src/lib/projects";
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

      // Nothing left invisible by a scroll animation, and no local manuscript downloads. External sources can be full PDFs.
      const hidden = await page.locator("main [style*='opacity']").evaluateAll((els) => els.filter((e) => getComputedStyle(e).opacity === "0").length);
      expect(hidden).toBe(0);
      const links = await hrefs(page, "a[href]:not([href^=https])");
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
  for (const p of ["/", "/services", "/guides", "/products/foxtrail", "/products/midnight-alibi", "/products/vulpen-design", "/contact"]) expect(links).toContain(p);
});

test.describe("company pages", () => {
  test("a press responds immediately and the current page stays visible until the next one loads", async ({ page }) => {
    let release!: () => void;
    const pending = new Promise<void>(resolve => { release = resolve; });
    const companyChunk = "**/assets/Company-*.js";
    await page.route(companyChunk, async route => {
      await pending;
      await route.continue();
    });
    await page.goto("/");
    const company = page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Company" });
    await company.hover();
    await page.mouse.down();
    try {
      await expect(company).toHaveCSS("scale", "0.97");
      const requested = page.waitForRequest(companyChunk, { timeout: 5000 });
      await page.mouse.up();
      await requested;
      await expect(company).toHaveAttribute("aria-busy", "true");
      await expect(page.locator(".home")).toBeVisible();
      await expect(page.locator("main .page-loading")).toHaveCount(0);
    } finally {
      release();
    }
    await expect(page.locator(".company-dial")).toBeVisible();
    await expect(company).not.toHaveAttribute("aria-busy", "true");
    await expect.poll(() => page.locator(".dial-orbit").first().evaluate(el => el.getAnimations().length)).toBeGreaterThan(0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(() => page.locator(".dial-orbit").first().evaluate(el => el.getAnimations().length)).toBe(0);
  });

  test("home leads with the company, Foxtrail metrics and AI SDLC guides", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("We design, build and scale software.");
    const links = await hrefs(page, "main a");
    for (const p of ["/services/software-architecture", "/services/ai-sdlc", "/services/ai-training", "/guides", "#products", "#services"]) {
      expect(links).toContain(p);
    }
    await expect(page.getByRole("link", { name: "Explore Foxtrail" })).toHaveAttribute("href", "/products/foxtrail");
    await expect(page.locator(".fox-panel")).toBeHidden();
    const artwork = page.locator(".foxtrail-art img");
    await expect(artwork).toBeVisible();
    await expect(artwork).toHaveAttribute("alt", /failed check.*passing check.*release/);
    await expect.poll(() => artwork.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    for (const src of Object.values(foxDeliveryArt)) {
      const image = await page.request.get(src);
      const { channels } = await sharp(await image.body()).stats();
      expect(channels[3], src).toMatchObject({ min: 0, max: 255 });
    }
    await artwork.scrollIntoViewIfNeeded();
    // Sample the first half of each path to catch a jump straight to the endpoint.
    const paths = page.locator(".foxtrail-art .trail-spark");
    await expect(paths.first()).toBeVisible();
    const moving = await paths.evaluateAll(elements => elements.map(path => {
      const [flow] = path.getAnimations();
      const { delay, duration } = flow.effect!.getTiming();
      flow.pause();
      const offset = (progress: number) => {
        flow.currentTime = delay + Number(duration) * progress;
        return parseFloat(getComputedStyle(path).strokeDashoffset);
      };
      return offset(.2) > offset(.4);
    }));
    expect(moving.length).toBeGreaterThan(4); // Body and legs as well as the four milestones.
    expect(moving.every(Boolean)).toBe(true);
    const marks = page.locator(".foxtrail-art .trail-mark");
    await expect(marks).toHaveCount(4);
    await marks.evaluateAll(elements => elements.forEach(mark => mark.getAnimations().forEach(a => a.finish())));
    await expect(marks.first()).toHaveCSS("opacity", "0");
    await page.getByRole("button", { name: "Try demo" }).click();
    const chart = page.locator(".fox-panel");
    await expect(chart).toBeVisible();
    await expect(chart).toContainText("Sample data");
    await chart.getByRole("tab", { name: "Cost" }).click();
    await expect(chart).toContainText("27.8% lower");
    await page.keyboard.press("ArrowRight");
    await expect(chart).toContainText("92.3%");
    await page.keyboard.press("Escape");
    await expect(chart).toBeHidden();
    await expect(page.getByRole("button", { name: "Try demo" })).toBeFocused();
    const guides = page.locator("#guides");
    await expect(guides.locator(".fox-print__paper img")).toHaveCount(3);
    await guides.getByRole("link", { name: "Write a task an agent can follow" }).click();
    await expect(page).toHaveURL(/method\/stage-contract/);
    await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "AI guides" })).toHaveAttribute("aria-current", "page");
  });

  test("the consulting page owns the interactive plans and keeps the selected AI Lab", async ({ page }) => {
    await page.goto("/services");
    const pilot = page.getByRole("region", { name: "AI pilot" });
    const surface = (selector: string) => pilot.locator(selector).evaluate(el => getComputedStyle(el).backgroundColor);
    const navy = await surface(".service-scene");
    expect(navy).not.toBe("rgba(0, 0, 0, 0)");
    await pilot.getByText("Set an agent’s permissions").click();
    expect(await surface(".maturity")).toBe(navy);
    await pilot.getByRole("button", { name: /L4/ }).click();
    await expect(pilot).toContainText("Adaptive");
    await pilot.getByRole("button", { name: "Sample results" }).click();
    expect(await surface(".fox-panel")).toBe(navy);
    await pilot.getByRole("button", { name: "Cost" }).click();
    await expect(pilot).toContainText("27.8% lower");
    const design = page.getByRole("region", { name: "Software design" });
    await design.getByText("Try the Midnight Alibi prototype").click();
    await design.getByRole("button", { name: "Prototype" }).click();
    await design.getByRole("checkbox").check();
    await expect(design).toContainText("Ada and Clara");
    await design.getByRole("button", { name: "Game", exact: true }).click();
    await expect(design.getByRole("button", { name: "Reveal a clue" })).toBeVisible();
    await page.getByRole("navigation", { name: "Consulting and AI Lab" }).getByRole("link", { name: /AI Lab/ }).click();
    const lab = page.getByRole("region", { name: "AI Lab" });
    await lab.getByText("Try a first-pass accuracy example").click();
    await lab.getByRole("slider", {name:"Tickets that passed"}).press("End");
    await expect(lab).toContainText("100.00%");
    await expect(page).toHaveURL(/service=ai-training/);
    await page.reload();
    await expect(lab.getByRole("heading", { name: "AI Lab" })).toBeInViewport();
    await expect(page.locator(".section-label")).toHaveText("AI Lab");
    await page.getByRole("link", { name: "Try the cost experiment" }).click();
    const related = page.getByRole("navigation", { name: "AI SDLC guides for this experiment" });
    await expect(related.getByRole("link", { name: "Check an agent’s work" })).toHaveAttribute("href", "/method/prove");
    await page.locator("main").getByRole("link", { name: "Ask about the lab" }).click();
    await expect(page.locator("select[name=topic]")).toHaveValue("training");
  });

  test("each service lets visitors change the outcome of a worked example", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/services");
    const demo = page.locator("main");
    const choose = (name: string) => demo.getByRole("button", { name, exact: true }).click();
    await expect(demo).toContainText("910 changes");
    await choose("Without AI");
    await expect(demo).toContainText("86.7%");
    await expect(demo).toContainText("420 changes");
    await expect(demo.getByRole("button", {name:/replay|pause|play/i})).toHaveCount(0);
    const kitchen = demo.getByRole("slider", { name: "Compare kitchen views" });
    await choose("2D plan");
    await expect(kitchen).toHaveValue("100");
    await choose("3D view");
    await expect(kitchen).toHaveValue("0");
    await demo.getByRole("slider", {name:"Required steps"}).press("Home");
    await expect(demo).toContainText("96.00%");
  });

  test("consulting shortcuts keep the chapters, diagrams and kitchen comparison accessible", async ({ page }) => {
    await page.goto("/services");
    await expect(page.locator(".studio-paper")).toHaveCSS("background-color", "rgb(246, 245, 239)");
    await expect(page.locator(".studio-paper > .fox-dot-weave__texture")).toBeVisible();
    await expect(page.locator(".practice-more .fox-print__paper img")).toHaveCount(3);
    const nav = page.getByRole("navigation", { name: "Consulting and AI Lab" });
    const link = nav.getByRole("link", { name: "Software design" });
    await link.press("Enter");
    await expect(page).toHaveURL(/service=software-architecture#software-architecture/);
    await expect(link).toHaveAttribute("aria-current", "page");
    const room = page.getByRole("region", { name: "Software design" });
    await expect(room).toBeFocused();
    await expect(room.getByRole("heading", {name: "Software design"})).toBeInViewport();
    const slider = room.getByRole("slider", { name: "Compare kitchen views" });
    await slider.press("ArrowLeft");
    const zoom = room.locator(".room-inspect");
    await zoom.press("Enter");
    const lens = room.locator(".kitchen-lens");
    await expect(lens).toHaveAttribute("data-renderer", /^(overlay|canvas)$/);
    await expect(lens).toHaveAttribute("data-plan", "false");
    await expect(lens).toBeFocused();
    await lens.press("ArrowRight");
    if (await lens.getAttribute("data-renderer") === "overlay") {
      await expect(lens.locator(".kitchen-zoom")).toBeVisible();
      await expect.poll(() => lens.evaluate(el => parseFloat(el.style.getPropertyValue("--lens-x")))).toBeGreaterThan(50);
      await lens.press("Home");
      await expect(lens).toHaveCSS("--lens-x", "50%");
    }
    await expect(slider).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(zoom).toBeFocused();
    await expect(slider).toHaveValue("49");
    await room.getByRole("button", { name: "2D plan" }).click();
    await zoom.click();
    await expect(lens).toHaveAttribute("data-plan", "true");
    await room.getByRole("button", { name: "Compare", exact: true }).click();
    await expect(slider).toHaveValue("50");
  });

  test("mobile studio header keeps Contact and product support within reach", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 750 });
    await page.goto("/support");
    const main = page.getByRole("navigation", { name: "Main" });
    await expect(main.getByRole("link", { name: /Zweifel Tech LLC/ })).toBeInViewport();
    await expect(main.getByRole("link", { name: "Contact" })).toBeInViewport();
    await expect(main.getByRole("button", { name: "Open menu" })).toBeInViewport();
    const nav = page.getByRole("navigation", { name: "Product help" });
    await nav.getByRole("link", { name: "Vulpen Design" }).click();
    await expect(page).toHaveURL(/#vulpen-design$/);
    await expect(page.getByRole("heading", { name: "Vulpen Design" })).toBeInViewport();
    await page.reload();
    await expect(page.locator(".support-card#vulpen-design")).toBeFocused();
  });

  test("services index lists the three services", async ({ page }) => {
    await page.goto("/services");
    const links = await hrefs(page, "main a");
    for (const p of ["/services/software-architecture", "/services/ai-sdlc", "/services/ai-training"]) expect(links).toContain(p);
  });

  test("all three consulting plans are in the reading order and old service links still work", async ({ page }) => {
    await page.goto("/services?service=software-architecture");
    const main = page.locator("main");
    await expect(main.getByRole("heading", { name: "Software design" })).toBeInViewport();
    await expect(main.getByRole("heading", { level: 2 })).toHaveText(["AI pilot", "Software design", "AI Lab"]);
    await expect(main.getByText(/checklist/i)).toHaveCount(0);
    for (const [plan, detail] of [["Pilot plan", "Measure how one team ships today."], ["Build plan", "Check performance and hand over the code."], ["How to try this with your team", "Pick one repeatable change."]]) {
      await main.getByText(plan, { exact: true }).click();
      await expect(main.getByText(detail, { exact: false })).toBeVisible();
    }
    await expect(main.getByRole("link", { name: "Ask about the lab" })).toHaveAttribute("href", "/contact?topic=training");
    await expect(main.getByRole("link", { name: /Measure AI/ })).toHaveAttribute("href", "/method/measurement");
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

  test("AI Lab shows the cost of rework without promising a workshop", async ({ page }) => {
    await page.goto("/services/ai-training");
    const main = page.locator("main");
    const slider = main.getByRole("slider", { name: "Rework with AI" });
    await expect(main).not.toContainText(/workshop|code review/i);
    await expect(main.locator("output")).toHaveText("$35 less with AI");
    await main.getByRole("button", { name: "Find break-even" }).click();
    await expect(slider).toHaveValue("50");
    await expect(main.locator("output")).toHaveText("Break-even");
    await expect(main.locator(".sample-cost")).toContainText(["$120", "$120"]);
    await main.getByRole("button", { name: "Reset example" }).click();
    await expect(slider).toHaveValue("15");
    await slider.press("End");
    await expect(main.locator("output")).toHaveText("$70 more with AI");
    await slider.press("Home");
    for (let i=0; i<10; i++) await slider.press("ArrowRight");
    await expect(main.locator("output")).toHaveText("Break-even");
  });

  test("Products opens by keyboard and takes visitors to a single product", async ({ page }) => {
    await page.goto("/");
    const menu = page.getByRole("navigation", { name: "Main" }).locator(".product-menu");
    const trigger = menu.locator("summary");
    await trigger.press("ArrowDown");
    await expect(menu.locator("a").first()).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await expect(menu.locator("a").last()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(menu).toHaveJSProperty("open", false);
    await trigger.click();
    await page.locator("h1").click();
    await expect(menu).toHaveJSProperty("open", false);

    const main = page.locator("main");
    for (const [slug, name, tone, destination] of [
      ["foxtrail", "Foxtrail", "ft", "https://foxtrail.tech"],
      ["midnight-alibi", "Midnight Alibi", "ma", "/midnight-alibi/"],
      ["vulpen-design", "Vulpen Design", "vd", "https://vulpendesign.com"],
      ["clever-fox-ui", "Clever Fox UI", "cf", "https://cleverfox.zweifel.tech"],
    ]) {
      await trigger.click();
      await menu.locator(`a[href="/products/${slug}"]`).click();
      await expect(menu).toHaveJSProperty("open", false);
      await expect(main.getByRole("heading", { level: 1, name, exact: true })).toBeVisible();
      await expect(main.getByRole("article")).toHaveCount(1);
      await expect(main.locator(".product-viewport")).toHaveCount(0);
      if (tone === "ma") {
        const getGame = main.getByRole("button", { name: "Get the game" });
        // During a route transition the browser's snapshot covers the new controls.
        await expect.poll(() => getGame.evaluate(el => {
          const rect = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2));
        })).toBe(true);
        await getGame.click();
        await expect(main.getByRole("link", { name: "Visit the game site" })).toHaveAttribute("href", destination);
        await page.keyboard.press("Escape");
      } else {
        await expect(main.locator(".spot-action")).toHaveAttribute("href", destination);
      }
      await expect(page.locator(".site-nav")).toHaveAttribute("data-tone", tone);
      await expect(page.locator(".site-end")).toHaveAttribute("data-tone", tone);
      if (tone === "ft") {
        const artwork = main.locator(".foxtrail-art img");
        await expect(artwork).toBeVisible();
        const preview = await page.locator('meta[property="og:image"]').getAttribute("content");
        expect(new URL(preview!).pathname).toBe(await artwork.getAttribute("src"));
        const desktop = page.viewportSize()!;
        await page.setViewportSize({ width: 860, height: 900 });
        // Keep the whole fox, from the curled tail to the whiskers, inside the viewport.
        const box = await artwork.boundingBox();
        expect(box!.x).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width).toBeLessThanOrEqual(860);
        await page.setViewportSize(desktop);
        await expect(main).toContainText("AI SDLC metrics");
        await expect(main.getByText("Median time to production")).toBeVisible();
        await main.getByRole("button", { name: "Trace a change" }).click();
        await main.getByRole("button", { name: "Review", exact: true }).click();
        await expect(main.getByText("One more test")).toBeVisible();
      } else if (tone === "ma") {
        await main.getByRole("button", { name: "Try a case" }).click();
        await expect(main.getByRole("button", { name: "Reveal a clue" })).toBeVisible();
      } else if (tone === "cf") {
        await expect(main.getByRole("button", { name: "Send a pulse" })).toBeVisible();
      } else {
        await expect(main.locator(".folio-art .room-model")).toBeVisible();
        await expect(main.getByRole("slider", { name: "Compare kitchen views" })).toBeVisible();
      }
    }
  });

  test("old product links reach their specific examples", async ({ page }) => {
    await page.goto("/projects?product=vulpen-design");
    await expect(page.getByRole("slider", {name:"Compare kitchen views"})).toBeInViewport();
    await page.goto("/projects?product=midnight-alibi&view=feature");
    await expect(page.locator("#midnight-alibi-feature")).toBeInViewport();
    await page.goto("/projects#midnight-alibi");
    await expect(page.getByRole("heading", { level: 1, name: "Midnight Alibi" })).toBeInViewport();
  });

  test("mobile menu switches products and preserves each example", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/products/foxtrail");
    const goToProduct = async (name: string) => {
      await page.getByRole("button", { name: "Open menu" }).click();
      const dialog = page.getByRole("dialog");
      await dialog.locator("summary").click();
      await dialog.getByRole("link", { name: new RegExp(name) }).click();
      await expect(dialog).toBeHidden();
      await expect(page.getByRole("heading", { level: 1, name, exact: true })).toBeInViewport();
    };
    const main = page.locator("main");
    await expect(main.getByRole("button", { name: /watch the tour|pause|replay|play motion/i })).toHaveCount(0);
    await expect(main.locator(".folio-report")).toHaveAttribute("href", "https://foxtrail.tech/sample-report");
    const choices = main.getByRole("tablist", { name: "Checkout example" });
    await choices.getByRole("tab", { name: "Glossary" }).click();
    await expect(main.getByText("Team glossary / Paid")).toBeVisible();
    await choices.getByRole("tab", { name: "Decisions" }).click();
    await expect(main.getByText("Decision / Receipt timing")).toBeVisible();

    await goToProduct("Midnight Alibi");
    await main.getByRole("button", { name: "The book", exact: true }).click();
    await main.getByRole("button", { name: "Find the book" }).click();
    await expect(main.getByRole("link", { name: "All print editions" })).toHaveAttribute("href", "/midnight-alibi/#book");
    await page.keyboard.press("Escape");
    await goToProduct("Vulpen Design");
    await expect(main.getByRole("heading", { name: "Vulpen Design" })).toBeInViewport();
    await expect(main.getByRole("slider", { name: "Compare kitchen views" })).toBeVisible();
    await expect(main.locator(".vp-schedule dd")).toHaveText(["126 sq ft", "63 sq ft"]);
    await expect(main.locator(".vp-sum .fox-ticker__readout")).toHaveAttribute("data-value", "189");
    await expect(main.locator(".vp-sum .fox-ticker__readout")).toHaveAttribute("data-running", "false");
    await expect(main.getByText(/inside faces of the 4½″ walls/)).toBeVisible();
    const drawing = main.getByRole("img", { name: /Overall width including three walls, 19 feet 1½ inches/ });
    await expect(drawing).toHaveJSProperty("complete", true);
    expect(await drawing.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(main.getByRole("slider", { name: /Width/ })).toHaveCount(0);
  });

  test("mobile product choices, delivery trace and interactive clues", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");
    const stage = page.getByRole("region", { name: "Our products" });
    const loaded = await page.evaluate(() => performance.getEntriesByType("resource").map(entry => entry.name));
    expect(loaded.some(asset => /foxtrail-tour\.mp4|foxtrail-dashboard\.webp|vulpen-(3d|plan)\.jpg/.test(asset))).toBe(false);
    const choose = (name: string) => stage.getByRole("button", { name, exact: true });
    await expect(page.locator(".home-copy h1")).toBeInViewport();
    await expect(page.locator(".studio-emblem img")).toBeInViewport();
    await expect(choose("Foxtrail")).toHaveAttribute("aria-expanded", "true");
    await choose("Try demo").click();
    await choose("Trace a change").click();
    await choose("Deploy").click();
    await expect(stage).toContainText("The fix is live");
    await choose("Compare deliveries").click();
    await choose("Midnight Alibi").click();
    await expect(stage.locator(".fox-panel")).toHaveCount(0);
    await expect(stage.locator(".home-mystery img")).toHaveCount(3);
    await expect(stage.getByRole("link", { name: "Explore Midnight Alibi" })).toHaveAttribute("href", "/products/midnight-alibi");
    await choose("Try demo").click();
    await choose("Reveal a clue").click();
    await choose("Rule out Clara").click();
    await expect(stage).toContainText("No alibi for Clara yet");
    await choose("Rule out Basil").click();
    await choose("Rule out Ada").click();
    await expect(stage.getByRole("link", { name: /today’s case/ })).toBeVisible();
    await choose("Restart case").click();
    await expect(choose("Reveal a clue")).toBeVisible();
    await choose("Vulpen Design").click();
    await expect(stage.locator(".room-model")).toBeVisible();
    await expect(stage.getByRole("link", { name: "Explore Vulpen Design" })).toHaveAttribute("href", "/products/vulpen-design");
    await choose("Try demo").click();
    await choose("3D view").click();
    const slider = stage.getByRole("slider");
    await expect(slider).toHaveValue("0");
    await slider.press("End");
    await expect(slider).toHaveValue("100");
    await expect(choose("Vulpen Design")).toHaveAttribute("aria-expanded", "true");
    await choose("Foxtrail").click();
    await expect(stage.locator(".foxtrail-art")).toBeVisible();
    await expect(choose("Try demo")).toBeVisible();
    await expect(stage.getByRole("slider")).toHaveCount(0);
  });

  test("Foxtrail and its demo stay in place as the mobile homepage loads", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const positions = async () => {
      await page.evaluate(() => document.fonts.ready);
      return Promise.all([".foxtrail-art", ".home-offer:visible"].map(selector =>
        page.locator(selector).evaluate(el => Math.round(el.getBoundingClientRect().top))
      ));
    };
    await page.route("**/assets/index-*.js", route => route.abort());
    await page.goto("/");
    await expect(page.locator("main[data-snapshot]")).toHaveCount(1);
    const before = await positions();
    expect(before[0]).toBeLessThan(before[1]);
    await page.unroute("**/assets/index-*.js");
    await page.reload();
    await expect(page.locator("main[data-snapshot]")).toHaveCount(0);
    expect(await positions()).toEqual(before);
  });

  test("a product selected while the main script loads is retained", async ({ page }) => {
    let release!: () => void;
    const waitForTap = new Promise<void>(resolve => { release = resolve; });
    await page.route("**/assets/index-*.js", async route => {
      await waitForTap;
      await route.continue();
    });
    await page.goto("/", { waitUntil: "commit" });
    await expect(page.locator("main[data-snapshot]")).toHaveCount(1);
    const alibi = page.getByRole("button", { name: "Midnight Alibi" });
    try {
      await alibi.click();
    } finally {
      release();
    }
    await expect(page.locator("[data-snapshot]")).toHaveCount(0);
    await expect(alibi).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(".home-mystery")).toBeVisible();
  });

  test("blue and gold flux lines animate behind the emblem and settle with reduced motion", async ({ page }) => {
    await page.goto("/");
    const layer = page.locator("main:not([data-snapshot]) .studio-emblem .studio-flux .fox-flux-lines__layer");
    await expect(layer).toHaveAttribute("data-running", "true");
    const lines = layer.locator("g:first-child path");
    await expect(lines.first()).toHaveCSS("stroke", "rgb(37, 117, 196)");
    await expect(lines.last()).toHaveCSS("stroke", "rgb(188, 126, 9)");
    const shape = await lines.first().getAttribute("d");
    await expect(lines.first()).not.toHaveAttribute("d", shape!);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(layer).toHaveAttribute("data-running", "false");
    await expect(layer).toBeVisible();
  });

  test("the two logo orbits move and tilt without displaying controls", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("main[data-snapshot]")).toHaveCount(0);
    const emblem = page.locator(".studio-emblem");
    const tracks = emblem.locator(".fox-orbit-field__track");
    const lights = emblem.locator(".fox-orbit-field__icon");
    await expect(tracks).toHaveCount(2);
    await expect(lights).toHaveCount(2);
    await expect(lights.last()).toHaveCSS("transform", /^matrix3d\(/);
    const positions = () => lights.evaluateAll(els => els.map(el => getComputedStyle(el).transform));
    const initial = await positions();
    await expect.poll(async () => (await positions()).every((value, i) => value !== initial[i])).toBe(true);
    const tilt = () => tracks.first().evaluate(el => getComputedStyle(el).transform);
    const before = await tilt();
    await emblem.locator(".fox-orbit-field__stage").hover({ position: { x: 20, y: 30 } });
    await expect.poll(tilt).not.toBe(before);
    await expect(emblem.getByRole("button")).toHaveCount(0);
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(emblem.locator(".fox-orbit-field__tools")).toBeHidden();
    await expect(emblem.getByRole("button")).toHaveCount(0);
  });

  test("product choices keep the studio palette and respect reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const stage = page.locator("#products");
    const guides = await hrefs(page, "#guides a, #services a");
    const lights = page.locator(".fox-orbit-field__icon");
    await expect(page.locator(".fox-orbit-field")).toHaveAttribute("data-paused", "true");
    // Compare the resting positions after OrbitField has laid out both lights.
    await expect(lights.last()).toHaveCSS("transform", /^matrix3d\(/);
    const positions = () => lights.evaluateAll(els => els.map(el => getComputedStyle(el).transform));
    const initial = await positions();
    for (const name of ["Midnight Alibi", "Vulpen Design", "Foxtrail"]) {
      const product = stage.getByRole("button", { name, exact: true });
      await product.click();
      await expect(product).toHaveAttribute("aria-expanded", "true");
      await expect(stage.locator(".fox-accordion__row[data-expanded=true]")).toHaveCount(1);
      await expect(page.locator(".site-nav")).toHaveCSS("background-color", "rgb(246, 245, 239)");
      await expect(page.locator(".studio-paper")).toHaveCSS("background-color", "rgb(246, 245, 239)");
      await expect(page.locator(".studio-paper > .fox-dot-weave__texture")).toBeVisible();
      expect(await hrefs(page, "#guides a, #services a")).toEqual(guides);
    }
    await expect(stage.locator(".foxtrail-art img")).toBeVisible();
    await expect(stage.locator(".foxtrail-art .fox-motion")).toBeHidden();
    await expect(stage.locator(".foxtrail-art .trail-mark").first()).toHaveCSS("opacity", "1");
    expect(await positions()).toEqual(initial);
    await expect(page.locator(".studio-emblem").getByRole("button")).toHaveCount(0);
  });

  test("the selected product and open demo survive a layout change", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 850 });
    await page.goto("/");
    const product = page.getByRole("button", { name: "Vulpen Design" });
    await product.click();
    await page.getByRole("button", { name: "Try demo" }).click();
    const slider = page.getByRole("slider", { name: "Compare kitchen views" });
    await slider.press("End");
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(page.locator(".home-viewer .room-model")).toBeVisible();
    await expect(slider).toHaveValue("100");
    await product.press("ArrowUp");
    await expect(page.getByRole("button", { name: "Midnight Alibi" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator(".home-mystery")).toBeVisible();
    await expect(slider).toHaveCount(0);
  });

  test("all product links remain available without JavaScript", async ({ browser, baseURL }) => {
    const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
    try {
      await page.goto("/");
      await expect(page.locator(".home-static-products").getByRole("link")).toHaveCount(4);
      await expect(page.locator(".home-static-products a").first()).toBeVisible();
      for (const slug of ["foxtrail", "midnight-alibi", "vulpen-design", "clever-fox-ui"]) {
        await page.goto(`/products/${slug}/`);
        if (slug === "foxtrail") {
          await expect(page.locator(".foxtrail-art img")).toBeVisible();
          await expect(page.locator(".foxtrail-art .fox-motion")).toBeHidden();
        }
        const menu = page.getByRole("navigation", { name: "Main" }).locator(".product-menu");
        await menu.locator("summary").click();
        await expect(menu.getByRole("link")).toHaveCount(4);
        await menu.locator("summary").click();
        const link = page.getByRole("article").locator(".spot-action");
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

  test("company shows the path from a bug report to a release and the print edition", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/company");
    const main = page.locator("main");
    await expect(main.locator(".company-intro")).toBeVisible();
    await main.getByRole("button", {name:"Explore Foxtrail"}).click();
    await expect(main.getByText("Median time to production")).toBeVisible();
    await expect(main.getByText(/cost and success rates with and without AI/)).toBeVisible();
    await main.getByRole("button", {name:"Trace a change"}).click();
    await expect(main.getByText("A receipt went missing")).toBeVisible();
    await main.getByRole("button", { name: "Review", exact: true }).click();
    await expect(main.getByText("One more test")).toBeVisible();
    await main.getByRole("button", { name: "Deploy", exact: true }).click();
    await expect(main.getByText("The fix is live")).toBeVisible();
    await main.getByRole("button", { name: "Midnight Alibi", exact: true }).click();
    await expect(main.getByRole("link", { name: /puzzle book/ })).toBeInViewport();
    await expect(main.getByRole("link", { name: "Explore Midnight Alibi" })).toHaveAttribute("href", "/products/midnight-alibi");
  });

  test("support page covers all products", async ({ page }) => {
    await page.goto("/support");
    const links = await hrefs(page, "main a");
    for (const p of ["https://docs.foxtrail.tech", "https://foxtrail.tech/privacy", "https://foxtrail.tech/terms", "mailto:support@foxtrail.tech"]) {
      expect(links).toContain(p);
    }
    for (const p of ["/midnight-alibi/privacy/", "/midnight-alibi/terms/", "/midnight-alibi/delete-account/"]) expect(links).toContain(p);
    expect(links.some((h) => h.startsWith("https://vulpendesign.com"))).toBe(true);
    for (const p of ["https://cleverfox.zweifel.tech/library/guides/", "https://cleverfox.zweifel.tech/terms", "mailto:cleverfox-support@zweifel.tech"]) expect(links).toContain(p);
  });

  test("contact page is an intake form, not a mail link", async ({ page }) => {
    await page.goto("/contact?topic=training");
    const form = page.getByRole("form", { name: "Contact form" });
    await expect(form.getByLabel("Name")).toBeVisible();
    await expect(form.getByLabel("Email")).toBeVisible();
    await expect(form.getByLabel("What's it about?")).toHaveValue("training");
    await expect(form.getByLabel("Message")).toHaveAttribute("placeholder", /try in the lab/);
    await form.getByLabel("What's it about?").selectOption("support");
    await expect(form.getByLabel("Message")).toHaveAttribute("placeholder", /Which app/);
    await form.getByLabel("Name").fill("Example");
    await expect(form).toContainText("1 / 3 required");
    expect(await page.locator('a[href^="tel:"]').count()).toBe(0);
  });

  test("service actions open the contact form", async ({ page }) => {
    for (const p of ["/", "/services", "/services/software-architecture", "/services/ai-sdlc", "/services/ai-training"]) {
      await page.goto(p);
      const links = await page.getByRole("link", { name: /Contact us|Ask about the lab/ }).evaluateAll((els) => els.map((e) => e.getAttribute("href")));
      expect(links.length, p).toBeGreaterThan(0);
      for (const h of links) expect(h, p).toMatch(/^\/contact(\?topic=\w+)?$/);
    }
  });
});

test.describe("motion between selections", () => {
  for (const width of [390, 1280]) {
    test(`Pilot plan grows and shrinks without moving its trigger at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 820 });
      await page.goto("/services");
      const pilot = page.getByRole("region", { name: "AI pilot" });
      const plan = pilot.locator("details").filter({ hasText: "Pilot plan" });
      await expect(page.locator("[data-snapshot]")).toHaveCount(0);
      await page.evaluate(() => document.fonts.ready);
      // Seek the actual browser animation so the test is independent of frame rate.
      const toggle = () => plan.evaluate(async el => {
        const trigger = el.querySelector("summary");
        const chart = document.querySelector<HTMLElement>("#ai-sdlc figure");
        const start = el.offsetHeight;
        const top = trigger.offsetTop;
        const chartTop = chart.offsetTop;
        trigger.click();
        const slide = el.getAnimations().find(a => a instanceof CSSTransition && a.transitionProperty === "grid-template-rows");
        if (!slide) throw new Error("Missing height transition");
        slide.pause();
        slide.currentTime = Number(slide.effect.getComputedTiming().duration) * .4;
        const middle = el.offsetHeight;
        slide.finish();
        await Promise.all(el.getAnimations().map(a => a.finished));
        return { start, middle, end: el.offsetHeight, moved: trigger.offsetTop !== top || chart.offsetTop !== chartTop };
      });
      const opening = await toggle();
      expect(opening.moved).toBe(false);
      expect(opening.middle).toBeGreaterThan(opening.start);
      expect(opening.middle).toBeLessThan(opening.end);
      const closing = await toggle();
      expect(closing.middle).toBeLessThan(opening.end);
      expect(closing.middle).toBeGreaterThan(opening.start);
      expect(closing.end).toBe(opening.start);
      expect(closing.moved).toBe(false);

      await page.emulateMedia({ reducedMotion: "reduce" });
      await plan.locator("summary").press("Enter");
      await expect(plan).toHaveJSProperty("open", true);
      expect(await plan.evaluate(el => el.offsetHeight)).toBe(opening.end);
    });
  }

  test("Company animates the panel height in the built site and settles on the last selection", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/company");
    await expect(page.locator("[data-snapshot]")).toHaveCount(0);
    const notes = page.locator(".company-notes");
    const duration = await notes.evaluate(async el => {
      el.querySelector("button").click();
      await new Promise(resolve => requestAnimationFrame(resolve));
      const transition = el.getAnimations().find(a =>
        (a.effect as KeyframeEffect).getKeyframes().some(k => k.height));
      return Number(transition?.effect?.getComputedTiming().duration ?? 0);
    });
    expect(duration).toBeGreaterThan(150);
    const dial = page.getByRole("group", { name: "Explore the company" });
    await dial.getByRole("button", { name: "Midnight Alibi" }).press("Enter");
    await dial.getByRole("button", { name: "Contact" }).press("Enter");
    await expect(notes.getByRole("heading", { name: "Contact us" })).toBeVisible();
    await expect(notes.locator("[data-active=true]")).toHaveCount(1);
    await expect(notes.locator("#company-midnight-alibi")).toBeHidden();
  });
});

test.describe("touch feedback", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("quick taps and keyboard activation leave visible feedback even with reduced motion", async ({ page }) => {
    await page.goto("/company");
    const button = page.getByRole("button", { name: "Contact", exact: true });
    // Sample in the click handler so a slow test runner cannot miss a short animation.
    await button.evaluate(el => {
      el.addEventListener("click", () => {
        const press = el.getAnimations().filter(animation => animation.id === "press").at(-1);
        const frame = (press?.effect as KeyframeEffect)?.getKeyframes()[0];
        if (frame && Number(frame.opacity) < 1) {
          el.setAttribute("data-feedback", frame.scale ? "press" : "fade");
        }
      });
    });
    await button.tap();
    await expect(button).toHaveAttribute("data-feedback", "press");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await button.press("Enter");
    await expect(button).toHaveAttribute("data-feedback", "fade");
  });
});

test.describe("AI guides", () => {
  test("the guide directory filters by topic and links to real sections", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Browse all 7 guides" }).click();
    await expect(page).toHaveURL(/\/guides\/?$/);
    const directory = page.locator(".guide-directory");
    await expect(directory.locator(".guide-art")).toHaveCount(guides.length);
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
    await expect(page.locator(".guide-directory")).toHaveCount(0);
    await expect(page.locator(".reader-nav")).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("button", {name:"Setup",exact:true})).toHaveAttribute("aria-pressed","true");
    await expect(directory.locator("h2")).toHaveCount(2);
  });

  test("guide navigation preserves the directory position and selected topic", async ({page}) => {
    await page.setViewportSize({width:390,height:650});
    await page.goto("/guides");
    await page.getByRole("button", {name:"Delivery",exact:true}).click();
    // Measure a stationary list. Otherwise Playwright may scroll to a link
    // between two frames of the collapsing rows before delivering the click.
    await expect(page.locator(".guide-result[aria-hidden=true]")).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(()=>window.scrollTo({top:190,behavior:"instant"}));
    const offset = await page.evaluate(()=>scrollY);
    await page.locator(".guide-directory").getByRole("link",{name:/Measure AI/}).click();
    await expect(page.locator(".guide-directory")).toHaveCount(0);
    await page.getByRole("button",{name:"Guide 7 of 7"}).click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button",{name:"Guide 7 of 7"})).toHaveAttribute("aria-expanded","false");
    await page.getByRole("button",{name:"Guide 7 of 7"}).click();
    await page.locator(".reader-nav").getByRole("link",{name:/Set rules/}).click();
    await expect(page.locator("h1")).toContainText("Set rules");
    await page.getByRole("link",{name:"All AI guides"}).click();
    await expect(page.getByRole("button",{name:"Delivery",exact:true})).toHaveAttribute("aria-pressed","true");
    // Wait for the directory link to receive pointer events, then open it without
    // the automatic scrolling that locator.click() performs on a retry.
    const link = page.locator(".guide-directory").getByRole("link", { name: /Measure AI/ });
    await expect.poll(() => link.evaluate(el => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(x + width/2, y + height/2));
    })).toBe(true);
    await expect.poll(()=>page.evaluate(()=>scrollY)).toBeCloseTo(offset,0);
    const box = await link.boundingBox();
    await page.mouse.click(box.x + box.width/2, box.y + box.height/2);
    await expect(page.locator(".reader-nav")).toBeVisible();
    await page.goBack();
    await expect(page.locator(".guide-directory")).toBeVisible();
    await expect.poll(()=>page.evaluate(()=>scrollY)).toBeCloseTo(offset,0);
  });

  test("measurement examples and full-text sources", async ({ page }) => {
    await page.goto("/method/measurement");
    const lab = page.locator(".measure-lab");
    await lab.getByRole("link", { name: /sends work back/ }).click();
    const rework = lab.locator("#rework");
    await expect(rework.locator("h3")).toBeInViewport();
    await expect(rework).toContainText("10,448 of 100,000");
    await expect(rework).toContainText("9,932 (95.06%)");
    await expect(rework.locator("output")).toContainText("99.31%");
    await expect(rework.locator("dd")).toHaveText(["89,376", "9,932 (95.06%)", "182", "510"]);
    await rework.getByRole("button", {name:"Original task only"}).click();
    await expect(rework.locator("dd")).toHaveText(["89,376", "9,338 (89.38%)", "194", "1,092"]);
    await expect(rework.locator("output")).toContainText("98.71%");
    await expect(rework.locator("output")).toContainText("110,448 attempts");
    await expect(lab).toContainText("58.40% to 91.93%");
    await expect(lab).toContainText("81.54%");
    await expect(lab).toContainText("$2,269.35");
    await expect(lab).toContainText("$56.73");
    await lab.getByRole("slider", {name:"Verified correct"}).press("Home");
    await expect(lab).toContainText("No verified correct deliveries");
    await lab.getByRole("slider", {name:"Required steps"}).press("Home");
    await expect(lab).toContainText("96.00%");
    await expect(page.locator("main")).not.toContainText("version 9.3");
    await page.goto("/method/prove");
    const refs = await hrefs(page, "article details a");
    expect(refs.every(link=>!link.includes("/abs/"))).toBeTruthy();
    expect(refs).toContain("https://arxiv.org/pdf/2601.06112");
    expect(refs).toContain("https://arxiv.org/pdf/2408.10455");
  });

  test("seven pages in order with previous and next links", async ({ page }) => {
    expect(methodPages).toHaveLength(7);
    for (const [i, m] of methodPages.entries()) {
      await page.goto(methodPath(m.slug));
      await expect(page.locator(".guide-cover .guide-art")).toHaveAttribute("data-guide", m.slug || "intro");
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
    await expect(page.locator(".step-content")).toContainText("mixed-payment case");
    await page.getByRole("button", { name: "Merge", exact: true }).click();
    await expect(page.getByRole("button", { name: "9 Merge" })).toHaveAttribute("aria-pressed", "true");
    await page.goto("/method/lifecycle/#gates");
    await expect(page.locator("details#gates")).toHaveJSProperty("open", true);
    await page.locator("#gates summary").click();
    await expect(page.locator("details#gates")).toHaveJSProperty("open", false);
  });
});

test.describe("brand", () => {
  test("the menu overlays the page and the homepage footer stays compact", async ({ page }) => {
    await page.setViewportSize({width:390,height:844});
    await page.goto("/");
    const y = await page.locator("main").evaluate(el=>el.getBoundingClientRect().top);
    await page.getByRole("button", {name:"Open menu"}).click();
    await expect(page.getByRole("dialog").getByRole("link",{name:"Support"})).toBeVisible();
    expect(await page.locator("main").evaluate(el=>el.getBoundingClientRect().top)).toBe(y);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", {name:"Open menu"})).toBeFocused();
    await expect(page.getByRole("link", { name: "Back to top" })).toBeVisible();
    expect(await page.locator("footer").evaluate(el=>el.offsetHeight)).toBeLessThan(420);
  });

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
    await expect(page.getByRole("link", { name: "Explore Foxtrail" })).toHaveAttribute("href", "/products/foxtrail");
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

test("saved pages give each animated number once", async ({ request }) => {
  for (const [path, expected] of [
    ["/products/midnight-alibi/", "80 cases on paper"],
    ["/products/vulpen-design/", "189 sq ft"],
    ["/products/foxtrail/", "2.5 days sooner"],
  ]) {
    const html = await (await request.get(path)).text();
    expect(html).not.toContain("fox-ticker__readout");
    expect(html.replace(/<[^>]+>/g, "")).toContain(expected);
  }
});

test("saved pages give each product name once", async ({ request }) => {
  for (const [path, name] of [
    ["/products/midnight-alibi/", "Midnight Alibi"],
    ["/products/vulpen-design/", "Vulpen Design"],
  ]) {
    const html = await (await request.get(path)).text();
    expect(html).not.toContain("fox-letter-reveal__surface");
    const heading = html.match(/<h1[^>]*>(.*?)<\/h1>/s)[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    expect(heading).toBe(name);
  }
});
