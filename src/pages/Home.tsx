import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { ArrowRight, GitBranch, GitMerge, KeyRound, ShieldCheck, UserRoundCheck, LockKeyhole } from "lucide-react";
import { approvalExamples } from "@/lib/approvalExamples";
import Choice from "@/components/Choice";
import ProductCarousel from "@/components/ProductCarousel";
import { services } from "@/lib/services";
import { guides, methodPath } from "@/lib/guides";
import "./guides.css";

const examples = [
  { id: "B", icon: GitBranch, result: ShieldCheck },
  { id: "C", icon: GitMerge, result: UserRoundCheck },
  { id: "D", icon: KeyRound, result: LockKeyhole },
] as const;

function GuidePreview() {
  const [selected, select] = useState(1);
  const { icon: Action, result: Result, id } = examples[selected];
  const { decision, reason } = approvalExamples[id];
  return (
    <section id="guides" className="page-container page-section scroll-mt-16">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h2 className="display-heading">AI guides</h2>
        <Link className="arrow-link" to="/guides">Browse all {guides.length} guides <ArrowRight /></Link>
      </div>
      <div className="mt-6 grid items-center gap-6 lg:mt-10 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="eyebrow mb-4">Code review and releases</p>
          <h3 className="max-w-[18ch] text-balance text-3xl font-medium tracking-tight sm:text-4xl lg:text-5xl">
            When does an AI agent need approval?
          </h3>
          <Link className="arrow-link mt-3" to={`${methodPath("controls")}?action=${id}`}>Read the approval guide <ArrowRight /></Link>
        </div>
        <div className="approval-example">
          <Choice label="Choose an agent action" items={examples.map(e => approvalExamples[e.id].action)} current={selected} onChange={select} />
          <div className="approval-flow" key={selected} aria-hidden="true">
            <span><Action /></span><i /><span><Result /></span>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <div key={decision} className="panel-in">
              <strong>{decision}</strong>
              <p>{reason}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const [params] = useSearchParams();
  const selected = services.find(service => service.slug === params.get("service"));
  if (selected) return <Navigate replace to={`/services?service=${selected.slug}`} />;

  return (
    <>
      <ProductCarousel />
      <GuidePreview />
      <section id="services" className="scroll-mt-16 bg-navy text-navy-foreground">
        <div className="page-container flex flex-wrap items-center justify-between gap-x-10 gap-y-3 py-9">
          <h2 className="text-2xl">Consulting and training</h2>
          <nav aria-label="Consulting and training" className="flex flex-wrap gap-x-7">
            {services.map(service => (
              <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-medium hover:underline" key={service.slug} to={service.path}>
                {service.shortName} <ArrowRight className="text-accent" size={16} />
              </Link>
            ))}
          </nav>
          <Link className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent" to="/contact">Contact us <ArrowRight size={16} /></Link>
        </div>
      </section>
    </>
  );
}
