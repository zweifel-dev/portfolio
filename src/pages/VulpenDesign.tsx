import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  FileOutput,
  LifeBuoy,
  Mail,
  MessageSquare,
  PencilRuler,
  Scale,
  Shield,
  Sparkles,
  TabletSmartphone,
  UsersRound,
} from "lucide-react";
import { Accordion } from "@/components/clever-fox/accordion";
import { CompareSlider } from "@/components/clever-fox/compare-slider";
import { GridPlane } from "@/components/clever-fox/grid-plane";
import { HoverButton } from "@/components/clever-fox/hover-button";
import { LetterReveal } from "@/components/clever-fox/letter-reveal";
import { NumberTicker } from "@/components/clever-fox/number-ticker";
import { SegmentedControl } from "@/components/clever-fox/segmented-control";
import Link from "@/components/PageLink";
import { ProductActions } from "@/components/ProjectTile";
import RoomModel from "@/components/RoomModel";
import type { Project } from "@/lib/projects";
import "./vulpen.css";

type ProductProps = { project: Project };

const views = [
  { label: "2D plan", position: 100, caption: "The 12-foot kitchen sits beside a 6-foot laundry." },
  { label: "Compare", position: 50, caption: "Slide between the drawing and the finished room." },
  { label: "3D view", position: 0, caption: "See how the cabinets, table and appliances fit." },
];

