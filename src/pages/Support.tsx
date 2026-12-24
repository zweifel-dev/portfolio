import SectionNav from "@/components/SectionNav";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import { company, mailto } from "@/lib/company";
import { activeProjects, type Project } from "@/lib/projects";

const SupportLink = ({ href, children }: { href: string; children: React.ReactNode }) => {
  const external = href.startsWith("http");
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="arrow-link min-h-11"
    >
      {children} <Icon />
    </a>
  );
};

const links = (p: Project) =>
  [
    { href: p.support.help, label: p.support.helpLabel },
    { href: p.support.privacy, label: "Privacy policy" },
    { href: p.support.terms, label: "Terms" },
    p.support.deleteData && { href: p.support.deleteData, label: "Delete your data" },
  ].filter(Boolean) as { href: string; label: string }[];

const products = activeProjects.map(({ slug, name }) => ({ value: slug, label: name, href: "#" + slug }));

const Support = () => {
  return (
    <>
      <PageHero
        eyebrow="Support"
        title="Product help"
      />
      <section className="page-section support-body" data-tone="read" data-label="Support">
        <div className="page-container grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          <SectionNav label="Product help" items={products} />
          {activeProjects.map((p) => (
            <section id={p.slug} key={p.slug} tabIndex={-1} aria-labelledby={`${p.slug}-h`} className="scroll-mt-24 support-card surface-card flex flex-col p-7 lg:p-8" data-product={p.colors}>
              <img src={p.art.image} width="48" height="48" alt="" className="mb-4 h-16 w-16 rounded-lg object-cover" />
              <h2 id={`${p.slug}-h`} className="text-[1.5rem]">
                {p.name}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">{p.category}</p>
              <ul className="mt-5 flex-1 space-y-1">
                {links(p).map((l) => (
                  <li key={l.href}>
                    <SupportLink href={l.href}>{l.label}</SupportLink>
                  </li>
                ))}
              </ul>
              <details className="disclosure mt-5 border-t text-sm">
                <summary>Contact support</summary>
                <p className="mb-2 text-muted-foreground">{p.support.note}</p>
                <a href={p.support.email ? `mailto:${p.support.email}` : mailto(`Support: ${p.name}`)}
                  className="arrow-link break-all">{p.support.email ?? company.email}</a>
              </details>
            </section>
          ))}
        </div>
      </section>
    </>
  );
};

export default Support;
