import { expect, test, type Page } from "@playwright/test";
import { routes } from "../src/lib/routes";

const paths = [...routes.filter(route => route.section !== "projects").map(route => route.path), "/404.html"];

for (const path of paths) {
  test(`interaction coverage on ${path}`, async ({ page }) => {
    await page.goto(path);
    await page.locator("main:not([data-snapshot]) h1").waitFor();
    await expect(page.locator(".studio-paper")).toHaveCSS("background-color", "rgb(246, 245, 239)");
    await expect(page.locator(".studio-paper > .fox-dot-weave__texture")).toBeVisible();
    await expect(page.locator(".studio-flow .paper-flux").first()).toBeVisible();
    // Exercise the shared activation handlers without visiting outside links,
    // submitting a form or replacing the page halfway through the inventory.
    const gaps = await page.locator("[data-studio]").evaluate(frame => {
      const missing: string[] = [];
      const cancel = (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
      };
      frame.addEventListener("click", cancel, true);
      for (const el of frame.querySelectorAll<HTMLElement>("a[href], button:enabled, summary, input, select, textarea")) {
        if (el.closest('[aria-hidden="true"], [inert]') || el.matches('input[type="hidden"]')) continue;
        const name = el.getAttribute("aria-label") || el.getAttribute("name") || el.textContent.trim().slice(0, 45);
        if (!el.closest(".fox-focus-ring") && !el.matches('a[href="#main"]')) missing.push("focus: " + name);
        if (el.matches("input, select, textarea")) continue;
        if (el.matches(".fox-ripple")) {
          el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0 }));
          if (!el.querySelector(".fox-ripple__surface i")?.getAnimations().length) missing.push("ripple: " + name);
        } else {
          el.click();
          if (!el.getAnimations().some(a => a.id === "press")) missing.push("press: " + name);
        }
      }
      frame.removeEventListener("click", cancel, true);
      return missing;
    });
    expect(gaps).toEqual([]);

    // Include summaries nested inside plans and guide chapters. Exercise both
    // directions, letting each grid settle before reversing it.
    const abrupt = await page.locator("main details").evaluateAll(async details => {
      const missing: string[] = [];
      for (const open of [true, false]) {
        for (const el of details as HTMLDetailsElement[]) {
          if (el.open === open) continue;
          const trigger = el.querySelector("summary");
          const before = el.offsetHeight;
          trigger.click();
          const transitions = el.getAnimations().filter(a =>
            a instanceof CSSTransition && a.transitionProperty === "grid-template-rows");
          if (!transitions.length && before && before !== el.offsetHeight) missing.push(trigger.textContent.trim());
          transitions.forEach(t => t.finish());
        }
        await new Promise(requestAnimationFrame);
      }
      return missing;
    });
    expect(abrupt).toEqual([]);
    // The frame must still cover the footer after those disclosures resize it.
    await expect.poll(() => coversDocument(page)).toBe(true);
  });
}

// Follow the content through a real pointer click. The press animation alone
// says nothing about whether the old panel disappears on the very first frame.
test("switching examples preserves the outgoing content through its fade", async ({ page }) => {
  for (const [path, selector, button, result] of [
    ["/services", ".delivery-flow", "Without AI", "420 changes"],
    ["/services/software-architecture", ".build-preview", "Prototype", "Rule out Basil"],
    ["/brandon/work", "main .hero-band", "Team growth", "15 → 65+"],
    // Midnight Alibi keeps its clue layers mounted. Its transition test is in midnight-alibi.spec.ts.
    ["/services/ai-sdlc", ".fox-panel", "Trace a change", "A receipt went missing"],
  ]) {
    await page.goto(path);
    await page.locator("main:not([data-snapshot]) h1").waitFor();
    const example = page.locator(selector);
    await example.evaluate(root => {
      const observer = new MutationObserver(() => {
        const old = root.querySelector('.step-panel[inert][aria-hidden="true"]');
        if (old && Number(getComputedStyle(old).opacity) > 0) {
          root.setAttribute("data-saw-exit", "true");
          observer.disconnect();
        }
      });
      observer.observe(root, { childList: true, attributes: true, subtree: true });
    });
    await example.getByRole("button", { name: button, exact: true }).click();
    await expect(example, path).toHaveAttribute("data-saw-exit", "true");
    await expect(example.locator(".step-panel[inert]")).toHaveCount(0);
    await expect(example).toContainText(result);
  }
});

