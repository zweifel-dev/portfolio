import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { services } from "@/lib/services";
import { Button } from "./ui/button";
import OrbitArt from "./OrbitArt";
import ServiceArt from "./ServiceArt";
import ServiceExample from "./ServiceExample";
import MaturityList from "./method/MaturityList";

export default function ServicesExplorer({ standalone = false }: { standalone?: boolean }) {
  const [selected, select] = useState(() => services.findIndex(s => s.slug === "ai-sdlc"));
  const [plan, showPlan] = useState(false);
  const service = services[selected];
  const Title = standalone ? "h1" : "h2";
  return (
    <>
      <section className="page-container py-10 lg:py-16">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <Title className="display-heading">Services</Title>
          {!standalone && <Link to="/services" className="arrow-link">All services <ArrowUpRight /></Link>}
        </div>
        <div className="grid items-center gap-7 lg:grid-cols-[.95fr_1.05fr] lg:gap-16">
          <div role="group" aria-label="Explore services" className="divide-y border-y">
            {services.map((s, i) => (
              <div className="service-row" key={s.slug} data-active={i === selected}>
                <button type="button" onClick={() => { select(i); showPlan(false); }} aria-controls="example" aria-pressed={i === selected}>
                  <ServiceArt slug={s.slug} />
                  <span>{s.offer}</span>
                  {i === selected && <motion.span className="service-line" layoutId="service-line" transition={{ type: "spring", stiffness: 300, damping: 29 }} />}
                </button>
                <Link to={s.path} aria-label={s.name}><ArrowUpRight /></Link>
              </div>
            ))}
          </div>
          <div className="min-w-0">
            <div key={service.slug} id="example" className="scene-in">
              {service.slug === "ai-sdlc" && !plan ? <MaturityList /> : <ServiceExample service={service} plan={plan} />}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-1">
              <button type="button" className="arrow-link text-sm" onClick={() => showPlan(!plan)} aria-controls="example" aria-pressed={plan}>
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
          <Button asChild variant="accent" size="lg" className="rounded-full"><Link to="/contact">Start a conversation <ArrowRight /></Link></Button>
        </div>
      </section>
    </>
  );
}
