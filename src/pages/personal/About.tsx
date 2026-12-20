import Link from "@/components/PageLink";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Portrait from "@/components/Portrait";
import { personal, caseStudies } from "@/lib/personal";
import { competencies, experience } from "@/lib/resume";

const highlights = [
  { label: "R&D team growth", value: "15 → 65+", to: caseStudies[1].to },
  { label: "AI agents in production", value: "7", to: caseStudies[0].to },
  { label: "A shared data platform", value: "DELTA Plus", to: caseStudies[2].to },
];

export default function About() {
  return (
    <>
      <section className="hero-band portrait-hero">
        <div className="page-container grid items-center gap-7 py-9 sm:grid-cols-[1fr_auto] sm:py-14">
          <div>
            <p className="eyebrow mb-4">Engineering leadership</p>
            <h1 className="hero-title">{personal.name}</h1>
            <p className="hero-lead mt-4">{personal.title} at HHAeXchange</p>
            <p className="mt-1 text-navy-muted">U.S. Army intelligence veteran · Founder of <Link className="underline underline-offset-4 hover:text-white" to="/">Zweifel Tech LLC</Link></p>
            <div className="mt-6 flex flex-wrap items-center gap-5">
              <Button asChild variant="accent"><Link to="/brandon/work">Explore my work <ArrowRight /></Link></Button>
              <a className="inline-flex min-h-11 items-center gap-1 text-sm font-medium hover:underline" href={personal.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
          <Portrait eager className="mx-0 w-24 max-sm:row-start-1 sm:mr-3 sm:w-40 lg:w-60" />
        </div>
      </section>
      <nav aria-label="Selected case studies" className="border-b">
        <div className="page-container grid divide-y py-3 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:py-8">
          {highlights.map(h => (
            <Link key={h.to} to={h.to} className="evidence-link group flex items-center justify-between gap-2 py-3 sm:px-5 sm:first:pl-0 sm:last:pr-0 lg:px-10">
              <div>
                <span className="stat-value block max-sm:text-xl">{h.value}</span>
                <span className="mt-1 block text-sm text-muted-foreground">{h.label}</span>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </nav>

      <section className="page-container page-section grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-14">
        <div>
          <p className="eyebrow mb-3">Experience</p>
          <h2>Career timeline</h2>
          <Link className="arrow-link mt-2" to="/brandon/reflections">Leadership reflections <ArrowRight /></Link>
        </div>
        <ol className="career-track ml-2 border-l">
          {experience.map(job => (
            <li key={job.period + job.role} className="relative pl-6 sm:pl-9">
              <details className="disclosure group border-b">
                <summary>
                  <span className="absolute -left-[7px] top-5 h-[13px] w-[13px] rounded-full border-2 border-accent bg-card transition-colors group-open:bg-accent" />
                  <span>
                    <span className="block font-mono text-xs text-accent-ink">{job.period}</span>
                    <span className="mt-2 block text-lg font-semibold leading-tight">{job.role}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{job.org}</span>
                  </span>
                </summary>
                <div className="max-w-measure space-y-3 pb-6 leading-relaxed text-muted-foreground">
                  {job.summary && <p>{job.summary}</p>}
                  {job.points.length > 0 && (
                    <ul className="list-disc space-y-2 pl-4 marker:text-accent-ink">
                      {job.points.map(point => <li key={point}>{point}</li>)}
                    </ul>
                  )}
                  {job.org === "Zweifel Tech LLC" && <Link className="arrow-link" to="/products/foxtrail">Explore Foxtrail <ArrowRight /></Link>}
                </div>
              </details>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y bg-muted">
        <div className="page-container page-section grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-14">
          <h2>Skills &amp; education</h2>
          <div>
            {competencies.map(group => (
              <details key={group.title} className="disclosure border-b">
                <summary><h3 className="text-xl">{group.title}</h3></summary>
                <ul className="space-y-2 pb-5 text-muted-foreground">
                  {group.items.map(item => <li key={item}>{item}</li>)}
                </ul>
              </details>
            ))}
            <div className="mt-7 grid gap-6 sm:grid-cols-2">
              <div>
                <h3>MBA</h3>
                <p className="mt-2 font-medium">Milwaukee School of Engineering</p>
                <p className="mt-2 text-sm text-muted-foreground">Advanced Business Strategy Using AI and Analytics. Delta Mu Delta International Honor Society.</p>
              </div>
              <div>
                <h3>B.S., Computer Science</h3>
                <p className="mt-2 font-medium">University of Illinois Springfield</p>
                <p className="mt-2 text-sm text-muted-foreground">Software engineering, architecture and security.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="page-container flex flex-wrap items-center justify-between gap-4 py-10">
        <a href={`mailto:${personal.email}`} className="arrow-link">{personal.email}</a>
        <Button asChild><Link to="/brandon/contact">Get in touch <ArrowRight /></Link></Button>
      </div>
    </>
  );
}
