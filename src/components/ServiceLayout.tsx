import { type ReactNode } from "react";
import Link from "@/components/PageLink";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import ServiceDrawing from "./ServiceDrawing";
import ServiceExample from "./ServiceExample";
import { guideBySlug, methodPath } from "@/lib/guides";
import type { Service } from "@/lib/services";

export default function ServiceLayout({ service, children }: { service: Service; children?: ReactNode }) {
  const related = service.guides.map(guideBySlug);
  const heading = {
    "ai-sdlc": "Pilot report",
    "software-architecture": "Release and handover",
    "ai-training": "What to count",
  }[service.slug];
  return (
    <div data-service={service.slug}>
      <section className="hero-band service-hero" data-tone="paper" data-label={service.shortName}>
        <ServiceDrawing service={service} />
        <div className="page-container relative grid items-center gap-8 py-10 md:grid-cols-2 lg:gap-16 lg:py-14">
          <div>
            <p className="eyebrow mb-5">{service.audience}</p>
            <h1 className="hero-title text-balance">{service.offer}</h1>
            <p className="hero-lead mt-4">{service.summary}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Button asChild variant="accent">
                <Link to={`/contact?topic=${service.cta.topic}`}>{service.cta.label} <ArrowRight /></Link>
              </Button>
              <Link className="inline-flex min-h-11 items-center text-sm font-medium hover:underline" to={`/services?service=${service.slug}`}>Consulting and AI Lab</Link>
            </div>
          </div>
          <ServiceExample service={service} />
        </div>
      </section>
      <div data-tone="paper" data-label={service.shortName}>
        {children}
        <section className="border-t bg-muted">
          <div className="page-container page-section grid gap-9 lg:grid-cols-[3fr_2fr] lg:gap-16">
            <div>
              <h2>{heading}</h2>
              <div className="mt-5 divide-y border-y">
                {service.deliverables.map(([title, copy], i) => (
                  <details key={title} className="disclosure">
                    <summary><span><span className="mr-4 font-mono text-sm text-accent-ink">0{i + 1}</span>{title}</span></summary>
                    <p className="max-w-measure pb-5 pl-8 leading-relaxed text-muted-foreground">{copy}</p>
                  </details>
                ))}
              </div>
            </div>
            <div className="self-start">
              <h2>Measures</h2>
              <ul className="mt-5 grid grid-cols-2 gap-5">
                {service.measures.map(m => <li key={m} className="border-t-2 border-accent pt-3 font-medium">{m}</li>)}
              </ul>
            </div>
          </div>
        </section>
        <section className="page-container page-section">
          <h2>{service.guideHeading}</h2>
          <nav aria-label={service.guideHeading} className="mt-5 grid gap-x-8 sm:grid-cols-2">
            {related.map(p => (
              <Link key={p.slug} to={methodPath(p.slug)} className="arrow-link justify-between border-t py-4">
                {p.title} <ArrowRight className="shrink-0" />
              </Link>
            ))}
          </nav>
        </section>
      </div>
    </div>
  );
}
