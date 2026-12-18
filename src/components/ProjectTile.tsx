import { useState, type PointerEvent, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import type { Project } from "@/lib/projects";
import Choice from "./Choice";
import FoxtrailExample from "./FoxtrailExample";

function Preview({ game }: { game: boolean }) {
  const [view, select] = useState(0);
  const reduced = useReducedMotion();
  const views = game ? [
    ["Board", "/midnight-alibi/assets/screens/board.webp", "The suspects and their whereabouts by hour"],
    ["Evidence", "/midnight-alibi/assets/screens/evidence.webp", "Case notes pinned to the evidence board"],
  ] : [
    ["2D plan", "/brand/vulpen-plan.jpg", "A dimensioned kitchen and laundry floor plan"],
    ["3D view", "/brand/vulpen-3d.jpg", "The same kitchen and laundry in 3D"],
  ];
  return (
    <div className="product-demo">
      {game ? (
        <div className="game-scene">
          <img className="absolute inset-0 h-full w-full object-cover opacity-70" src="/midnight-alibi/assets/manor-night.webp" alt="" />
          {views.map(([label, src, alt], i) => (
            <motion.img key={src} src={src} alt={alt} aria-hidden={i !== view} className="game-screen"
              initial={false} style={{ zIndex: i === view ? 2 : 1 }}
              animate={i === view ? { x: "-22%", rotate: -5, scale: 1 } : { x: "40%", rotate: 9, scale: .89 }}
              transition={{ type: "spring", stiffness: 200, damping: 24 }} />
          ))}
        </div>
      ) : (
        <div className="relative aspect-[1.85] overflow-hidden rounded-xl bg-white">
          {views.map(([, src, alt], i) => (
            <motion.img key={src} src={src} alt={alt} aria-hidden={i !== view}
              className="absolute inset-0 h-full w-full object-cover"
              initial={false} animate={{ clipPath: `inset(0 ${i === view ? 0 : 100}% 0 0)`, scale: i === view ? 1 : 1.07 }}
              transition={{ duration: reduced ? 0 : .52, ease: [.2,.7,.2,1] }} />
          ))}
        </div>
      )}
      <div className="mt-3">
        <Choice items={views.map(v => v[0])} label={game ? "Midnight Alibi preview" : "Vulpen Design preview"} current={view} onChange={select} />
      </div>
    </div>
  );
}

function FloatingPreview({ children, paused }: { children: ReactNode; paused: boolean }) {
  const reduced = useReducedMotion();
  const rotateX = useSpring(0, { stiffness: 150, damping: 20 });
  const rotateY = useSpring(0, { stiffness: 150, damping: 20 });
  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || reduced || paused) return;
    if ((event.target as Element).closest("a, button, [role=group]")) {
      rotateX.set(0);
      rotateY.set(0);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    rotateY.set(((event.clientX - rect.left) / rect.width - .5) * 9);
    rotateX.set((.5 - (event.clientY - rect.top) / rect.height) * 9);
  }
  return (
    <div className="product-scene" onPointerMove={tilt} onPointerLeave={() => { rotateX.set(0); rotateY.set(0); }}>
      <motion.div style={paused || reduced ? {} : { rotateX, rotateY, transformPerspective: 1000 }}>
        {children}
      </motion.div>
    </div>
  );
}

export default function ProjectTile({ project, paused }: { project: Project; paused: boolean }) {
  const { external, href, label } = project.primaryAction;
  const Icon = external ? ArrowUpRight : ArrowRight;
  const foxtrail = project.slug === "foxtrail";
  return (
    <article className="product-stage" data-product={project.colors}>
      <div className="product-copy">
        <div className="flex items-center gap-3">
          <img src={project.art.image} alt="" width={42} height={42} className="h-9 w-9 rounded-lg object-cover sm:h-11 sm:w-11" />
          <span className="font-mono text-[.6875rem] font-medium uppercase tracking-[.16em] text-[var(--spot)] sm:text-xs">{project.category}</span>
        </div>
        <h2 className="product-title">{project.name}</h2>
        <p className="text-balance text-base tracking-tight text-slate-200 sm:text-xl">{project.tagline}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1 lg:mt-9">
          <a href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}
            className="spot-action inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--spot)] px-5 text-sm font-semibold text-[#071526]">
            {label}{!label.includes(project.name) && <span className="sr-only">, {project.name}</span>}<Icon size={18} />
          </a>
          {foxtrail && <a href="https://foxtrail.tech/sample-report" target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 text-sm font-medium hover:underline">
            Sample report <ArrowUpRight size={16} />
          </a>}
        </div>
      </div>
      <FloatingPreview paused={paused}>
        {foxtrail ? <FoxtrailExample /> : <Preview game={project.slug === "midnight-alibi"} />}
      </FloatingPreview>
    </article>
  );
}
