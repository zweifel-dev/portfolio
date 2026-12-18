import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import ServicesExplorer from "@/components/ServicesExplorer";

export default function ServicesIndex() {
  return (
    <>
      <div className="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-6 pt-9 lg:py-12">
        <h1 className="display-heading">Consulting and training</h1>
        <Link to="/contact" className="arrow-link">Contact us <ArrowRight /></Link>
      </div>
      <ServicesExplorer />
      <aside className="bg-navy text-navy-foreground">
        <div className="page-container flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-8">
          <h2 className="text-2xl">AI guides for software teams</h2>
          <Link to="/guides" className="inline-flex min-h-11 items-center gap-2 font-medium text-accent">
            Browse the guides <ArrowRight size={18} />
          </Link>
        </div>
      </aside>
    </>
  );
}
