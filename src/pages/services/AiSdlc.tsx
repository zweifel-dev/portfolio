import { ArrowUpRight } from "lucide-react";
import ServiceLayout from "@/components/ServiceLayout";
import MaturityList from "@/components/method/MaturityList";
import { serviceBySlug } from "@/lib/services";

const AiSdlc = () => (
  <ServiceLayout service={serviceBySlug("ai-sdlc")}>
    <section className="page-container page-section grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
      <div>
        <p className="eyebrow mb-3">Pilot readiness</p>
        <h2>How much can an agent own?</h2>
        <p className="mt-4 max-w-md text-muted-foreground">Choose your current level. Set the review rules first, then compare similar changes with and without AI.</p>
        <a className="arrow-link mt-4" href="https://foxtrail.tech/sample-report" target="_blank" rel="noopener noreferrer">
          Explore the Foxtrail sample report <ArrowUpRight />
        </a>
      </div>
      <MaturityList />
    </section>
  </ServiceLayout>
);

export default AiSdlc;
