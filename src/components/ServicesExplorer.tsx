import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { services } from "@/lib/services";
import { Button } from "./ui/button";
import OrbitArt from "./OrbitArt";
import ServiceArt from "./ServiceArt";
import ServiceExample from "./ServiceExample";

export default function ServicesExplorer({ standalone = false }: { standalone?: boolean }) {
  const [params, setParams] = useSearchParams();
  const [plan, showPlan] = useState(false);
  const service = services.find(s => s.slug === params.get("service")) ?? services.find(s => s.slug === "ai-sdlc");
  const Title = standalone ? "h1" : "h2";
  return (
    <>
      <section id="services" className="page-container scroll-mt-16 py-8 lg:py-14">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <Title className="display-heading">Services</Title>
          {!standalone && <Link to={`/services?service=${service.slug}`} className="arrow-link">All services <ArrowUpRight /></Link>}
        </div>
        <div className="grid items-center gap-7 lg:grid-cols-[.95fr_1.05fr] lg:gap-16">
          <div role="group" aria-label="Explore services" className="service-options lg:divide-y lg:border-y">
            {services.map(s => (
              <div className="service-row" key={s.slug} data-active={s === service}>
                <button type="button" data-preview={s.slug} onClick={() => { setParams({ service: s.slug }, { replace: true }); showPlan(false); }} aria-controls="example" aria-pressed={s === service}>
                  <ServiceArt slug={s.slug} />
                  <span>{s.offer}</span>
                  {s === service && <motion.span className="service-line" layoutId="service-line" transition={{ type: "spring", stiffness: 300, damping: 29 }} />}
                </button>
                <Link to={s.path} aria-label={s.name}><ArrowUpRight /></Link>
              </div>
            ))}
          </div>
          <div className="min-w-0">
            <div key={service.slug} id="example" className="scene-in">
              <ServiceExample service={service} plan={plan} preview />
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-1">
              <button type="button" className="arrow-link text-sm" data-preview="plan" onClick={() => showPlan(!plan)} aria-controls="example" aria-pressed={plan}>
                {plan ? <>Back to example <RotateCcw /></> : <>{service.planLabel} <ArrowRight /></>}
              </button>
              <Button asChild className="rounded-full"><Link to={service.path}>Service details <ArrowUpRight /></Link></Button>
            </div>
          </div>
        </div>
      </section>
      <section className="hero-band method-invite">
        <OrbitArt phase={3} />
        <div className="page-container relative flex flex-wrap items-center justify-between gap-5 py-12 lg:py-16">
          <Link to="/method" className="group">
            <span className="eyebrow">AI delivery</span>
            <h2 className="display-heading mt-3 flex items-center gap-4">The Method <ArrowUpRight className="h-9 w-9 transition-transform group-hover:translate-x-2 group-hover:-translate-y-2" /></h2>
          </Link>
          <Button asChild variant="accent" size="lg" className="rounded-full"><Link to="/contact">Contact us <ArrowRight /></Link></Button>
        </div>
      </section>
    </>
  );
}
