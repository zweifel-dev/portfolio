import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import { company } from "@/lib/company";
import ServiceArt from "@/components/ServiceArt";
import { services } from "@/lib/services";
import { activeProjects } from "@/lib/projects";

const Company = () => (
  <>
    <PageHero
      eyebrow="Veteran-owned · Illinois"
      title="Zweifel Tech"
      lead="We build software and write guides for teams working with AI."
      aside={
        <div className="company-mark">
          <img src={company.logo.emblem.src320} srcSet={`${company.logo.emblem.src320} 320w, ${company.logo.emblem.src640} 640w`}
            sizes="(min-width: 768px) 240px, 90px" alt="Nine-tailed fox emblem" width={240} height={231} />
        </div>
      }
    >
      <Link to="/guides" className="inline-flex min-h-11 items-center gap-2 font-medium text-accent">AI guides for software teams <ArrowRight size={18} /></Link>
    </PageHero>

    <section className="page-section">
      <div className="page-container grid gap-10 lg:grid-cols-[1fr_1.3fr_1fr] lg:gap-12">
        <div>
          <p className="eyebrow mb-3">Consulting and training</p>
          <ul className="company-services space-y-2">
            {services.map((s) => (
              <li key={s.slug}>
                <Link to={s.path} className="arrow-link min-h-11">
                  <ServiceArt slug={s.slug} /> {s.offer} <ArrowRight />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-3">Our products</p>
          <ul className="company-products space-y-4">
            {activeProjects.map((p) => (
              <li key={p.slug}>
                <Link to={`/projects?product=${p.slug}`} className="group flex items-center gap-3" data-product={p.colors}>
                  <img src={p.art.image} width="44" height="44" alt="" className="h-11 w-11 rounded-lg object-cover" />
                  <span><strong className="block">{p.name}</strong><span className="text-sm text-muted-foreground">{p.category}</span></span>
                  <ArrowRight size={18} className="ml-auto shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-3">Contact details</p>
          <dl className="space-y-5">
            <div>
              <dt className="text-sm text-muted-foreground">Mailing address</dt>
              <dd className="font-medium">
                <address className="not-italic">
                  {company.mailingAddress.slice(1).map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Email</dt>
              <dd>
                <a href={`mailto:${company.email}`} className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline">
                  {company.email}
                </a>
              </dd>
            </div>
          </dl>
          <Link to="/contact" className="arrow-link mt-3">Send a message <ArrowRight /></Link>
        </div>
      </div>
    </section>

    <section className="border-t bg-muted">
      <div className="page-container flex flex-wrap items-center justify-between gap-x-6 py-6">
        <h2 className="text-xl">Product support</h2>
        <Link to="/support" className="arrow-link">Help, privacy and account deletion <ArrowRight /></Link>
      </div>
    </section>
  </>
);

export default Company;
