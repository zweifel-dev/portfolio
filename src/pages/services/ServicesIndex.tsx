import SectionNav from "@/components/SectionNav";
import ServicesExplorer from "@/components/ServicesExplorer";
import { serviceBySlug } from "@/lib/services";
import "./services.css";

const offerings = [serviceBySlug("ai-sdlc"), serviceBySlug("software-architecture"), serviceBySlug("ai-training")];

const chapters = offerings.map(({ slug, shortName }) => ({
  label: shortName,
  value: slug,
  href: `?service=${slug}#${slug}`,
}));

export default function ServicesIndex() {
  return (
    <div className="practice">
      <header className="practice-index page-container">
        <h1>Consulting<br /><em>&amp;</em> AI Lab</h1>
        <SectionNav label="Consulting and AI Lab" items={chapters} queryKey="service" />
      </header>
      {offerings.map((service,i) => <ServicesExplorer service={service} index={i} key={service.slug} />)}
    </div>
  );
}
