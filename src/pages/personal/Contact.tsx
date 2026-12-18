import { Link } from "react-router-dom";
import { ArrowRight, Linkedin, Mail } from "lucide-react";
import PageHero from "@/components/PageHero";
import { personal } from "@/lib/personal";

const methods = [
  { icon: Mail, label: "Email", value: personal.email, href: `mailto:${personal.email}` },
  { icon: Linkedin, label: "LinkedIn", value: personal.linkedinLabel, href: personal.linkedin, external: true },
];

const Contact = () => (
  <>
    <PageHero
      eyebrow="Contact"
      title="Let's talk."
      lead="Engineering leadership, AI adoption and speaking requests."
    />
    <section className="page-section">
      <div className="page-container grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
        <ul className="grid content-start gap-3">
          {methods.map((m) => (
            <li key={m.label}>
              <a
                href={m.href}
                target={m.external ? "_blank" : undefined}
                rel={m.external ? "noopener noreferrer" : undefined}
                className="surface-card flex items-center gap-4 px-6 py-5"
              >
                <span className="card-icon">
                  <m.icon className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="eyebrow block">{m.label}</span>
                  <span className="mt-1 block break-words font-medium text-foreground">{m.value}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <aside className="ruled-card p-7">
          <p className="eyebrow">Company inquiries</p>
          <h2 className="mt-3 text-[1.375rem]">Products and services</h2>

          <Link to="/contact" className="arrow-link mt-5 min-h-11">
            Contact Zweifel Tech LLC <ArrowRight />
          </Link>
        </aside>
      </div>
    </section>
  </>
);

export default Contact;