test("the consulting and support disclosures grow below their headings", async ({ page }) => {
  // It opens and closes seven panels and waits for every animation.
  test.setTimeout(60_000);
  for (const [path, selector] of [
    ["/services", ".practice-more > details > summary"],
    ["/support", ".support-card summary"],
  ]) {
    await page.goto(path);
    await page.locator("main:not([data-snapshot]) h1").waitFor();
    await page.evaluate(() => document.fonts.ready);
    for (const trigger of await page.locator(selector).all()) {
      await trigger.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await trigger.hover();
      const position = () => trigger.evaluate(async el => {
        const details = el.parentElement;
        const animations = [...details.getAnimations(), ...el.closest("section").getAnimations()];
        await Promise.allSettled(animations.map(a => a.finished));
        return el.getBoundingClientRect().top + scrollY;
      });
      const before = await position();
      await trigger.click();
      await expect(trigger.locator("..")).toHaveJSProperty("open", true);
      expect(Math.abs(await position() - before), await trigger.innerText()).toBeLessThan(2);
      await trigger.click();
      await position();
    }
  }
});

test("mobile break-even and reset keep the same button under the pointer", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/services/ai-training");
  const button = page.locator("main:not([data-snapshot]) .lab-result button");
  await button.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  const before = await button.boundingBox();
  for (const text of ["Break-even", "$35 less with AI"]) {
    await button.click();
    await expect(page.locator(".lab-result output")).toHaveText(text);
    const after = await button.boundingBox();
    expect(Math.abs(after.y - before.y)).toBeLessThan(2);
    expect(after.width).toBeCloseTo(before.width, 0);
  }
});

test("every product menu fades on closing and gives focus back", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const { path } of routes.filter(r => r.section === "projects")) {
    await page.goto(path);
    await page.locator("main:not([data-snapshot]) h1").waitFor();
    const opener = page.getByRole("button", { name: "Open menu" });
    await opener.click();
    const menu = page.getByRole("dialog");
    await menu.locator("summary").click();
    await expect(menu.getByRole("link", { name: /Foxtrail/ })).toBeVisible();
    await menu.evaluate(dialog => {
      dialog.addEventListener("transitionrun", (event: TransitionEvent) => {
        if (event.target === dialog && !dialog.hasAttribute("open") && event.propertyName === "opacity") {
          dialog.setAttribute("data-saw-close", "true");
        }
      });
    });
    await menu.getByRole("button", { name: "Close menu" }).click();
    await expect(page.locator("#mobile-menu"), path).toHaveAttribute("data-saw-close", "true");
    await expect(opener).toBeFocused();
  }
});

test("reversing a guide filter keeps the user's position and only the last results", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 650 });
  await page.goto("/guides");
  const filters = page.locator("main:not([data-snapshot]) .guide-filters");
  await filters.evaluate(async () => {
    await document.fonts.ready;
    window.scrollTo({ top: 80, behavior: "instant" });
  });
  for (const name of ["Setup", "Development", "Delivery", "Setup"]) {
    // Click where the button is already visible. Locator.click can scroll
    // the page to account for scroll-padding before the pointer even lands.
    const button = filters.getByRole("button", { name, exact: true });
    const box = await button.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(button).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => scrollY)).toBe(80);
  }
  await expect(page.locator(".guide-result")).toHaveCount(2);
  await expect(page.locator(".guide-result[inert]")).toHaveCount(0);
  expect(await page.evaluate(() => scrollY)).toBe(80);
  await expect(page.getByRole("link", { name: "Setup checklist" })).toBeVisible();
});

test("opening a guide during a smooth scroll starts at the new heading", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const link = page.locator('main:not([data-snapshot]) a[href="/method/stage-contract"]').first();
  await link.evaluate(async el => {
    await document.fonts.ready;
    el.focus({ preventScroll: true });
    window.scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: "smooth" });
  });
  await page.waitForFunction(() => window.scrollY > 100);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/method\/stage-contract\/?$/);
  await expect(page.locator("main h1")).toBeInViewport();
  await page.evaluate(async () => {
    await new Promise(requestAnimationFrame);
    await Promise.allSettled(document.getAnimations().filter(a =>
      a.effect?.getTiming().iterations !== Infinity).map(a => a.finished));
  });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("contact confirmation comes into view and the next form starts empty", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route("**/*", route => route.request().method() === "GET" ? route.continue() : route.abort());
  await page.goto("/contact");
  const form = page.locator("main:not([data-snapshot]) form");
  await form.locator("[name=name]").fill("Local test");
  await form.locator("[name=email]").fill("test@example.org");
  await form.locator("[name=body]").fill("Local preview only.");
  // The local-only confirmation branch exercises the UI without writing an inquiry.
  await form.locator("[name=website]").evaluate((el: HTMLInputElement) => { el.value = "test"; });
  await form.getByRole("button", { name: "Send message" }).click();
  const confirmation = page.locator(".ruled-card[role=status]");
  await expect(confirmation).toBeFocused();
  await expect(confirmation).toBeInViewport({ ratio: .98 });
  await confirmation.getByRole("button", { name: "Send another message" }).click();
  await expect(form.locator("[name=name]")).toHaveValue("");
  await expect(form).toContainText("0 / 3 required");
});

