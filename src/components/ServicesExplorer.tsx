import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, ArrowUpRight, RotateCcw } from "lucide-react";
import { motion } from "motion/react";
import { services } from "@/lib/services";
import { Button } from "./ui/button";
import ServiceArt from "./ServiceArt";
import ServiceExample from "./ServiceExample";

export default function ServicesExplorer() {
  const [params, setParams] = useSearchParams();
  const [plan, showPlan] = useState(false);
  const service = services.find(s => s.slug === params.get("service")) ?? services.find(s => s.slug === "ai-sdlc");
  return (
    <section aria-label="Examples and plans" className="page-container pb-10 lg:pb-16">
      <div className="grid items-center gap-7 lg:grid-cols-[.95fr_1.05fr] lg:gap-16">
        <div role="group" aria-label="Consulting and training" className="service-options lg:divide-y lg:border-y">
          {services.map(s => (
            <div className="service-row" key={s.slug} data-active={s === service}>
              <button type="button" data-preview={s.slug} onClick={() => { setParams({ service: s.slug }, { replace: true }); showPlan(false); }} aria-controls="example" aria-pressed={s === service}>
                <ServiceArt slug={s.slug} />
                <span>{s.shortName}</span>
                {s === service && <motion.span className="service-line" layoutId="service-line" transition={{ type: "spring", stiffness: 300, damping: 29 }} />}
              </button>
              <Link to={s.path} aria-label={s.name}><ArrowUpRight /></Link>
            </div>
          ))}
        </div>
        <div className="min-w-0">
          <p aria-live="polite" className="mb-4 max-w-prose text-pretty text-lg font-medium tracking-tight">{service.summary}</p>
          <div key={service.slug} id="example" className="scene-in">
            <ServiceExample service={service} plan={plan} preview />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-1">
            <button type="button" className="arrow-link text-sm" data-preview="plan" onClick={() => showPlan(!plan)} aria-controls="example" aria-pressed={plan}>
              {plan ? <>Back to example <RotateCcw /></> : <>{service.planLabel} <ArrowRight /></>}
            </button>
            <Button asChild className="rounded-full"><Link to={service.path}>{service.detailLabel} <ArrowUpRight /></Link></Button>
          </div>
        </div>
      </div>
    </section>
  );
}
