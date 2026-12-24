import { expect, test, type Locator } from "@playwright/test";

const route = "/products/midnight-alibi/";
const chapters = ["The manor", "The case", "The book", "The pages", "The game"];

for (const mobile of [false, true]) {
  test.describe(mobile ? "Midnight Alibi on a phone" : "Midnight Alibi on desktop", () => {
    test.use({
      viewport: mobile ? { width: 375, height: 812 } : { width: 1280, height: 800 },
      hasTouch: mobile,
      isMobile: mobile,
    });

    test("turn the portraits, solve the case and bring the deductions into the sample", async ({ page }) => {
      await page.goto(route);
      const main = page.locator("main:not([data-snapshot])");
      const button = (name: string) => main.getByRole("button", { name, exact: true });
      const activate = (el: Locator) => (mobile ? el.tap() : el.click());
      // Wait for cards to finish moving before the next tap. Retrying a click
      // on a moving sticky element can scroll the document to another chapter.
      const press = async (name: string) => {
        await activate(button(name));
        if (chapters.includes(name)) {
          await expect(button(name)).toHaveAttribute("aria-current", "step");
          await expect(main.locator(".story-track")).toHaveAttribute("aria-busy", "false");
        }
      };
      await main.locator(".ma-fan").evaluate(async (fan) => {
        await Promise.allSettled(fan.getAnimations({ subtree: true }).map((a) => a.finished));
      });
      for (const person of ["Ada", "Basil", "Clara"]) {
        await press("Read " + person + "’s profile");
        const face = main.locator(".ma-leaf[data-turned=true] .fox-turn__face[data-side=back]");
        await expect(face).toHaveAttribute("aria-hidden", "false");
        await expect(face).toContainText(person);
        await expect(main.locator(".ma-leaf[data-turned=true] .fox-turn")).toHaveAttribute(
          "data-resting",
          "true",
        );
        await press("Show " + person + "’s portrait");
        await expect(main.locator(".fox-turn[data-resting=false]")).toHaveCount(0);
      }

      // Listen during the handoff, before the old chapter is hidden.
      await main.evaluate((root) => {
        const observer = new MutationObserver(() => {
          const visible = root.querySelectorAll(".fox-story-chapter:not([hidden])");
          if (visible.length === 2 && Number(getComputedStyle(visible[1]).opacity) > 0) {
            root.setAttribute("data-handoff", "true");
            observer.disconnect();
          }
        });
        observer.observe(root, { subtree: true, attributes: true });
      });
      await press("Try a case");
      await expect(main).toHaveAttribute("data-handoff", "true");
      await expect(button("Reveal a clue")).toBeInViewport();
      const clue = main.locator(".ma-clue");
      await clue.evaluate((root) => {
        const out = root.querySelector("[aria-hidden=false]");
        new MutationObserver(() => {
          if (out.matches("[inert][aria-hidden=true]") && Number(getComputedStyle(out).opacity) > 0) {
            root.setAttribute("data-saw-exit", "true");
          }
        }).observe(out, { attributes: true });
      });
      await press("Reveal a clue");
      await expect(clue).toHaveAttribute("data-saw-exit", "true");
      await expect(clue.locator("[aria-hidden=false]")).toContainText("Basil was out");
      await expect(clue.locator("div").first()).toBeHidden();
      await press("Rule out Clara");
      await expect(main.getByRole("status")).toContainText("No alibi for Clara");
      await press("Rule out Basil");
      await expect(button("Basil ruled out")).toBeDisabled();
      await press("Rule out Ada");
      await expect(button("Clara was in the library")).toBeVisible();

      await press("The book");
      await expect(button("Open sample")).toBeInViewport();
      await activate(main.locator(".fox-lens__bar button"));
      await expect(main.locator(".ma-volume")).toHaveAttribute("data-visible", "true");
      await activate(main.locator(".fox-lens__bar button"));
      await press("Open sample");
      await expect(main.locator(".fox-workshop--04")).toHaveAttribute("data-ready", "true");
      await expect(main.locator(".pencil-mark").filter({ hasText: "✓" })).toHaveCount(3);
      await press("Close the book");
      await expect(button("Open sample")).toBeInViewport();
      await press("The case");
      await press("Restart case");
      await expect(button("Reveal a clue")).toBeVisible();
      await press("The pages");
      await expect(button("Return to the case")).toBeInViewport();
      await expect(main.locator(".pencil-mark").filter({ hasText: "✓" })).toHaveCount(0);
    });

    test("each game topic opens its own screenshot and support is reachable", async ({ page }) => {
      await page.goto(route + "#midnight-alibi-about");
      const main = page.locator("main:not([data-snapshot])");
      const activate = (el: Locator) => (mobile ? el.tap() : el.click());
      const gallery = main.locator(".ma-game");
      for (const [name, screen] of [
        ["Case difficulty", "methods"],
        ["Where to play", "board"],
        ["Saved progress", "profile-record"],
        ["Cases from the book", "casebook"],
      ]) {
        const trigger = gallery.getByRole("button", { name, exact: true });
        if (screen !== "methods") await activate(trigger);
        await expect(trigger).toHaveAttribute("aria-expanded", "true");
        await expect(gallery.locator(".fox-accordion__row[data-moving]")).toHaveCount(0);
        const photo = gallery.getByRole("button", { name: /^Enlarge/ });
        await expect(photo.locator("img")).toHaveAttribute(
          "src",
          "/midnight-alibi/assets/screens/" + screen + ".webp",
        );
        await activate(photo);
        await expect(page.getByRole("dialog")).toBeVisible();
        await activate(page.getByRole("button", { name: "Close image" }));
        await expect(page.getByRole("dialog")).toBeHidden();
        await activate(trigger);
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(gallery.locator(".fox-accordion__row[data-moving]")).toHaveCount(0);
      }
      await activate(main.locator(".story-rail").getByRole("button", { name: "Help & privacy" }));
      const help = main.locator(".ma-assist button");
      await expect(help).toBeInViewport();
      await activate(help);
      await expect(main.locator(".ma-help").getByRole("link")).toHaveCount(4);
      await expect(main.locator(".story-rail [aria-current]")).toHaveAttribute("aria-label", "The game");
    });
  });
}