function Kitchen() {
  const slider = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState(50);
  const [position, setPosition] = useState(50);
  const direct = useRef(false);
  const reduce = useReducedMotion();
  const view = target === 100 ? views[0] : target === 0 ? views[2] : views[1];

  // Follow the pointer while scrubbing. A tap or preset glides from the current
  // frame, including when a second choice interrupts the first transition.
  const travel = useRef<ReturnType<typeof animate> | null>(null);
  useEffect(() => () => travel.current?.stop(), []);
  function moveTo(next: number, immediate = false) {
    travel.current?.stop();
    setTarget(next);
    if (immediate || reduce || next === position) {
      setPosition(next);
      return;
    }
    travel.current = animate(position, next, {
      duration: 0.65,
      ease: [0.45, 0, 0.25, 1],
      onUpdate: (value) => setPosition(Math.round(value)),
    });
  }

  // A fast horizontal swipe can start a browser fling that consumes the next
  // tap. Leave vertical page scrolling and multi-touch gestures to the browser.
  useEffect(() => {
    const el = slider.current;
    let start: Touch | undefined;
    function begin(event: TouchEvent) {
      start = event.touches.length === 1 ? event.touches[0] : undefined;
    }
    function move(event: TouchEvent) {
      if (!start || !event.cancelable || event.touches.length !== 1) return;
      const finger = event.touches[0];
      if (Math.abs(finger.clientX - start.clientX) > Math.abs(finger.clientY - start.clientY))
        event.preventDefault();
    }
    el.addEventListener("touchstart", begin, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    return () => {
      el.removeEventListener("touchstart", begin);
      el.removeEventListener("touchmove", move);
    };
  }, []);

  return (
    <section id="vulpen-design-demo" className="vp-row vp-kitchen" aria-labelledby="vp-kitchen-title">
      <div className="vp-copy">
        <div className="vp-kicker">
          <b>01</b>Kitchen &amp; laundry
        </div>
        <h2 id="vp-kitchen-title">
          From plan
          <br /> to kitchen
        </h2>
        <div className="vp-fade" aria-live="polite">
          {views.map((item) => (
            <p key={item.label} aria-hidden={view !== item}>
              {item.caption}
            </p>
          ))}
        </div>
        <SegmentedControl
          label="Kitchen view"
          rubber
          options={views.map((item) => item.label)}
          value={view.label}
          onChange={(choice: string) => moveTo(views.find((item) => item.label === choice).position)}
          onClick={(event: React.MouseEvent) => {
            // The Compare radio stays selected at every intermediate split.
            if (
              event.target instanceof HTMLInputElement &&
              event.target.value === "Compare" &&
              view === views[1] &&
              target !== 50
            )
              moveTo(50);
          }}
        />
      </div>
      <div className="vp-plate" data-end={position === 0 || position === 100}>
        <CompareSlider
          ref={slider}
          label="Compare kitchen views"
          beforeLabel="2D plan"
          afterLabel="3D view"
          before={<img src="/brand/plan.webp" alt="" loading="lazy" draggable={false} />}
          after={<img src="/brand/kitchen.webp" alt="" draggable={false} />}
          value={position}
          step={2}
          onKeyDown={(event: React.KeyboardEvent) => {
            direct.current = event.key.startsWith("Arrow");
          }}
          onPointerDown={() => {
            direct.current = false;
          }}
          onPointerMove={(event: React.PointerEvent) => {
            direct.current = event.buttons === 1;
          }}
          onValueChange={(value: number) => moveTo(value, direct.current)}
        />
        <div className="vp-brackets" />
      </div>
    </section>
  );
}

// Snapshot of the kitchen template's project and room material summaries.
// These are net areas from Vulpen. Wall positions and framing stay in the app.
const floorArea = {
  total: 189,
  rooms: [
    { name: "Kitchen", area: 126 },
    { name: "Laundry", area: 63 },
  ],
};

function FloorArea() {
  return (
    <section id="vulpen-design-feature" className="vp-row vp-area" aria-labelledby="vp-area-title">
      <div className="vp-copy">
        <div className="vp-kicker">
          <b>02</b>Room dimensions
        </div>
        <h2 id="vp-area-title">Floor area</h2>
        <div className="vp-sum">
          <NumberTicker value={floorArea.total} variant="subtle" motion={false} />
          <span>sq ft</span>
        </div>
        <dl className="vp-schedule">
          {floorArea.rooms.map((room) => (
            <div key={room.name}>
              <dt>{room.name}</dt>
              <dd>{room.area} sq ft</dd>
            </div>
          ))}
        </dl>
        <p className="vp-measurement">
          In this sample, Vulpen measures between the inside faces of the 4½″ walls.
        </p>
      </div>
      <div className="vp-drafting">
        <div className="vp-brackets" />
        <img
          className="vp-plan"
          src="/brand/vulpen-kitchen.svg"
          alt="Kitchen, 12 feet by 10 feet 6 inches. Laundry, 6 feet by 10 feet 6 inches. Overall width including three walls, 19 feet 1½ inches."
          width="597"
          height="416"
        />
      </div>
    </section>
  );
}

const tools = [
  { name: "Floor plans", icon: PencilRuler, drawing: <div className="vp-vector" /> },
  {
    name: "File exports",
    icon: FileOutput,
    drawing: (
      <div className="vp-types">
        {["PDF", "DXF", "DWG"].map((file) => (
          <b key={file}>
            <FileOutput />
            {file}
          </b>
        ))}
      </div>
    ),
  },
  {
    name: "AI room renders",
    icon: Sparkles,
    caption: "Render input",
    drawing: (
      <div className="vp-render">
        <img src="/brand/kitchen.webp" loading="lazy" alt="" />
        <Sparkles size={21} />
      </div>
    ),
  },
  {
    name: "Team access",
    icon: UsersRound,
    drawing: (
      <div className="vp-people">
        <div />
        <div />
        <div />
      </div>
    ),
  },
];

function Features({ project }: ProductProps) {
  // Keep the last drawing on the desk when its panel closes.
  const [sheet, select] = useState(0);
  return (
    <section id="vulpen-design-about" className="vp-row vp-features" aria-labelledby="vp-tools-title">
      <div className="vp-copy">
        <div className="vp-kicker">
          <b>03</b>Tools &amp; access
        </div>
        <h2 id="vp-tools-title">Inside Vulpen</h2>
        <p className="vp-platform">
          <TabletSmartphone size={18} />
          {project.platforms.join(" · ")}
        </p>
        <Accordion
          defaultOpen={[0]}
          onOpenChange={([id]: number[]) => {
            if (id !== undefined) select(id);
          }}
          items={tools.map(({ name, icon: Icon }, id) => ({
            id,
            question: (
              <>
                <Icon size={17} />
                {name}
              </>
            ),
            answer: project.built[id],
          }))}
        />
      </div>
      <div className="vp-folio" aria-hidden="true">
        <div className="vp-pages">
          <div className="vp-paper vp-blank" />
          <div className="vp-paper vp-line" />
          {tools.map(({ name, icon: Icon, drawing, caption }, i) => (
            <div className="vp-paper vp-sheet" data-up={sheet === i} key={name}>
              {drawing}
              <div className="vp-block">
                <span>
                  <Icon size={14} />
                  {caption ?? name}
                </span>
                <b>VULPEN DESIGN</b>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Support({ project }: ProductProps) {
  const [open, setOpen] = useState(false);
  const { support } = project;
  const links = [
    { name: support.helpLabel, url: support.help, icon: MessageSquare },
    { name: "Privacy policy", url: support.privacy, icon: Shield },
    { name: "Terms of service", url: support.terms, icon: Scale },
  ];
  return (
    <aside aria-label="Vulpen Design support">
      <div className="vp-help">
        <div>
          <div className="vp-kicker">{project.name}</div>
          <HoverButton
            className="vp-more"
            indicator="chevron"
            aria-controls="vp-resources"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            Help &amp; privacy
          </HoverButton>
        </div>
        <a href={"mailto:" + support.email} className="vp-mail">
          <Mail size={17} />
          {support.email}
        </a>
      </div>
      <div className="vp-resources" id="vp-resources" aria-hidden={!open} {...(!open && { inert: "" })}>
        <div>
          <nav aria-label="Vulpen Design help">
            {links.map(({ name, url, icon: Icon }) => (
              <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                <Icon size={17} />
                {name}
                <ArrowUpRight size={16} />
              </a>
            ))}
            <Link to={"/support#" + project.slug}>
              <LifeBuoy size={17} />
              Product support
              <ArrowUpRight size={16} />
            </Link>
          </nav>
          <p>{support.note}</p>
        </div>
      </div>
    </aside>
  );
}

export default function VulpenDesign({ project }: ProductProps) {
  return (
    <article
      className="vulpen gallery-piece"
      id={project.slug}
      data-product={project.colors}
      data-tone={project.colors}
      data-label={project.name}
      aria-labelledby="vulpen-design-title"
    >
      <div className="vp-grid" aria-hidden="true" {...{ inert: "" }}>
        <GridPlane variant="pattern" size={32} stroke="#78aefe" strokeWidth={0.8} cells={[]} motion={false} />
      </div>
      <div className="vp-wrap">
        <section className="vp-hero vp-row">
          <div className="vp-title">
            <div className="vp-kicker">
              <span className="vp-fox" />
              {project.category}
            </div>
            <h1 id="vulpen-design-title" aria-label={project.name}>
              <LetterReveal variant="blur" duration={660}>
                Vulpen
              </LetterReveal>
              <br />
              <LetterReveal variant="blur" duration={660} delay={72}>
                Design
              </LetterReveal>
            </h1>
            <p>One room, two views</p>
            <ProductActions project={project} gallery />
          </div>
          <div className="folio-art">
            <RoomModel />
          </div>
        </section>
        <Kitchen />
        <FloorArea />
        <Features project={project} />
        <Support project={project} />
      </div>
    </article>
  );
}