test("skipping guide steps fades both panels and moves the line without shifting the controls", async ({ page }) => {
  await page.goto("/method/stage-contract");
  const map = page.locator("main:not([data-snapshot]) .step-map");
  const result = await map.evaluate(async root => {
    await document.fonts.ready;
    root.scrollIntoView({ block: "center", behavior: "instant" });
    const top = root.getBoundingClientRect().top;
    const next = root.querySelector<HTMLElement>(".studio-next");
    const width = next.offsetWidth;
    const line = root.querySelector(".step-progress");
    const original = root.querySelector<HTMLElement>(".step-panel");
    const widths = new Set<number>();
    let fadingOut = false, fadingIn = false, shifted = false;
    root.querySelectorAll<HTMLButtonElement>(".step-track button")[2].click();
    const start = performance.now();
    do {
      await new Promise(requestAnimationFrame);
      const active = root.querySelector<HTMLElement>(".step-panel:not([inert])");
      const opacity = Number(getComputedStyle(active).opacity);
      fadingIn ||= active !== original && opacity > 0 && opacity < 1;
      fadingOut ||= original.inert && original.isConnected && Number(getComputedStyle(original).opacity) > 0;
      widths.add(Math.round(line.getBoundingClientRect().width));
      shifted ||= Math.abs(root.getBoundingClientRect().top - top) > 1 || next.offsetWidth !== width;
    } while (performance.now() - start < 500);
    return { fadingIn, fadingOut, shifted, moving: widths.size > 2 };
  });
  expect(result).toEqual({ fadingIn: true, fadingOut: true, shifted: false, moving: true });
  await expect(map.locator(".step-panel")).toHaveCount(1);
  await expect(map.getByRole("heading", { name: "Execution" })).toBeVisible();
  await expect(map.getByRole("button", { name: "Output", exact: true })).toBeVisible();
});

