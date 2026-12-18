import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { company } from "@/lib/company";

const FounderBlock = () => (
  <section className="border-b" data-founder aria-label="Who you'll work with">
    <div className="page-container grid grid-cols-2 items-center gap-5 py-6 md:grid-cols-[1.45fr_1fr_1fr] lg:py-8">
      <Link to="/brandon" className="group col-span-2 flex items-center gap-4 md:col-span-1">
        <img src="/images/Brandon-Zweifel-headshot-480.webp" alt="" width={60} height={60} className="rounded-full" />
        <div>
          <span className="flex items-center gap-1 font-semibold">{company.founder}<ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" /></span>
          <span className="text-sm text-muted-foreground">Founder &amp; engineering lead</span>
        </div>
      </Link>
      {[["15 → 65+", "R&D team growth"], ["7", "AI agents in production"]].map(([value, label]) => (
        <div key={label} className="md:border-l md:pl-8 lg:pl-12">
          <div className="text-2xl font-semibold tracking-tight lg:text-3xl">{value}</div>
          <div className="text-sm text-muted-foreground">{label}</div>
        </div>
      ))}
    </div>
  </section>
);

export default FounderBlock;
