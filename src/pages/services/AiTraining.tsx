import ServiceLayout from "@/components/ServiceLayout";
import { serviceBySlug } from "@/lib/services";

export default function AiTraining() {
  return (
    <ServiceLayout service={serviceBySlug("ai-training")}>
      <section className="page-container page-section">
        <p className="eyebrow mb-3">The break-even point</p>
        <h2>50 minutes of rework</h2>
        <p className="mt-4 max-w-measure text-muted-foreground">
          At $1 per minute, the hour saved is worth $60. The tools cost $10.
          That leaves $50 for fixes before both approaches cost the same.
        </p>
      </section>
    </ServiceLayout>
  );
}
