import { useEffect, useRef, type ButtonHTMLAttributes, type KeyboardEvent, type PointerEvent } from "react";
import { GlassSurface } from "./clever-fox/glass-surface";
import { RippleButton } from "./clever-fox/ripple-button";
import { RoomPreview } from "./ProductPreviews";
import "./ServiceRoom.css";

// Keep the same controls when the browser can't draw HTML into a canvas.
// Only the fallback needs to position the CSS lens. GlassSurface drives the live one.
function KitchenLens({ plan }: { plan: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const point = useRef({ x: .5, y: .5 });
  const src = plan ? "/brand/plan.webp" : "/brand/kitchen.webp";

  useEffect(() => { host.current?.focus({ preventScroll: true }); }, []);

  function place(x: number, y: number) {
    const clamp = (n: number) => Math.max(0, Math.min(1, n));
    point.current = { x: clamp(x), y: clamp(y) };
    host.current.style.setProperty("--lens-x", point.current.x * 100 + "%");
    host.current.style.setProperty("--lens-y", point.current.y * 100 + "%");
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.currentTarget.dataset.renderer !== "overlay") return;
    if (event.type === "pointermove" && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    place((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
  }

  function step(event: KeyboardEvent<HTMLDivElement>) {
    if (event.currentTarget.dataset.renderer !== "overlay" || event.altKey || event.ctrlKey || event.metaKey) return;
    const { x, y } = point.current;
    switch (event.key) {
      case "ArrowLeft": place(x - .08, y); break;
      case "ArrowRight": place(x + .08, y); break;
      case "ArrowUp": place(x, y - .08); break;
      case "ArrowDown": place(x, y + .08); break;
      case "Home": place(.5, .5); break;
      default: return;
    }
    event.preventDefault();
  }

  return (
    <GlassSurface ref={host} className="kitchen-lens" variant="magnifier" rendering="auto"
      radius={68} strength={44} blur={.6} data-plan={plan} tabIndex={0}
      onPointerDown={move} onPointerMove={move} onKeyDown={step}
      aria-label={plan ? "Kitchen floor plan detail" : "Kitchen in 3D detail"}
      aria-description="Use the arrow keys to move the lens, Home to center it and Escape to close.">
      <img draggable={false} src={src} alt={plan ? "Kitchen and laundry floor plan" : "Kitchen and laundry in 3D"} />
      <span className="kitchen-zoom" aria-hidden="true"><img draggable={false} src={src} alt="" /></span>
    </GlassSurface>
  );
}

function RoomButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <RippleButton emphasis="quiet" {...props} />;
}

export default function ServiceRoom() {
  return <RoomPreview Lens={KitchenLens} Control={RoomButton} />;
}
