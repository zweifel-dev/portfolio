import { expect, test } from "@playwright/test";

const path = "/products/clever-fox-ui/";
for (const width of [390, 1280]) {
  test(`Clever Fox UI shows its demo, install command and links at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(path);
    const main = page.locator("main:not([data-snapshot])");
    await expect(main.getByRole("heading", { level: 1, name: "Clever Fox UI" })).toBeVisible();

    const demo = main.locator(".ripple-preview");
    const pulse = demo.getByRole("button", { name: "Send a pulse" });
    await demo.getByRole("slider", { name: "Wave time" }).press("End");
    await expect(demo.locator("code")).toHaveText("<RippleButton duration={1800}>Send a pulse</RippleButton>");
    await pulse.click();
    await expect(pulse.locator(".fox-ripple__surface i")).toHaveCount(1);

    await expect(main.getByRole("region", { name: "Install command" })).toContainText(
      "npx shadcn@latest add https://cleverfox.zweifel.tech/r/ripple-button.json",
    );
    await main.getByRole("button", { name: "Themes" }).click();
    await expect(main.getByText(/Light, dark and contrast themes/)).toBeVisible();
    await expect(main.getByRole("link", { name: "Compare plans" })).toHaveAttribute(
      "href",
      "https://cleverfox.zweifel.tech/pricing",
    );
    await expect(main.getByRole("navigation", { name: "Clever Fox UI help" }).getByRole("link")).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

test("the lines around the fox move after a press and come to rest", async ({ page }) => {
  await page.goto(path);
  const main = page.locator("main:not([data-snapshot])");
  const surface = main.getByRole("button", { name: "Send a wave through the lines" });
  const line = surface.locator("path").nth(12);
  const rest = await line.getAttribute("d");
  await surface.click();
  await expect.poll(() => line.getAttribute("d")).not.toBe(rest);
  await expect.poll(() => line.getAttribute("d")).toBe(rest);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await surface.click();
  await page.waitForTimeout(120);
  expect(await line.getAttribute("d")).toBe(rest);
});

test("no page says how many components Clever Fox UI has", async ({ page }) => {
  for (const url of [path, "/", "/support/", "/company/"]) {
    await page.goto(url);
    expect(await page.locator("body").innerText()).not.toMatch(/\d+\s*\+?\s*(free |paid |React )?components/i);
  }
});
