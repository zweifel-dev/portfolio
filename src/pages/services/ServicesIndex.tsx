import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import PageHero from "@/components/PageHero";
import FounderBlock from "@/components/FounderBlock";
import { Button } from "@/components/ui/button";
import { services } from "@/lib/services";

const ServicesIndex = () => (
  <>
    <PageHero eyebrow="Services" title="What does your team need?" lead="Start with one release, one pilot or a hands-on workshop.">
      <Button asChild variant="accent"><Link to="/contact">Start a conversation <ArrowRight /></Link></Button>
    </PageHero>
    <section className="page-container page-section">
      <div className="grid gap-5 lg:grid-cols-3">
        {services.map(s => (
          <Link key={s.slug} to={s.path} className="group surface-card flex flex-col p-6">
            <div className="flex items-center justify-between gap-3">
              <span className="card-icon"><s.icon size={22} /></span>
              <ArrowRight size={20} className="text-primary transition-transform group-hover:translate-x-1" />
            </div>
            <h2 className="mt-5">{s.offer}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{s.audience}</p>
            <ol className="mt-6 space-y-3 border-t pt-5">
              {s.steps.map(([name], i) => (
                <li key={name} className="flex gap-3 text-sm leading-relaxed">
                  <span className="font-mono text-accent-ink">0{i + 1}</span>{name}
                </li>
              ))}
            </ol>
          </Link>
        ))}
      </div>
    </section>
    <FounderBlock />
  </>
);

export default ServicesIndex;
