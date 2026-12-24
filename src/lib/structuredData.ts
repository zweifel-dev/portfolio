import { company } from "./company.ts";
import { personal } from "./personal.ts";
import { productAt, type Project } from "./projects.ts";
import { canonicalUrl, SITE_URL, type RouteEntry } from "./routes.ts";

const home = canonicalUrl("/");
const profile = canonicalUrl("/brandon");
const game = canonicalUrl("/midnight-alibi");
const organization = {
  "@type": "Organization", "@id": home + "#organization",
  name: company.legalName, alternateName: company.shortName, url: home,
  logo: SITE_URL + company.logo.mark.src192,
};
const person = {
  "@type": "Person", "@id": profile + "#person",
  name: personal.name, url: profile, jobTitle: personal.title,
  image: SITE_URL + personal.portrait, sameAs: [personal.linkedin],
};
const ref = (entity: { "@id": string }) => ({ "@id": entity["@id"] });
const website = {
  "@type": "WebSite", "@id": home + "#website", url: home,
  name: company.shortName, alternateName: company.legalName, publisher: ref(organization),
};

type Page = Pick<RouteEntry, "path" | "title" | "description" | "ogImage" | "section">;

function breadcrumbs({ path, section, title }: Page) {
  if (path === "/" || path === "/brandon") return undefined;
  const trail = section === "personal"
    ? [{ name: personal.name, item: profile }]
    : [{ name: company.shortName, item: home }];
  if (path.startsWith("/brandon/work/")) trail.push({ name: "Work", item: canonicalUrl("/brandon/work") });
  if (path.startsWith("/services/")) trail.push({ name: "Consulting and AI Lab", item: canonicalUrl("/services") });
  if (section === "method" && path !== "/guides") trail.push({ name: "AI guides", item: canonicalUrl("/guides") });
  if (path.startsWith("/midnight-alibi/")) trail.push({ name: "Midnight Alibi", item: game });
  trail.push({ name: title.split(" · ")[0].replace(/ – Midnight Alibi$/, ""), item: canonicalUrl(path) });
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((step, i) => ({ "@type": "ListItem", position: i + 1, ...step })),
  };
}

function webPage(page: Page, type = "WebPage") {
  const url = canonicalUrl(page.path);
  return {
    "@type": type, "@id": url + "#webpage", url, name: page.title, description: page.description,
    inLanguage: "en", breadcrumb: breadcrumbs(page),
  };
}

function article(page: Page, author: typeof person | typeof organization) {
  const url = canonicalUrl(page.path);
  return {
    "@type": "Article", "@id": url + "#article", url,
    headline: page.title.split(" · ")[0], description: page.description,
    author: ref(author), publisher: ref(author), mainEntityOfPage: { "@id": url + "#webpage" },
  };
}

// Never attach the business, its WebSite or a company breadcrumb to a personal page.
function personalGraph(page: Page) {
  const { path } = page;
  const type = path === "/brandon" ? "ProfilePage"
    : path === "/brandon/contact" ? "ContactPage"
    : path === "/brandon/work" || path === "/brandon/reflections" ? "CollectionPage" : "WebPage";
  const mainEntity = path === "/brandon" ? ref(person)
    : path.startsWith("/brandon/work/") ? article(page, person) : undefined;
  return [person, { ...webPage(page, type), author: ref(person), mainEntity }];
}

// Both pages that show the game and printed puzzle book describe the same two works.
const puzzleBook = {
  "@type": "Book", "@id": game + "#book", url: game + "#book",
  name: "Midnight Alibi", image: game + "assets/book-cover.webp",
  description: "Eighty logic puzzles in four difficulty levels, with solutions.",
};
const videoGame = {
  "@type": "VideoGame", "@id": game + "#game", url: game,
  name: "Midnight Alibi", genre: "Logic puzzle", gamePlatform: ["Web", "iOS", "Android"],
  image: game + "assets/og-image.jpg", publisher: ref(organization),
};

function productDetails(product: Project, page: Page) {
  if (product.slug === "midnight-alibi") return { mainEntity: videoGame, mentions: puzzleBook };
  return {
    mainEntity: {
      "@type": product.slug === "clever-fox-ui" ? "SoftwareApplication" : "WebApplication",
      "@id": canonicalUrl(page.path) + "#app",
      name: product.name, description: product.description, url: product.primaryAction.href,
      applicationCategory: product.slug === "vulpen-design" ? "DesignApplication" : "DeveloperApplication",
      image: SITE_URL + (page.ogImage ?? product.art.image), publisher: ref(organization),
    },
  };
}

function companyPage(page: Page) {
  const { path } = page;
  if (path === "/" || path === "/company") {
    return { ...webPage(page, path === "/" ? "WebPage" : "AboutPage"), mainEntity: ref(organization) };
  }
  if (path === "/contact") return webPage(page, "ContactPage");
  if (path === "/guides" || path === "/services" || path === "/support") return webPage(page, "CollectionPage");
  if (path === "/method" || path.startsWith("/method/")) {
    return { ...webPage(page), mainEntity: article(page, organization) };
  }
  if (path.startsWith("/services/")) {
    const lab = path === "/services/ai-training";
    return {
      ...webPage(page),
      mainEntity: {
        "@type": lab ? "LearningResource" : "Service",
        "@id": canonicalUrl(path) + (lab ? "#experiment" : "#service"),
        name: page.title.split(" · ")[0], description: page.description, url: canonicalUrl(path),
        provider: ref(organization),
      },
    };
  }
  const product = productAt(path);
  if (product) return { ...webPage(page), ...productDetails(product, page) };
  if (canonicalUrl(path) === game) return { ...webPage(page), mainEntity: videoGame, mentions: puzzleBook };
  return webPage(page);
}

// The static game pages and the React app use the same IDs and serialization.
export function pageJsonLd(page: Page) {
  const graph = page.section === "personal" ? personalGraph(page) : [
    organization, website, { ...companyPage(page), isPartOf: ref(website), publisher: ref(organization) },
  ];
  // A literal closing script tag in a title or description must not terminate prerendered JSON.
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
