import { useEffect, useRef, type MouseEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PillNav } from "./clever-fox/pill-nav";

type Destination = { value: string; label: string; href: string };

// Keep the original chapter anchors usable in static HTML and bookmarked URLs.
// Only animate an explicit selection, never a reload or browser history change.
export default function SectionNav({ items, label, queryKey }: {
  items: Destination[];
  label: string;
  queryKey?: string;
}) {
  const { search, hash, key } = useLocation();
  const navigate = useNavigate();
  const clicked = useRef(false);
  const selected = (queryKey && new URLSearchParams(search).get(queryKey)) || hash.slice(1);
  const current = items.find(item => item.value === selected);

  useEffect(() => {
    const target = current && document.getElementById(current.value);
    if (!target) return;
    const direct = clicked.current;
    clicked.current = false;
    const jump = () => {
      const animate = direct && matchMedia("(prefers-reduced-motion: no-preference)").matches;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start", behavior: animate ? "smooth" : "instant" });
    };

    if (direct) return jump();
    // On reload the browser can restore a stale scroll offset after pageshow,
    // especially when an expanded plan has closed. The URL takes precedence.
    let frame: number;
    // A font swap can move a chapter across the header's observation line.
    let cancelled = false;
    const afterRestore = async () => {
      await document.fonts.ready;
      if (!cancelled) frame = requestAnimationFrame(jump);
    };
    if (document.readyState === "complete") afterRestore();
    else window.addEventListener("pageshow", afterRestore, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("pageshow", afterRestore);
      cancelAnimationFrame(frame);
    };
  }, [current, key]);

  function choose(value: string, event: MouseEvent<HTMLAnchorElement>) {
    const item = items.find(item => item.value === value);
    if (!item) return;
    event.preventDefault();
    clicked.current = true;
    navigate(item.href, { preventScrollReset: true });
  }

  return <PillNav className="section-nav" label={label} items={items}
    active={current?.value ?? items[0]?.value} onNavigate={choose} />;
}
