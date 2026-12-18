import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Choice from "@/components/Choice";
import ServiceLayout from "@/components/ServiceLayout";
import { serviceBySlug } from "@/lib/services";

export default function SoftwareArchitecture() {
  const [view, select] = useState(0);
  return (
    <ServiceLayout service={serviceBySlug("software-architecture")}>
      <section className="page-container page-section grid items-center gap-8 md:grid-cols-[2fr_3fr]">
        <div>
          <p className="eyebrow mb-3">Built here · Vulpen Design</p>
          <h2>One kitchen, two views</h2>
          <p className="my-4 max-w-sm text-muted-foreground">The same walls, appliances and dimensions drive both the floor plan and the 3D model.</p>
          <Choice label="Kitchen view" items={["Floor plan", "3D model"]} current={view} onChange={select} />
          <a href="https://vulpendesign.com" className="arrow-link mt-3">Try Vulpen Design <ArrowUpRight /></a>
        </div>
        <img key={view} className="surface-card panel-in aspect-[1.55] w-full object-contain" loading="lazy"
          src={view ? "/brand/vulpen-3d.jpg" : "/brand/vulpen-plan.jpg"} alt={view ? "Kitchen and laundry in 3D" : "Kitchen and laundry floor plan"} />
      </section>
    </ServiceLayout>
  );
}
