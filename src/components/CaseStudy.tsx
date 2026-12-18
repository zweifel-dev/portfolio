import StepMap, { type Step } from "@/components/StepMap";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { StaggerContainer, StaggerItem } from "@/components/ScrollReveal";
import { allWork } from "@/lib/personal";

interface Fact {
  label: string;
  value: string;
}

interface CaseGuideProps {
  title: string;
  steps: Step[];
  facts: Fact[];
}

export const CaseGuide = ({ title, steps, facts }: CaseGuideProps) => (
  <section className="page-container grid gap-7 py-9 lg:grid-cols-[1fr_2.5fr] lg:gap-12 lg:py-12">
    <div className="lg:col-start-2 lg:row-start-1">
      <h2 className="mb-5 text-2xl sm:text-3xl">{title}</h2>
      <StepMap label={title} steps={steps} />
    </div>
    <div>
      <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
        {facts.map(fact => (
          <div key={fact.label}>
            <dt className="eyebrow">{fact.label}</dt>
            <dd className="mt-1.5 font-medium leading-snug">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 border-t pt-4 text-sm text-muted-foreground">From my work in healthcare SaaS. Company details omitted.</p>
    </div>
  </section>
);

export const CaseSection = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <details className="disclosure mx-auto border-t">
    <summary className="page-container"><h2 className="py-2 text-xl sm:text-2xl">{title}</h2></summary>
    {children}
  </details>
);

// "Keep reading" cards at the bottom of a case study, looked up by route in src/lib/personal.ts.
export const RelatedWork = ({ routes }: { routes: string[] }) => {
  const items = routes.map((to) => allWork.find((item) => item.to === to)).filter(Boolean);
  return (
    <section className="page-section border-t">
      <div className="page-container">
        <SectionHeading
          eyebrow="Related"
          title="Keep reading"
          action={
            <Link to="/brandon/work" className="arrow-link">
              All case studies <ArrowRight />
            </Link>
          }
        />
        <StaggerContainer className="grid gap-6 lg:grid-cols-3">
          {items.map((item) => (
            <StaggerItem key={item.to} className="h-full">
              <Link to={item.to} className="surface-card group flex h-full flex-col p-7">
                <div className="flex items-center gap-3">
                  <span className="card-icon">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <p className="eyebrow">{item.kicker}</p>
                </div>
                <h3 className="mt-5">{item.title}</h3>
                <p className="mt-2 flex-1 leading-relaxed text-muted-foreground">{item.short}</p>
                <span className="arrow-link mt-5">
                  Read more <ArrowRight />
                </span>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
};
