import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { serveDist } from "../scripts/serve-dist.mjs";
import path from "node:path";
const { server, port } = await serveDist({ root: path.resolve("dist") });
const base = `http://127.0.0.1:${port}`;
await mkdir("shots", { recursive: true });
const browser = await chromium.launch();
for (const [size, width, height] of [["desktop", 1280, 860], ["tablet", 820, 1100], ["phone", 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: width < 800 ? 2 : 1 });
  const ready = async url => {
    await page.goto(base + url, { waitUntil: "networkidle" });
    await page.locator("main:not([data-snapshot])").waitFor();
    await page.waitForTimeout(1200);
  };
  const main = page.locator("main");
  await ready("/products/clever-fox-ui/");
  await page.screenshot({ path: `shots/${size}-top.png` });
  // Reveal effects wait for the viewport, so visit the whole page before the long picture.
  for (let y = 0; y < await page.evaluate(() => document.body.scrollHeight); y += 500) { await page.evaluate(v => scrollTo(0, v), y); await page.waitForTimeout(120); }
  await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(400);
  await page.screenshot({ path: `shots/${size}-full.png`, fullPage: true });
  await main.getByRole("button", { name: "Send a wave" }).click(); await page.waitForTimeout(350);
  await main.locator(".cf-hero").screenshot({ path: `shots/${size}-wave.png` });
  if (width >= 900) {
    await page.evaluate(() => scrollTo(0, 0));
    await page.locator(".site-items .product-menu summary").click(); await page.waitForTimeout(500);
    await page.screenshot({ path: `shots/${size}-menu.png` });
  }
  await ready("/");
  await main.getByRole("button", { name: "Clever Fox UI", exact: true }).click(); await page.waitForTimeout(900);
  await main.locator(".home-products").screenshot({ path: `shots/${size}-home.png` });
  await main.getByRole("button", { name: "Try demo" }).click(); await page.waitForTimeout(900);
  await main.locator(".home-products").screenshot({ path: `shots/${size}-home-demo.png` });
  await ready("/support/");
  await page.screenshot({ path: `shots/${size}-support.png`, fullPage: true });
  await ready("/company/");
  await main.getByRole("button", { name: "Clever Fox UI", exact: true }).click(); await page.waitForTimeout(1200);
  await page.screenshot({ path: `shots/${size}-company.png`, fullPage: true });
  await page.close();
}
await browser.close(); server.close();
