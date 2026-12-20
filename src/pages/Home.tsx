import { Navigate, useSearchParams } from "react-router-dom";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import GuidePreview from "@/components/GuidePreview";
import StudioEmblem from "@/components/home/StudioEmblem";
import HomeProducts from "@/components/home/HomeProducts";
import Link from "@/components/PageLink";
import ServiceArt from "@/components/ServiceArt";
import { services } from "@/lib/services";
import { guideBySlug, guides } from "@/lib/guides";
import "./home.css";

const featured = [guideBySlug(""), guideBySlug("stage-contract"), guideBySlug("measurement")];
const topics = {
  "software-architecture": "Software design and architecture",
  "ai-sdlc": "AI adoption pilots",
  "ai-training": "AI Lab",
};

function Resources() {
  return (
    <div className="home-resources">
      <div className="home-wrap">
        <section id="guides" aria-labelledby="home-guides">
          <h2 id="home-guides">AI SDLC guides</h2>
          <nav aria-label="Featured AI guides">
            {featured.map(guide => <GuidePreview key={guide.slug} guide={guide} />)}
          </nav>
          <Link className="home-more" to="/guides" aria-label={`Browse all ${guides.length} guides`}>
            Browse all guides <ArrowRight size={16} />
          </Link>
        </section>
        <section id="services" className="home-services" aria-labelledby="home-consulting">
          <h2 id="home-consulting">Consulting &amp; AI Lab</h2>
          <nav aria-label="Consulting and AI Lab">
            {services.map(service => (
              <Link key={service.slug} to={service.path}>
                <ServiceArt slug={service.slug} />{topics[service.slug]}<ArrowUpRight size={18} />
              </Link>
            ))}
          </nav>
          <Link className="home-more" to="/services">Explore our services <ArrowRight size={16} /></Link>
        </section>
      </div>
    </div>
  );
}

export default function Home() {
  const [params] = useSearchParams();
  const selected = services.find(service => service.slug === params.get("service"));
  if (selected) return <Navigate replace to={`/services?service=${selected.slug}`} />;

  return (
    <div className="home">
      <section className="home-lead" aria-labelledby="studio-title">
        <div className="home-wrap">
          <div className="home-copy">
            <h1 id="studio-title">We design, build and <em>scale software.</em></h1>
            <p>We help engineering teams adopt AI, measure its impact and improve how they deliver software.</p>
            <div className="home-actions">
              <a href="#products">Explore our work <ArrowDown size={17} /></a>
              <a href="#services">Work with us <ArrowRight size={17} /></a>
            </div>
          </div>
          <StudioEmblem />
        </div>
      </section>
      <HomeProducts />
      <Resources />
    </div>
  );
}
