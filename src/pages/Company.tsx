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
      eyebrow="Company"
      title="Zweifel Tech"
      lead="Veteran-owned · Illinois"
      aside={
        <div className="company-mark">
          <img src={company.logo.emblem.src320} srcSet={`${company.logo.emblem.src320} 320w, ${company.logo.emblem.src640} 640w`}
            sizes="(min-width: 768px) 240px, 90px" alt="Nine-tailed fox emblem" width={240} height={231} />
        </div>
      }
    />

    <section className="page-section">
      <div className="page-container grid gap-12 lg:grid-cols-3 lg:gap-16">
        <div>
          <p className="eyebrow mb-3">Services</p>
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
          <p className="eyebrow mb-3">Products</p>
          <ul className="company-products space-y-4">
            {activeProjects.map((p) => (
              <li key={p.slug}>
                <Link to={`/projects?product=${p.slug}`} className="group flex items-center gap-3" data-product={p.colors}>
                  <img src={p.art.image} width="44" height="44" alt="" className="h-11 w-11 rounded-lg object-cover" />
                  <span><strong className="block">{p.name}</strong><span className="text-sm text-muted-foreground">{p.category}</span></span>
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
        </div>
      </div>
    </section>

    <section className="page-section border-t bg-muted">
      <div className="page-container">
        <p className="eyebrow mb-3">Customer support</p>
        <Link to="/support" className="arrow-link">Help, privacy & deletion <ArrowRight /></Link>
      </div>
    </section>
  </>
);

export default Company;
