import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import SectionHeading from "@/components/SectionHeading";
import ServiceCard from "@/components/ServiceCard";
import FounderBlock from "@/components/FounderBlock";
import { company } from "@/lib/company";
import { services } from "@/lib/services";
import { activeProjects } from "@/lib/projects";
import MaturityList from "@/components/method/MaturityList";

const Home = () => (
  <>
    <section className="hero-band">
      <div className="page-container grid gap-10 py-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-16 lg:py-16">
        <div className="max-w-3xl">
          <p className="eyebrow mb-6">{company.legalName}</p>
          <h1 className="hero-title">Software architecture and AI-enabled delivery for engineering teams.</h1>
          <p className="hero-lead mt-6">{company.positioning}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild variant="accent" size="lg">
              <Link to="/contact">Start a conversation</Link>
            </Button>
            <Button asChild variant="on-navy" size="lg">
              <Link to="/services">See services</Link>
            </Button>
          </div>
        </div>
        <picture className="hidden justify-self-center sm:block">
          <source type="image/webp" srcSet={`${company.logo.emblem.src320} 320w, ${company.logo.emblem.src640} 640w`} sizes="288px" />
          <img
            src={company.logo.emblem.src320}
            alt=""
            width={288}
            height={277}
            className="w-44 lg:w-72"
          />
        </picture>
      </div>
    </section>

    <section className="page-section">
      <div className="page-container">
        <SectionHeading
          eyebrow="Services"
          title="What we do"
          action={
            <Link to="/services" className="arrow-link">
              All services <ArrowRight />
            </Link>
          }
        />
        <ul className="grid gap-6 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.slug}>
              <ServiceCard service={s} />
            </li>
          ))}
        </ul>
      </div>
    </section>

    <FounderBlock />

    <section className="border-y bg-muted">
      <div className="page-container page-section-sm grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-center lg:gap-16">
        <div>
          <p className="eyebrow mb-3">The Method</p>
          <h2>AI in delivery, without giving up control.</h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            The whole method is published here: five maturity levels, a six-part contract that every stage follows, a
            twelve-stage lifecycle and the controls no agent can bypass.
          </p>
          <Link to="/method" className="arrow-link mt-6">
            Read the method <ArrowRight />
          </Link>
        </div>
        <MaturityList />
      </div>
    </section>

    <section className="page-section">
      <div className="page-container">
        <SectionHeading
          eyebrow="Projects"
          title="Our products"
          action={
            <Link to="/projects" className="arrow-link">
              All projects <ArrowRight />
            </Link>
          }
        />
        <ul className="grid gap-6 lg:grid-cols-3">
          {activeProjects.map((p) => (
            <li key={p.slug}>
              <a
                href={p.primaryAction.href}
                target={p.primaryAction.external ? "_blank" : undefined}
                rel={p.primaryAction.external ? "noopener noreferrer" : undefined}
                className="surface-card grid h-full grid-cols-[auto_1fr] content-start items-center gap-x-4 gap-y-3 p-5"
              >
                <img src={p.art.image} alt="" width={80} height={80} loading="lazy" className="h-20 w-20 rounded-md object-cover" style={{ objectPosition: p.art.position }} />
                <span className="flex flex-col">
                  <span className="text-sm text-muted-foreground">{p.category}</span>
                  <span className="mt-1 text-lg font-semibold">{p.name}</span>
                </span>
                <span className="col-span-2 max-w-measure text-sm leading-relaxed text-muted-foreground">{p.tagline}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <section className="hero-band">
      <div className="page-container flex flex-col gap-8 py-12 lg:flex-row lg:items-center lg:justify-between lg:py-16">
        <div className="max-w-2xl">
          <p className="eyebrow mb-4">Contact</p>
          <h2>Have a project or a team to bring along?</h2>
          <p className="mt-4 text-lg leading-relaxed text-navy-muted">
            Send a few lines about where you are and what you need, and you'll get a reply by email.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="accent" size="lg">
            <Link to="/contact">Start a conversation</Link>
          </Button>
        </div>
      </div>
    </section>
  </>
);

export default Home;
