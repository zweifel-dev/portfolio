import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Mail } from "lucide-react";
import Scene from "@/components/Scene";
import FoxtrailExample from "@/components/FoxtrailExample";
import ServiceArt from "@/components/ServiceArt";
import { company } from "@/lib/company";
import { methodPath } from "@/lib/guides";
import { activeProjects, type Project } from "@/lib/projects";
import { featuredGuide, services } from "@/lib/services";
import "./company.css";

const decisions = {
  foxtrail: "Compare delivery time, cost and success rates with and without AI.",
  "midnight-alibi": "Start a case in pencil. Find it by number in the app.",
  "vulpen-design": "Move a cabinet on the plan and it moves in the 3D kitchen, too.",
};

function DecisionArt({ project }: { project: Project }) {
  if (project.slug === "foxtrail") return <FoxtrailExample />;
  if (project.slug === "midnight-alibi") return (
    <a className="case-pair" href="/midnight-alibi/#book" aria-label="See the Midnight Alibi puzzle book">
      <img loading="lazy" src="/brand/book.webp" alt="Puzzle book cover" />
      <img loading="lazy" src="/midnight-alibi/assets/screens/casebook.webp" alt="Case numbers in the app" />
    </a>
  );
  return (
    <div className="kitchen-pair">
      <img loading="lazy" src="/brand/plan.webp" alt="Kitchen floor plan" />
      <img loading="lazy" src="/brand/kitchen.webp" alt="The same kitchen in 3D" />
    </div>
  );
}

const topics = [
  ...activeProjects.map(p => ({ id: p.slug, name: p.name, icon: <img src={p.art.image} alt="" />, colors: p.colors })),
  { id: "teams", name: "For teams", icon: <BookOpen />, colors: undefined },
  { id: "contact", name: "Contact", icon: <Mail />, colors: undefined },
];

function CompanyDial({ index, select }: { index: number; select: (index: number) => void }) {
  const angle = 360 / topics.length;
  return (
    <div className="company-dial" role="group" aria-label="Explore the company">
      <svg className="dial-tracks" viewBox="0 0 500 500" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="250" cy="250" r="238" strokeDasharray="1 5" />
        <circle cx="250" cy="250" r="226" />
        <circle cx="250" cy="250" r="190" />
        <circle cx="250" cy="250" r="148" strokeDasharray="1 7" />
        {topics.map(({ id }, i) => (
          <path key={id} d="M250 14v64M250 108v17" transform={`rotate(${angle * i} 250 250)`} />
        ))}
        <g opacity={index < 0 ? 0 : 1} className="dial-needle" style={{ transform: `rotate(${angle * index}deg)` }}>
          <path d="M159 43A226 226 0 0 1 341 43" strokeWidth="2" />
          <path d="M250 21v20" />
          <circle cx="250" cy="24" r="4" fill="currentColor" />
        </g>
      </svg>
      <div className="dial-center">
        <div className="company-mark">
          <img src={company.logo.emblem.src320} srcSet={`${company.logo.emblem.src320} 320w, ${company.logo.emblem.src640} 640w`}
            sizes="(min-width: 768px) 180px, 106px" alt="Nine-tailed fox emblem" width={240} height={231} />
        </div>
        <h1>{company.shortName}</h1>
        <p>Veteran-owned · {company.state}</p>
      </div>
      {topics.map((topic, i) => (
        <button key={topic.id} type="button" aria-pressed={index === i} aria-controls={`company-${topic.id}`}
          style={{ left: `calc(50% + 38% * sin(${angle * i}deg))`, top: `calc(50% - 38% * cos(${angle * i}deg))` }}
          data-product={topic.colors} data-preview={topic.id} onClick={() => select(i)}>
          <span>{topic.icon}</span>{topic.name}
        </button>
      ))}
    </div>
  );
}

function TeamLinks() {
  return (
    <>
      <h2>For teams</h2>
      {services.map(service => {
        const guide = featuredGuide(service);
        return (
          <div className="team-guide" key={service.slug}>
            <ServiceArt slug={service.slug} />
            <div>
              <Link className="arrow-link" to={service.path}>{service.shortName}<ArrowRight /></Link>
              <Link className="flex min-h-11 items-center gap-2 text-sm hover:underline" to={methodPath(guide.slug)}>
                <BookOpen className="shrink-0" size={17} />{guide.title}
              </Link>
            </div>
          </div>
        );
      })}
      <Link to="/services" className="arrow-link mt-4">Consulting and AI Lab <ArrowRight /></Link>
    </>
  );
}

export default function Company() {
  const [index, select] = useState(-1);
  const selected = topics[index]?.id ?? "intro";
  return (
    <Scene className="company-sky">
      <div className="company-backdrop" key={selected} data-topic={selected} aria-hidden="true">
        {selected === "foxtrail" && (
          <svg viewBox="0 0 1500 840" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor">
            {[0, 1, 2].map(i => (
              <g key={i} transform={`translate(${-i * 68} ${i * 52})`}>
                <path d="M400 460H580C800 460 690 86 1010 86H1360Q1460 86 1540-30" />
                <path d="M400 460H600Q775 460 775 570Q775 690 965 690H1260Q1410 690 1410 546V390Q1410 235 1600 235" />
                <circle cx="1190" cy="86" r="8" />
                <circle cx="1100" cy="690" r="8" />
                <circle cx="1410" cy="436" r="8" />
              </g>
            ))}
          </svg>
        )}
      </div>
      <div className="company-layout">
        <CompanyDial index={index} select={select} />
        <div className="company-notes">
          {index === -1 && <div className="company-intro">
            <h2>Software, guides <em>and consulting.</em></h2>
            <p>We make software for engineering teams and home designers. We publish mysteries, too.</p>
            <button className="arrow-link" type="button" onClick={() => select(0)}>Explore Foxtrail <ArrowRight /></button>
          </div>}
          {activeProjects.map(project => (
            <section key={project.slug} id={`company-${project.slug}`} data-active={selected === project.slug} data-product={project.colors}>
              <p className="company-category">{project.category}</p>
              <h2>{project.name}</h2>
              <p>{decisions[project.slug]}</p>
              <div className="decision-art"><DecisionArt project={project} /></div>
              <Link to={`/projects?product=${project.slug}${project.slug === "foxtrail" ? "&view=cover" : ""}`} className="arrow-link">Explore {project.name} <ArrowRight /></Link>
            </section>
          ))}
          <section id="company-teams" data-active={selected === "teams"}><TeamLinks /></section>
          <section id="company-contact" data-active={selected === "contact"}>
            <h2>Contact us</h2>
            <a href={`mailto:${company.email}`} className="inline-flex min-h-11 items-center hover:underline">{company.email}</a>
            <div><Link to="/contact" className="arrow-link">Send a message <ArrowRight /></Link></div>
            <h3>Mailing address</h3>
            <address className="mt-2 not-italic">{company.mailingAddress.slice(1).map(line => <span key={line} className="block">{line}</span>)}</address>
            <h3>Product support</h3>
            <Link to="/support" className="arrow-link">Help, privacy and account deletion <ArrowRight /></Link>
          </section>
        </div>
      </div>
    </Scene>
  );
}
