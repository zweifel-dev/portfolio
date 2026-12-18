import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Choice from "@/components/Choice";
import FounderBlock from "@/components/FounderBlock";
import ServiceExample from "@/components/ServiceExample";
import ProductCarousel from "@/components/ProductCarousel";
import MaturityList from "@/components/method/MaturityList";
import { services } from "@/lib/services";

function Home() {
  const [selected, select] = useState(() => services.findIndex(s => s.slug === "ai-sdlc"));
  const [plan, showPlan] = useState(false);
  const service = services[selected];
  return (
    <>
      <section className="hero-band">
        <div className="page-container">
          <div className="flex items-center justify-between gap-8">
            <div className="w-full md:max-w-xl">
              <Choice label="Explore services" items={services.map(s => s.offer)} current={selected}
                onChange={i => { select(i); showPlan(false); }} underline />
            </div>
            <Link to="/services" className="hidden items-center gap-2 text-sm text-navy-muted hover:text-white md:flex">
              All services <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid items-center gap-7 py-8 md:grid-cols-2 md:gap-10 md:py-12 lg:gap-16 lg:py-14">
            <div>
              <div aria-live="polite">
                <div className="panel-in" key={service.slug}>
                  <p className="eyebrow">For {service.audience}</p>
                  <h1 className="mt-4 max-w-[14ch] text-balance text-[clamp(2.15rem,5.1vw,4.6rem)] leading-[1.04] tracking-[-0.05em]">{service.question}</h1>
                  <p className="hero-lead mt-4 max-w-[36ch]">{service.summary}</p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1">
                <Button variant="accent" onClick={() => showPlan(!plan)} aria-controls="example" aria-pressed={plan}>
                  {plan ? "Back to example" : service.planLabel}
                  <ArrowRight className={plan ? "rotate-180" : ""} />
                </Button>
                <Link to={service.path} className="inline-flex min-h-11 items-center text-sm font-medium underline decoration-white/40 underline-offset-4 hover:decoration-white">
                  Service details
                </Link>
              </div>
            </div>
            <div id="example" className="min-w-0">
              <ServiceExample key={service.slug} service={service} plan={plan} />
            </div>
          </div>
        </div>
      </section>
      <FounderBlock />
      <ProductCarousel />
      <section className="border-y bg-muted">
        <div className="page-container page-section grid items-center gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-3">The Method</p>
            <h2>What can your team delegate?</h2>
            <Link to="/method" className="arrow-link mt-4">Explore the method <ArrowRight /></Link>
          </div>
          <MaturityList />
        </div>
      </section>
      <section className="page-container page-section">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <h2>Where do you want to start?</h2>
          <Button asChild><Link to="/contact">Start a conversation <ArrowRight /></Link></Button>
        </div>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {services.map(s => (
            <Link key={s.slug} to={s.path} className="surface-card group flex items-center gap-4 p-5">
              <s.icon className="h-6 w-6 shrink-0 text-primary" />
              <span className="flex-1 font-semibold">{s.offer}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

export default Home;
