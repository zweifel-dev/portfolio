import { ArrowUpRight, BookOpen, Contrast, Hand, LifeBuoy, Mail, PackagePlus, Scale, Shield } from "lucide-react";
import { Accordion } from "@/components/clever-fox/accordion";
import { CodeBlock } from "@/components/clever-fox/code-block";
import { LetterReveal } from "@/components/clever-fox/letter-reveal";
import Link from "@/components/PageLink";
import { ProductActions } from "@/components/ProjectTile";
import RipplePreview from "@/components/RipplePreview";
import WaveFox from "@/components/WaveFox";
import type { Project } from "@/lib/projects";
import "./clever-fox.css";

type ProductProps = { project: Project };

const site = "https://cleverfox.zweifel.tech";

function Outside({ href, children }: { href: string; children: React.ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer">{children}<ArrowUpRight size={16} /></a>;
}

function Try() {
  return (
    <section id="clever-fox-ui-demo" className="cf-row" aria-labelledby="cf-try-title">
      <div className="cf-copy">
        <div className="cf-kicker"><b>01</b>Try it here</div>
        <h2 id="cf-try-title">Press near <em>an edge.</em></h2>
        <p>The wave starts where you press. Press twice, and the two waves cross.</p>
        <p>This is RippleButton, one of the free components. The slider comes from the same library.</p>
        <Outside href={`${site}/library/ripple-button/`}>RippleButton guide</Outside>
      </div>
      <RipplePreview />
    </section>
  );
}

const files = ["RippleButton.jsx", "RippleButton.css", "example.jsx", "README.md"];

function Install() {
  return (
    <section id="clever-fox-ui-feature" className="cf-row cf-flip" aria-labelledby="cf-install-title">
      <div className="cf-copy">
        <div className="cf-kicker"><b>02</b>Install</div>
        <h2 id="cf-install-title">The files are <em>yours to edit.</em></h2>
        <p>Run one command in your React project. The component, its styles, an example and a guide go into your source folder.</p>
        <p>Free components are open source under the MIT License. You don’t need an account.</p>
        <Outside href={`${site}/library/?tier=Free`}>See the free components</Outside>
      </div>
      <div className="cf-install">
        <CodeBlock language="Terminal" label="Install command"
          code={`npx shadcn@latest add ${site}/r/ripple-button.json`} />
        <div className="cf-files">
          <span>src/components/clever-fox/ripple-button</span>
          <ul>{files.map(file => <li key={file}>{file}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}

const topics = [
  { name: "Demos and guides", icon: BookOpen },
  { name: "One at a time", icon: PackagePlus },
  { name: "Themes", icon: Contrast },
  { name: "Reduced motion", icon: Hand },
];

function Library({ project }: ProductProps) {
  return (
    <section id="clever-fox-ui-about" className="cf-row" aria-labelledby="cf-library-title">
      <div className="cf-copy">
        <div className="cf-kicker"><b>03</b>Library &amp; plans</div>
        <h2 id="cf-library-title">Inside <em>the library.</em></h2>
        <Accordion defaultOpen={[0]} items={topics.map(({ name, icon: Icon }, id) => ({
          id,
          question: <><Icon size={17} />{name}</>,
          answer: project.built[id],
        }))} />
      </div>
      <div className="cf-plans">
        <div>
          <h3>Free</h3>
          <p>Accordion, Box Illustration, Button, FAQ Section, Hold to Confirm, Ripple Button and Silk Field.</p>
          <p>Use them in any project, with no sign-up.</p>
        </div>
        <div>
          <h3>Paid</h3>
          <p>Every component and block, with 12 months of updates.</p>
          <p>Pay once and keep every version you receive. Plans cover one developer or a whole team.</p>
          <Outside href={`${site}/pricing`}>Compare plans</Outside>
        </div>
      </div>
    </section>
  );
}

function Support({ project }: ProductProps) {
  const { support } = project;
  return (
    <aside className="cf-help" aria-label="Clever Fox UI support">
      <nav aria-label="Clever Fox UI help">
        <a href={support.help} target="_blank" rel="noopener noreferrer"><BookOpen size={17} />{support.helpLabel}</a>
        <a href={support.privacy} target="_blank" rel="noopener noreferrer"><Shield size={17} />Privacy notice</a>
        <a href={support.terms} target="_blank" rel="noopener noreferrer"><Scale size={17} />License terms</a>
        <Link to={"/support#" + project.slug}><LifeBuoy size={17} />Product support</Link>
      </nav>
      <a href={"mailto:" + support.email} className="cf-mail"><Mail size={17} />{support.email}</a>
    </aside>
  );
}

export default function CleverFox({ project }: ProductProps) {
  return (
    <article
      className="clever-fox gallery-piece"
      id={project.slug}
      data-product={project.colors}
      data-tone={project.colors}
      data-label={project.name}
      aria-labelledby="clever-fox-ui-title"
    >
      <div className="cf-wrap">
        <section className="cf-hero cf-row">
          <div className="cf-title">
            <div className="cf-kicker"><img src={project.art.image} width="24" height="24" alt="" />{project.category}</div>
            <h1 id="clever-fox-ui-title" aria-label={project.name}>
              <LetterReveal variant="blur" duration={660}>Clever</LetterReveal>
              <br />
              <LetterReveal variant="blur" duration={660} delay={72}>Fox UI</LetterReveal>
            </h1>
            <p>Motion people can <em>feel.</em></p>
            <ProductActions project={project} gallery />
          </div>
          <figure>
            <WaveFox interactive />
            <figcaption>Press the lines to send a wave</figcaption>
          </figure>
        </section>
        <Try />
        <Install />
        <Library project={project} />
        <Support project={project} />
      </div>
    </article>
  );
}
