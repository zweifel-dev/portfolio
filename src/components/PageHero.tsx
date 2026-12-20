import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import OrbitArt from "./OrbitArt";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  lead?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  className?: string;
}

const PageHero = ({ eyebrow, title, lead, children, aside, className }: PageHeroProps) => (
  <section className={cn("hero-band", className)}>
    <div className="studio-banner page-container relative flex items-center justify-between gap-6 py-10">
      <div className="relative z-10 max-w-3xl">
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h1 className="hero-title" key={title}>{title}</h1>
        {lead && <p className="hero-lead mt-4">{lead}</p>}
        {children && <div className="mt-6 flex flex-wrap items-center gap-3">{children}</div>}
      </div>
      {aside ?? <OrbitArt phase={title.length} />}
    </div>
  </section>
);

export default PageHero;
