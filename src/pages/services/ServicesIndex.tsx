import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowDownRight } from "lucide-react";
import ServicesExplorer from "@/components/ServicesExplorer";
import { serviceBySlug } from "@/lib/services";
import "./services.css";

const offerings = [serviceBySlug("ai-sdlc"), serviceBySlug("software-architecture"), serviceBySlug("ai-training")];

export default function ServicesIndex() {
  const { search, key } = useLocation();
  useEffect(() => {
    const slug = new URLSearchParams(search).get("service");
    if (!offerings.some(s => s.slug === slug)) return;
    const chapter = document.getElementById(slug);
    chapter?.focus({ preventScroll: true });
    chapter?.scrollIntoView({ block: "start" });
  }, [search, key]);

  return (
    <div className="practice">
      <header className="practice-index page-container">
        <h1>Consulting<br /><em>&amp;</em> training</h1>
        <nav aria-label="Consulting and training">
          {offerings.map((service,i) => (
            <Link key={service.slug} to={`?service=${service.slug}#${service.slug}`} preventScrollReset>
              <span>0{i+1}</span>{service.shortName} <ArrowDownRight />
            </Link>
          ))}
        </nav>
      </header>
      {offerings.map((service,i) => <ServicesExplorer service={service} index={i} key={service.slug} />)}
    </div>
  );
}