test("the step strip follows quick keyboard reversals and respects reduced motion on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/method/stage-contract");
  const map = page.locator("main:not([data-snapshot]) .step-map");
  const event = map.getByRole("button", { name: "1 Event" });
  const last = map.getByRole("button", { name: "6 Transition" });
  await event.focus();
  await page.keyboard.press("End");
  await page.keyboard.press("Home");
  await expect(event).toBeFocused();
  await expect(map.locator(".step-panel")).toHaveCount(1);
  await expect(event).toBeInViewport({ ratio: .98 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.keyboard.press("End");
  await expect(last).toBeFocused();
  await expect(last).toBeInViewport({ ratio: .98 });
  await expect(map.getByRole("heading", { name: "Transition" })).toBeVisible();
  expect(await map.locator(".step-panels").evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("keyboard selection and animated chart updates keep the sliders in place", async ({ page }) => {
  await page.goto("/method/measurement");
  const steps = page.getByRole("slider", { name: "Required steps" });
  await steps.evaluate(async el => {
    await document.fonts.ready;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus({ preventScroll: true });
  });
  const position = () => steps.evaluate(el => el.getBoundingClientRect().top);
  const before = await position();
  await steps.press("End");
  await expect(page.locator(".survival li")).toHaveCount(10);
  await steps.press("Home");
  await expect(page.locator(".survival li")).toHaveCount(1);
  expect(await position()).toBeCloseTo(before, 0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await steps.press("End");
  await expect(page.locator(".survival li")).toHaveCount(10);
  expect(await page.locator(".survival").evaluate(el => el.getAnimations().length)).toBe(0);
});

test("the home kitchen comparison and magnifier are keyboard accessible", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Vulpen Design", exact: true }).click();
  await page.getByRole("button", { name: "Try demo" }).click();
  const slider = page.getByRole("slider", { name: "Compare kitchen views" });
  await slider.press("End");
  await expect(slider).toHaveValue("100");
  const magnifier = page.getByRole("button", { name: "Magnify kitchen view" });
  await magnifier.click();
  await expect(page.locator(".kitchen-lens")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(magnifier).toBeFocused();
  await expect(slider).toHaveValue("100");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Try demo" })).toBeFocused();
});

test("opening a wide guide figure keeps horizontal scrolling inside its table", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/method");
  await page.locator("#automation-vs-autonomy summary").click();
  const matrix = page.getByRole("region", { name: /Responsibility matrix/ });
  await expect(matrix).toBeVisible();
  expect(await matrix.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

async function duringStartup(page: Page, path: string, interact: () => Promise<void>) {
  let release!: () => void;
  const download = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/assets/index-*.js", async route => {
    await download;
    await route.continue();
  });
  await page.goto(path, { waitUntil: "commit" });
  try {
    await expect(page.locator("main[data-snapshot]")).toBeVisible();
    await interact();
  } finally {
    release();
  }
  await page.locator("main:not([data-snapshot]) h1").waitFor();
}

test("a plan and a slider changed before startup retain their state", async ({ page }) => {
  const pilot = page.locator("#ai-sdlc summary").first();
  const steps = page.getByRole("slider", { name: "Required steps" });
  await duringStartup(page, "/services", async () => {
    await pilot.click();
    await steps.press("End");
  });
  await expect(page.locator("#ai-sdlc details").first()).toHaveAttribute("open", "");
  await expect(steps).toHaveValue("10");
  await expect(page.locator(".survival li")).toHaveCount(10);
});

test("a mobile menu tap before startup is honored", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 840 });
  await duringStartup(page, "/method/stage-contract", () => page.getByRole("button", { name: "Open menu" }).click());
  await expect(page.getByRole("dialog", { name: "Site menu" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("early contact edits survive startup without submitting or overwriting the linked topic", async ({ page }) => {
  const name = page.locator("input[name=name]");
  await duringStartup(page, "/contact?topic=training", async () => {
    await expect(page.locator("button[type=submit]")).toBeDisabled();
    await name.fill("Example");
  });
  await expect(name).toHaveValue("Example");
  await expect(name).toBeFocused();
  await expect(page.locator("select[name=topic]")).toHaveValue("training");
  await expect(page.getByText("1 / 3 required")).toBeVisible();
  await expect(page.locator("button[type=submit]")).toBeEnabled();
});

function coversDocument(page: Page) {
  return page.locator(".studio-paper").evaluate(paper => {
    const area = paper.getBoundingClientRect();
    const dots = paper.querySelector(".fox-dot-weave__texture").getBoundingClientRect();
    const footer = document.querySelector("footer").getBoundingClientRect();
    const bands = [...paper.querySelectorAll(".paper-flux")];
    return dots.top <= area.top + 1 && dots.bottom >= footer.bottom - 1 &&
      bands[0].getBoundingClientRect().top <= document.querySelector("main").getBoundingClientRect().top + 1 &&
      bands.at(-1).getBoundingClientRect().bottom >= footer.bottom - 1 &&
      bands.every(band => {
        const paths = band.querySelectorAll("g:first-child path");
        return paths.length > 1 && getComputedStyle(paths[0]).stroke === "rgb(37, 117, 196)" &&
          getComputedStyle(paths[paths.length - 1]).stroke === "rgb(188, 126, 9)";
      });
  });
}

test("blue and gold reach the foot of a narrow page after it grows", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of ["/", "/guides", "/company", "/method/foundation"]) {
    await page.goto(path);
    await page.locator("main:not([data-snapshot]) h1").waitFor();
    if (path === "/") await page.getByRole("button", { name: "Try demo" }).click();
    if (path === "/company") await page.getByRole("button", { name: "Explore Foxtrail" }).click();
    if (path === "/method/foundation") {
      await page.locator("article details").evaluateAll(nodes => nodes.forEach(n => n.setAttribute("open", "")));
    }
    await page.evaluate(() => document.querySelector("footer").scrollIntoView({ behavior: "instant" }));
    await expect.poll(() => coversDocument(page)).toBe(true);
    await expect(page.locator(".paper-flux svg").last()).toHaveAttribute("data-running", "true");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(".paper-flux svg").last()).toHaveAttribute("data-running", "false");
    await page.emulateMedia({ reducedMotion: "no-preference" });
  }
});

test("Foxtrail switches metrics, traces a change and reveals the report", async ({ page }) => {
  await page.goto("/products/foxtrail");
  await page.locator("main:not([data-snapshot]) h1").waitFor();
  await expect(page.locator(".studio-paper")).toHaveCount(0);
  await expect(page.locator(".ft-lines svg")).toHaveAttribute("data-running", "true");
  const metric = page.getByRole("radiogroup", { name: "Delivery metric" });
  await metric.getByLabel("Time").press("ArrowRight");
  await expect(page.getByText("Estimated cost per success")).toBeVisible();
  await expect(page.locator(".fox-ticker__readout")).toHaveAttribute("data-value", "27.8");
  await metric.getByLabel("Cost").press("ArrowRight");
  await expect(page.getByText("Successful deliveries")).toBeVisible();
  await page.getByRole("button", { name: "Trace a change" }).click();
  await expect(metric).toBeHidden();
  for (const label of ["Code", "Review", "Deploy"]) {
    await page.getByRole("button", { name: "Next · " + label }).click();
    await expect(page.getByRole("button", { name: label, exact: true })).toHaveAttribute("aria-pressed", "true");
  }
  await page.getByRole("button", { name: "Compare deliveries" }).click();
  await expect(metric.getByLabel("Success")).toBeChecked();
  const report = page.locator(".ft-report button");
  await report.click();
  await expect(report).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: /Open sample report/ })).toBeVisible();
  await report.click();
  await expect(report).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("tab", { name: "Code" }).press("ArrowRight");
  await expect(page.getByText("Team glossary / Paid")).toBeVisible();
});

