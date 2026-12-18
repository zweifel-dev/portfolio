import { RoomPreview } from "@/components/ProductPreviews";
import { ArrowUpRight } from "lucide-react";
import ServiceLayout from "@/components/ServiceLayout";
import { serviceBySlug } from "@/lib/services";

export default function SoftwareArchitecture() {
  return (
    <ServiceLayout service={serviceBySlug("software-architecture")}>
      <section className="page-container page-section grid items-center gap-8 md:grid-cols-[2fr_3fr]">
        <div>
          <p className="eyebrow mb-3">Built here · Vulpen Design</p>
          <h2>One kitchen, two views</h2>
          <a href="https://vulpendesign.com" className="arrow-link mt-3">Open Vulpen Design <ArrowUpRight /></a>
        </div>
        <RoomPreview />
      </section>
    </ServiceLayout>
  );
}
