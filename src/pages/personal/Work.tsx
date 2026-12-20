import StepPanel from "@/components/StepPanel";
import { usePanelHeight } from "@/hooks/usePanelHeight";
import { useState } from "react";
import Link from "@/components/PageLink";
import { ArrowDown, ArrowRight, Bot, Database, GitMerge, UserCheck } from "lucide-react";
import Choice from "@/components/Choice";
import { Button } from "@/components/ui/button";
import { caseStudies } from "@/lib/personal";

const topics = ["AI delivery", "Team growth", "Data culture"];

function Illustration({ topic }: { topic: string }) {
  if (topic === "Team growth") return (
    <div className="space-y-6">
      <p className="text-center text-xl font-semibold">15 → 65+ people in R&amp;D</p>
      <div className="mx-auto grid max-w-sm gap-1.5 [grid-template-columns:repeat(13,1fr)]" aria-hidden="true">
        {Array.from({ length: 65 }, (_, i) => (
          <span className={`panel-in aspect-square rounded-full ${i < 15 ? "bg-accent" : "bg-primary"}`}
            key={i} style={{ animationDelay: `calc(var(--motion-stagger) * ${i} / 12)` }} />
        ))}
      </div>
    </div>
  );
  const ai = topic === "AI delivery";
  const Source = ai ? Bot : Database;
  const Target = ai ? UserCheck : GitMerge;
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex w-full justify-center gap-1 sm:gap-3" aria-hidden="true">
        {Array.from({ length: ai ? 7 : 2 }, (_, i) => (
          <span key={i} className="work-dot grid aspect-square w-11 place-items-center rounded-lg bg-muted" style={{ animationDelay: `calc(var(--motion-stagger) * ${i})` }}>
            <Source className="w-2/3 text-primary" />
          </span>
        ))}
      </div>
      <p className="font-medium">{ai ? "7 production agents" : "Two data platforms"}</p>
      <ArrowDown className="text-accent-ink" />
      <span className="rounded-lg bg-primary p-3 text-primary-foreground"><Target /></span>
      <p className="font-semibold">{ai ? "Human approval before merge" : "One set of certified metrics"}</p>
    </div>
  );
}

export default function Work() {
  const [current, select] = useState(0);
  const item = caseStudies[current];
  const panel = usePanelHeight(current);
  return (
    <>
      <section className="hero-band">
        <div className="page-container py-10 lg:py-14">
          <p className="eyebrow mb-4">Work</p>
          <h1 className="hero-title">Case studies</h1>
          <div className="mt-6 max-w-xl">
            <Choice label="Explore case studies" items={topics} current={current} onChange={select} underline />
          </div>
          <div ref={panel} className="mt-8" aria-live="polite">
            <StepPanel step={current}>
              <div className="grid items-center gap-8 md:grid-cols-2 lg:gap-14">
                <div>
                  <h2 className="text-balance">{item.title}</h2>
                  <div className="mt-4 flex flex-wrap gap-2">{item.tags.map(tag =>
                    <span key={tag} className="rounded-full border border-white/25 px-3 py-1 text-xs">{tag}</span>)}</div>
                  <Button asChild variant="accent" className="mt-6"><Link to={item.to}>Read the case study <ArrowRight /></Link></Button>
                </div>
                <div className="work-art grid min-h-64 min-w-0 grid-cols-1 items-center rounded-xl bg-card p-6 text-foreground sm:p-9">
                  <Illustration topic={topics[current]} />
                </div>
              </div>
            </StepPanel>
          </div>
        </div>
      </section>
      <nav className="page-container grid gap-4 py-10 md:grid-cols-3" aria-label="All case studies">
        {caseStudies.map(study => (
          <Link key={study.to} to={study.to} className="surface-card group flex items-center gap-4 p-5">
            <study.icon className="h-6 w-6 shrink-0 text-primary" />
            <span className="flex-1 font-semibold">{study.title}</span>
            <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
        ))}
      </nav>
    </>
  );
}