test("copy controls use the displayed Foxtrail call and current guide step", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "clipboard", {
    value: { writeText: async (code: string) => { document.body.dataset.copied = code; } },
  }));
  for (const [path, code] of [["/products/foxtrail", "send_receipt()"], ["/method/foundation", "CODEOWNERS\nAGENTS.md"]]) {
    await page.goto(path);
    await page.locator("main:not([data-snapshot]) h1").waitFor();
    if (path === "/method/foundation") await page.locator(".step-track button").nth(1).click();
    const snippet = page.getByRole("region", { name: /Receipt function call|Example repository paths/ });
    await expect(snippet.locator("code")).toHaveText(code);
    await page.getByRole("button", { name: "Copy code" }).click();
    await expect(page.locator("body")).toHaveAttribute("data-copied", code);
  }
});

test("Foxtrail preserves a metric selection and tab made before startup", async ({ page }) => {
  await duringStartup(page, "/products/foxtrail", async () => {
    await page.getByRole("radio", { name: "Cost" }).check();
    await page.getByRole("tab", {name: "Glossary"}).click();
  });
  await expect(page.getByText("Estimated cost per success")).toBeVisible();
  await expect(page.getByText("Team glossary / Paid")).toBeVisible();
});

test("Foxtrail keeps the dots and animated flux behind the entire page", async ({ page }) => {
  await page.goto("/products/foxtrail");
  await page.locator("main:not([data-snapshot]) h1").waitFor();
  const layer = page.locator(".ft-current svg");
  await expect(layer).toHaveAttribute("data-running", "true");
  const strand = layer.locator("path").first();
  const shape = await strand.getAttribute("d");
  await expect(strand).not.toHaveAttribute("d", shape!);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(layer).toHaveAttribute("data-running", "false");

  for (const width of [930, 390]) {
    await page.setViewportSize({ width, height: 865 });
    for (const expanded of [false, true]) {
      if (expanded) await page.getByRole("button", { name: "Preview sample report" }).click();
      await expect.poll(() => page.locator(".ft-surface").evaluate(surface => {
        const top = surface.querySelector("main").getBoundingClientRect().top;
        const bottom = surface.querySelector("footer").getBoundingClientRect().bottom;
        const covers = [".fox-dot-weave__texture", ".ft-flow", ".ft-current"].every(selector => {
          const bounds = surface.querySelector(selector).getBoundingClientRect();
          return bounds.top <= top + 1 && bounds.bottom >= bottom - 1;
        });
        const transparent = [...surface.querySelectorAll(".ft-page, .ft-hero, .ft-block, .ft-bottom, footer")]
          .every(section => getComputedStyle(section).backgroundColor === "rgba(0, 0, 0, 0)" &&
            getComputedStyle(section).borderTopWidth === "0px");
        return { covers, transparent };
      })).toEqual({ covers: true, transparent: true });
    }
    await page.getByRole("button", { name: "Hide report preview" }).click();
  }
});
