import { test, expect } from "@playwright/test";
import { canonicalUrl, routes, SITE_URL } from "../src/lib/routes";
import { pageJsonLd } from "../src/lib/structuredData";

test("separate sitemaps cover the published pages and each has a single, scoped JSON-LD graph", async ({ request, page }) => {
  const robots = await (await request.get("/robots.txt")).text();
  const listed: string[] = [];
  for (const sitemap of ["/sitemap.xml", "/brandon/sitemap.xml"]) {
    expect(robots).toContain("Sitemap: " + SITE_URL + sitemap);
    const response = await request.get(sitemap);
    expect(response.ok()).toBe(true);
    const urls = await page.evaluate(source => {
      const doc = new DOMParser().parseFromString(source, "application/xml");
      return [...doc.querySelectorAll("urlset > url > loc")].map(el => el.textContent!);
    }, await response.text());
    const personal = sitemap.startsWith("/brandon/");
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) {
      expect(new URL(url).origin).toBe(SITE_URL);
      expect(new URL(url).pathname.startsWith("/brandon/"), url).toBe(personal);
      listed.push(url);
      const html = await request.get(new URL(url).pathname, { maxRedirects: 0 });
      expect(html.status(), url).toBe(200);
      const scripts = await page.evaluate(source => {
        const doc = new DOMParser().parseFromString(source, "text/html");
        return [...doc.querySelectorAll('head script[type="application/ld+json"]')].map(el => el.textContent!);
      }, await html.text());
      expect(scripts, url).toHaveLength(1);
      const data = JSON.parse(scripts[0]);
      expect(data["@context"]).toBe("https://schema.org");
      const graph = data["@graph"];
      const entry = graph.find(node => node["@id"] === url + "#webpage");
      expect(entry?.url, url).toBe(url);
      const root = canonicalUrl(personal ? "/brandon" : "/");
      if (url !== root) {
        const crumbs = entry.breadcrumb.itemListElement;
        expect(crumbs[0].item).toBe(root);
        expect(crumbs.at(-1).item).toBe(url);
        for (const crumb of crumbs) expect(crumb.item.startsWith(canonicalUrl("/brandon"))).toBe(personal);
      }
      if (personal) {
        expect(scripts[0]).not.toMatch(/"@type":"Organization"|Zweifel Tech|#website|#organization|\/brand\//i);
        expect(graph).toContainEqual(expect.objectContaining({ "@type": "Person", name: "Brandon Zweifel" }));
        if (url === canonicalUrl("/brandon")) {
          expect(entry["@type"]).toBe("ProfilePage");
          expect(entry.mainEntity["@id"]).toBe(url + "#person");
        }
        if (url.includes("/brandon/work/") && url !== canonicalUrl("/brandon/work")) {
          expect(entry.mainEntity.author["@id"]).toBe(canonicalUrl("/brandon") + "#person");
        }
      } else {
        expect(scripts[0]).not.toMatch(/Brandon Zweifel|\/brandon\/|#person|linkedin\.com/i);
        expect(graph).toContainEqual(expect.objectContaining({ "@type": "Organization", name: "Zweifel Tech LLC" }));
        if (url.includes("/method/")) {
          expect(entry.mainEntity["@type"]).toBe("Article");
          expect(entry.mainEntity.author["@id"]).toBe(SITE_URL + "/#organization");
        }
        if (url.endsWith("/midnight-alibi/")) {
          expect(entry.mainEntity["@type"]).toBe("VideoGame");
          expect(entry.mentions["@type"]).toBe("Book");
        } else if (url.includes("/products/")) {
          expect(entry.mainEntity["@type"]).toBe(url.includes("/clever-fox-ui/") ? "SoftwareApplication" : "WebApplication");
        } else if (url.includes("/services/") && url !== canonicalUrl("/services")) {
          expect(entry.mainEntity["@type"]).toBe(url.includes("/ai-training/") ? "LearningResource" : "Service");
        }
      }
    }
  }
  expect(new Set(listed).size).toBe(listed.length);
  expect(listed).toEqual(expect.arrayContaining([...routes.map(r => canonicalUrl(r.path)), canonicalUrl("/midnight-alibi")]));
});

test("client navigation replaces personal markup, and missing and moved pages have none", async ({ page, request }) => {
  const script = page.locator('head script[type="application/ld+json"]');
  await page.goto("/brandon/");
  await expect(script).toHaveCount(1);
  const markup = () => script.textContent();
  await expect.poll(markup).toContain("ProfilePage");
  await page.locator('header a[href="/brandon/work"]').first().click();
  await expect.poll(markup).toContain(canonicalUrl("/brandon/work") + "#webpage");
  expect(await script.textContent()).not.toContain("ProfilePage");
  await page.locator('footer a[href="/"]').click();
  await expect(script).toHaveCount(1);
  await expect.poll(markup).toContain("#organization");
  expect(await script.textContent()).not.toContain("Brandon Zweifel");
  for (const path of ["/missing-page/", "/about/"]) {
    expect(await (await request.get(path)).text()).not.toContain("application/ld+json");
  }
});

test("metadata cannot terminate its script tag", () => {
  const title = "An example </script><script>alert(1)</script>";
  const json = pageJsonLd({ ...routes[0], title });
  expect(json).not.toContain("<");
  expect(JSON.parse(json)["@graph"]).toContainEqual(expect.objectContaining({ name: title }));
});
