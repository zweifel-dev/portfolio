import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Project } from "@/lib/projects";
import { DotWeave } from "./clever-fox/dot-weave";
import { FluxLines } from "./clever-fox/flux-lines";

// Cover the document, including content revealed by filters, tabs and disclosures.
// Each band keeps its natural aspect ratio. FluxLines suspends offscreen animation.
function PaperFlow() {
  const field = useRef<HTMLDivElement>(null);
  const [bands, setBands] = useState(1);
  useLayoutEffect(() => {
    const host = field.current;
    const band = host.firstElementChild;
    const measure = () => {
      if (band.clientHeight) setBands(Math.max(1, Math.ceil(host.clientHeight / band.clientHeight)));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    observer.observe(band);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <div className="studio-flow" ref={field} aria-hidden="true">
      {Array.from({ length: bands }, (_, i) => (
        <FluxLines key={i} className="paper-flux" interactive={false} speed={.13} />
      ))}
    </div>
  );
}

export default function StudioPaper({ product, children }: { product?: Project["colors"]; children: ReactNode }) {
  if (product === "vd") {
    return (
      <>
        <div className="vp-pattern" aria-hidden="true"><i /><i /><i /></div>
        {children}
      </>
    );
  }
  if (product === "ft") {
    return (
      <DotWeave className="ft-surface flex flex-1 flex-col" spacing={16} radius={1} color="#8fc7a6" contrast={.2}>
        <div className="ft-flow" aria-hidden="true">
          <FluxLines className="ft-current" interactive={false} speed={.14} />
        </div>
        {children}
      </DotWeave>
    );
  }
  if (product) return <>{children}</>;
  return (
    <DotWeave className="studio-paper flex flex-1 flex-col" spacing={18} radius={.95} color="#203857" contrast={.14}>
      <PaperFlow />
      {children}
    </DotWeave>
  );
}