test("the saved page gives the number of cases in the book once", async ({ request }) => {
  const html = await (await request.get(route)).text();
  const text = html.replace(/<[^>]+>/g, "");
  expect(text).toContain("80 cases on paper");
  expect(text).not.toContain("800 cases");
});

test("reduced motion and compact phones keep each stop readable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(route);
  const main = page.locator("main:not([data-snapshot])");
  for (const [index, selector] of [
    ".ma-secondary",
    ".ma-answer",
    ".fox-lens__bar button",
    ".ma-follow",
    ".ma-phone",
  ].entries()) {
    await main.getByRole("button", { name: chapters[index], exact: true }).press("Enter");
    const control = main.locator(selector);
    await expect(control).toBeInViewport();
    const bounds = await control.boundingBox();
    const rail = await main.locator(".story-rail").boundingBox();
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(rail.y + 1);
    await expect(main.locator(".fox-story-chapter:not([hidden])")).toHaveCount(1);
  }
});

test("keyboard focus follows the new chapter and returns to the revealed clue", async ({ page }) => {
  await page.goto(route);
  const main = page.locator("main:not([data-snapshot])");
  const button = (name: string) => main.getByRole("button", { name, exact: true });
  await button("Try a case").press("Enter");
  await expect(button("Reveal a clue")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button("Rule out Ada")).toBeFocused();
  await button("The book").press("Enter");
  await expect(button("The book")).toHaveAttribute("aria-current", "step");
  await expect(main.locator(".story-track")).toHaveAttribute("aria-busy", "false");
  await button("Open sample").press("Enter");
  await expect(button("Return to the case")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button("Rule out Ada")).toBeFocused();
  await expect(main.locator(".ma-clue [aria-hidden=false]")).toContainText("Basil was out");
});
