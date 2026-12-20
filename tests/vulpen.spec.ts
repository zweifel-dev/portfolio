import { expect, test, type Locator } from "@playwright/test";

const path = "/products/vulpen-design/";
for (const mobile of [false, true]) {
  test.describe(`Vulpen Design on ${mobile ? "mobile" : "desktop"}`, () => {
    test.use({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 },
      hasTouch: mobile,
      isMobile: mobile,
    });
    const activate = (item: Locator) => (mobile ? item.tap() : item.click());

    test("the plan, caption and selected view stay synchronized", async ({ page }) => {
      await page.goto(path);
      const main = page.locator("main:not([data-snapshot])");
      const slider = main.getByRole("slider", { name: "Compare kitchen views" });
      const view = (name: string) => main.getByRole("radio", { name });
      await expect(slider).toHaveAttribute("aria-valuenow", "50");
      await expect(main.getByRole("button", { name: /lens|magnif|walls/i })).toHaveCount(0);
      await expect(main.getByRole("slider")).toHaveCount(1);
      await slider.evaluate((el) => {
        const watch = new MutationObserver(() => {
          const n = Number(el.getAttribute("aria-valuenow"));
          if (n > 50 && n < 100) {
            el.setAttribute("data-test-in-motion", "true");
            watch.disconnect();
          }
        });
        watch.observe(el, { attributes: true, attributeFilter: ["aria-valuenow"] });
      });
      await activate(view("2D plan"));
      await expect(slider).toHaveAttribute("aria-valuenow", "100");
      await expect(slider).toHaveAttribute("data-test-in-motion", "true");
      await expect(main.getByText(/12-foot kitchen/)).toBeVisible();
      await activate(view("3D view"));
      await expect(slider).toHaveAttribute("aria-valuenow", "0");
      await expect(main.getByText(/cabinets, table/)).toBeVisible();
      const box = await slider.boundingBox();
      const position = { x: box.width * 0.3, y: box.height / 2 };
      if (mobile) await slider.tap({ position });
      else await slider.click({ position });
      await expect(slider).toHaveAttribute("aria-valuenow", "30");
      await expect(view("Compare")).toBeChecked();
      await activate(view("Compare"));
      await expect(slider).toHaveAttribute("aria-valuenow", "50");
      await slider.press("ArrowRight");
      await expect(slider).toHaveAttribute("aria-valuenow", "52");
      await slider.press("Home");
      await expect(view("3D view")).toBeChecked();
      await slider.press("End");
      await expect(view("2D plan")).toBeChecked();
      await expect(slider).toHaveAttribute("aria-valuenow", "100");
    });

    test("tool descriptions switch sheets and help links are reachable only when open", async ({ page }) => {
      await page.goto(path);
      const main = page.locator("main:not([data-snapshot])");
      const features = main.getByRole("region", { name: "Inside Vulpen" });
      for (const [name, caption] of [
        ["File exports", "File exports"],
        ["AI room renders", "Render input"],
        ["Team access", "Team access"],
        ["Floor plans", "Floor plans"],
      ]) {
        const button = features.getByRole("button", { name });
        await activate(button);
        await expect(button).toHaveAttribute("aria-expanded", "true");
        await expect(features.locator('.vp-sheet[data-up="true"]')).toContainText(caption);
        await expect(features.locator('.vp-sheet[data-up="true"]')).toHaveCSS("opacity", "1");
        await expect(features.locator('.fox-accordion__panel[aria-hidden="false"]')).toBeVisible();
      }
      const help = main.getByRole("button", { name: "Help & privacy" });
      const support = main.getByRole("navigation", { name: "Vulpen Design help" });
      await expect(support).toHaveCount(0);
      await activate(help);
      await expect(support.getByRole("link")).toHaveCount(4);
      await expect(support.getByRole("link", { name: "Product support" })).toHaveAttribute(
        "href",
        "/support#vulpen-design",
      );
      await activate(help);
      await expect(support).toHaveCount(0);
      await expect(main.locator("#vp-resources")).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        page.viewportSize().width,
      );
    });
  });
}

test("Vulpen switches views immediately with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path);
  const main = page.locator("main:not([data-snapshot])");
  await main.getByRole("radio", { name: "2D plan" }).click();
  expect(await main.getByRole("slider").getAttribute("aria-valuenow")).toBe("100");
  await main.getByRole("button", { name: "Help & privacy" }).click();
  await expect(main.locator("#vp-resources")).toHaveCSS("transition-duration", "0s");
});
