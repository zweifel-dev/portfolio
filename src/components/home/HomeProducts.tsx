import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, CircleMinus, CirclePlay } from "lucide-react";
import { Accordion } from "@/components/clever-fox/accordion";
import { DisclosurePanel } from "@/components/clever-fox/disclosure-panel";
import { activeProjects, productPath, type Project } from "@/lib/projects";
import { restorePreview } from "@/lib/preview";
import Link from "@/components/PageLink";
import FoxtrailArtwork from "@/components/FoxtrailArtwork";
import FoxtrailExample from "@/components/FoxtrailExample";
import ServiceRoom from "@/components/ServiceRoom";
import { AlibiPreview } from "@/components/ProductPreviews";
import RipplePreview from "@/components/RipplePreview";
import RoomModel from "@/components/RoomModel";
import Scene from "@/components/Scene";
import WaveFox from "@/components/WaveFox";

const descriptions = {
  ft: "Compare delivery time, cost and success rates for software changes with and without AI.",
  ma: "Solve a murder mystery one clue at a time, in the daily game or the book of 80 cases.",
  vd: "Draw a floor plan, arrange the furniture and see the room take shape in 3D.",
  cf: "Add React components that respond to each press, hold and drag. The free ones need no account.",
};

function ProductArt({ project }: { project: Project }) {
  if (project.colors === "ft") return <FoxtrailArtwork />;
  return (
    <Scene className={`home-art home-art-${project.colors}`}>
      {project.colors === "vd" ? <RoomModel /> : project.colors === "cf" ? <WaveFox /> : (
        <div className="home-mystery">
          {["ada", "basil"].map(name => (
            <div key={name}><img alt="" src={`/midnight-alibi/assets/suspects/${name}.webp`} /></div>
          ))}
          <img alt="Midnight Alibi murder mystery puzzle book" src="/brand/book.webp" />
        </div>
      )}
    </Scene>
  );
}

function Demo({ project }: { project: Project }) {
  if (project.colors === "ma") return <AlibiPreview />;
  if (project.colors === "vd") return <ServiceRoom />;
  if (project.colors === "cf") return <RipplePreview />;
  return <FoxtrailExample tabs />;
}

export default function HomeProducts() {
  const list = useRef<HTMLDivElement>(null);
  const [selected, select] = useState(activeProjects[0]);
  const [expanded, expand] = useState(true);
  const reduced = useReducedMotion();
  // Once the nested disclosure takes over, let it finish closing at its own pace.
  const [demoOpen, showDemo] = useState<boolean | null>(null);
  // Mount the illustration once. The active row owns it on narrow screens.
  const [compact, setCompact] = useState(() => matchMedia("(max-width: 680px)").matches);
  useLayoutEffect(() => {
    const media = matchMedia("(max-width: 680px)");
    const update = () => setCompact(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    // Preserve an early click on the static HTML while React is still loading.
    list.current?.querySelectorAll<HTMLButtonElement>(".fox-accordion__heading button").forEach((button, i) => {
      button.dataset.preview = activeProjects[i].slug;
    });
    restorePreview();
  }, []);

  function selectProduct([slug]: string[]) {
    const next = activeProjects.find(project => project.slug === slug);
    if (next) select(next);
    expand(!!next);
    showDemo(null);
  }

  if (!selected) return null;
  return (
    <section className="home-products" id="products" aria-labelledby="products-title">
      <div className="home-wrap">
        <h2 id="products-title">Our products</h2>
        <div className="home-showroom">
          <Accordion ref={list} open={expanded ? [selected.slug] : []} onOpenChange={selectProduct}
            items={activeProjects.map(project => {
              const active = project === selected && expanded;
              const open = active && !!demoOpen;
              return {
                id: project.slug,
                question: (
                  <span className="home-name">
                    <span className={`home-icon home-icon-${project.colors}`}>
                      <img src={project.art.image} alt="" width="32" height="32" />
                    </span>
                    {project.name}
                  </span>
                ),
                answer: (
                  <>
                    <p>{descriptions[project.colors]}</p>
                    {compact && (
                      <AnimatePresence initial={false}>
                        {active && <motion.div className="home-mini" key={project.slug}
                          exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .22 }}>
                          <ProductArt project={project} />
                        </motion.div>}
                      </AnimatePresence>
                    )}
                    <div className="home-offer">
                      <Link to={productPath(project)}>Explore {project.name} <ArrowUpRight size={16} /></Link>
                      <DisclosurePanel className="home-demo" open={open} onOpenChange={showDemo}
                        data-interactive={active && demoOpen !== null}
                        ref={(button: HTMLButtonElement | null) => {
                          if (button) button.dataset.preview = `demo-${project.slug}`;
                        }}
                        label={open ? <><CircleMinus size={17} />Close demo</> : <><CirclePlay size={17} />Try demo</>}>
                        {active && <Demo project={project} />}
                      </DisclosurePanel>
                    </div>
                  </>
                ),
              };
            })} />
          {!compact && (
            <div className="home-viewer" data-expanded={expanded}>
              <AnimatePresence initial={false}>
                <motion.div key={selected.slug} className="home-slide"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : .32, ease: "easeInOut" }}>
                  <ProductArt project={selected} />
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
        <nav className="home-static-products" aria-label="Products">
          {activeProjects.map(project => <Link key={project.slug} to={productPath(project)}>{project.name}</Link>)}
        </nav>
      </div>
    </section>
  );
}
