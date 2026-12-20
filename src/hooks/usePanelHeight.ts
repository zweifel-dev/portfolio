import { durationMs } from "@/lib/motion";
import { useLayoutEffect, useRef } from "react";

// Resize only on selection changes. Live measurements (including an interrupted
// transition) keep the next switch anchored at the height currently on screen.
export function usePanelHeight<T extends HTMLElement = HTMLDivElement>(selection: string | number | boolean) {
  const panel = useRef<T>(null);
  const height = useRef<number>();

  useLayoutEffect(() => {
    const node = panel.current;
    if (!node?.closest("[data-studio]") || !window.ResizeObserver) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const from = height.current;
    const to = node.offsetHeight;
    let animation: Animation | undefined;
    if (from && to && from !== to && !reduced.matches) {
      const styles = getComputedStyle(node);
      animation = node.animate(
        [{ height: from + "px", overflow: "clip" }, { height: to + "px", overflow: "clip" }],
        { duration: durationMs(styles.getPropertyValue("--slide-time")),
          easing: styles.getPropertyValue("--slide-curve").trim() },
      );
    }

    const measure = () => { height.current = node.offsetHeight; };
    const stop = () => animation?.cancel();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    reduced.addEventListener("change", stop);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", stop);
      stop();
    };
  }, [selection]);

  return panel;
}
