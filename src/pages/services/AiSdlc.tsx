import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import ServiceLayout from "@/components/ServiceLayout";
import SectionHeading from "@/components/SectionHeading";
import MaturityList from "@/components/method/MaturityList";
import { method } from "@/content/method/data";
import { serviceBySlug } from "@/lib/services";

const phases = [
  {
    title: "Assess",
    body: "Interviews, repository and pipeline review against the five maturity levels and the readiness checklist. You get a level per team, with the evidence.",
  },
  {
    title: "Ground",
    body: "Close the foundation gaps first: governance, repository instructions, code context, tool permissions and the deterministic controls agents depend on.",
  },
  {
    title: "Pilot",
    body: "One team, real work, stage contracts and approval classes in place, with the scorecard baselined before the pilot starts.",
  },
  {
    title: "Scale",
    body: "Widen to more teams and more stages as the scorecard shows flow improving without losing stability.",
  },
];

const AiSdlc = () => {
  const service = serviceBySlug("ai-sdlc");
  return (
    <ServiceLayout service={service}>
      <section className="page-section border-t">
        <div className="page-container">
          <SectionHeading
            eyebrow="The method behind it"
            title="The method behind the work"
            description="Every engagement follows the same method, and all of it is published on this site."
          />
          <MaturityList className="max-w-measure" />
          <p className="mt-6 max-w-measure leading-relaxed text-muted-foreground">
            Each stage of delivery follows the same{" "}
            <Link to="/method/stage-contract" className="font-medium text-primary underline-offset-4 hover:underline">
              six-part contract
            </Link>{" "}
            ({method.contract.map((f) => f.name.toLowerCase()).join(", ")}), agents reason inside a stage with the{" "}
            <Link to="/method/prove" className="font-medium text-primary underline-offset-4 hover:underline">
              PROVE loop
            </Link>{" "}
            ({method.prove.map((p) => p.name).join(", ")}), and the{" "}
            <Link to="/method/lifecycle" className="font-medium text-primary underline-offset-4 hover:underline">
              twelve-stage lifecycle
            </Link>{" "}
            runs from requirement to production learning.
          </p>
        </div>
      </section>

      <section className="page-section border-t">
        <div className="page-container">
          <SectionHeading eyebrow="How an engagement runs" title="Assess, ground, pilot, scale" />
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {phases.map((s, i) => (
              <li key={s.title} className="border-t-2 border-accent pt-5">
                <p className="font-mono text-sm text-accent-ink">0{i + 1}</p>
                <h3 className="mt-1">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="page-section border-t bg-muted">
        <div className="page-container grid items-center gap-8 lg:grid-cols-[2fr_3fr] lg:gap-12">
          <div className="max-w-measure">
            <p className="eyebrow mb-3">Foxtrail</p>
            <h2>Did the pilot pay off?</h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              We built Foxtrail to compare similar changes with and without AI. See how long each group took to reach
              production, how often changes needed rework and what each successful delivery cost.
            </p>
            <a
              className="arrow-link mt-4"
              href="https://foxtrail.tech/sample-report"
              target="_blank"
              rel="noopener noreferrer"
            >
              Explore the Foxtrail sample report <ArrowUpRight />
            </a>
          </div>
          <figure className="mx-auto w-full max-w-xs sm:max-w-none">
            <figcaption className="mb-2 text-sm text-muted-foreground">Foxtrail overview with sample data</figcaption>
            <picture>
              <source media="(max-width: 639px)" srcSet="/brand/foxtrail-overview-mobile.webp" width={780} height={2040} />
              <img
                className="surface-card w-full max-sm:aspect-[8/15] max-sm:object-cover max-sm:object-bottom"
                src="/brand/foxtrail-overview.png"
                alt="Foxtrail compares estimated net value, delivery time and cost per success with and without AI."
                width={1200}
                height={630}
                loading="lazy"
              />
            </picture>
          </figure>
        </div>
      </section>
    </ServiceLayout>
  );
};

export default AiSdlc;
