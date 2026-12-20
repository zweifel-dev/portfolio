import { useLayoutEffect, useState, type MutableRefObject, type RefObject } from "react";
import { useLocation } from "react-router-dom";
import { clamp } from "@/components/clever-fox/_shared/workSurface.js";
import type { GoToChapter } from "./case";

const bookmarks = { "#midnight-alibi-demo": 1, "#midnight-alibi-feature": 2, "#midnight-alibi-about": 4 };
const last = 4;

// Native document scroll is the source of truth for wheel, touch and keyboard.
// Each stop gets enough travel to read a taller scene on a short screen before
// the transition starts. The footer is outside the story's snapping range.
export function useStoryScroll(track: RefObject<HTMLDivElement>, seek: MutableRefObject<GoToChapter>) {
  const { hash } = useLocation();
  const [progress, drive] = useState(0);
  useLayoutEffect(() => {
    const el = track.current;
    const pin = el.querySelector<HTMLElement>(".story-pin");
    const stage = el.querySelector<HTMLElement>(".noir-sequence");
    const rail = el.querySelector<HTMLElement>(".story-rail");
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let previous = 0,
      animation = 0,
      focusFrame = 0,
      timer = 0,
      held = false,
      rest = 0,
      unit = 1,
      extra = 0;
    function measure() {
      const prior = unit > 1 ? Math.round(position().p) : null;
      const inStory = scrollY <= unit * last + extra + 1;
      const oldUnit = unit;
      extra = Math.max(0, stage.offsetHeight + rail.offsetHeight - pin.offsetHeight);
      unit = (el.offsetHeight - pin.offsetHeight - extra) / last;
      // Keep the selected chapter when rotating a phone.
      if (inStory && prior !== null && oldUnit !== unit) go(prior, false, true);
      else update();
    }
    function position() {
      const index = Math.min(last, Math.floor(Math.max(0, scrollY) / unit));
      const offset = scrollY - index * unit;
      const blend = index === last ? 0 : clamp((offset - extra) / (unit - extra));
      return { p: index + blend, shift: Math.min(extra, Math.max(0, offset)) * (1 - blend) };
    }
    function update() {
      const { p, shift } = position();
      if (extra || stage.style.top) stage.style.top = -shift + "px";
      if (previous !== Math.round(p)) {
        previous = Math.round(p);
        el.querySelectorAll<HTMLButtonElement>(".fox-fold[data-open=true] .fox-fold__close").forEach(
          (button) => button.click(),
        );
      }
      drive(media.matches ? Math.round(p) : p);
    }
    function stop() {
      if (animation) rest = position().p;
      cancelAnimationFrame(animation);
      cancelAnimationFrame(focusFrame);
      animation = 0;
      clearTimeout(timer);
    }
    function move(top: number) {
      window.scrollTo({ top, behavior: "instant" });
      update();
    }
    function go(index: number, settle = false, instant = false) {
      stop();
      const source = document.activeElement;
      // Chapter buttons stay focused for repeated presses. An action such as
      // "Open sample" disappears, so keyboard focus follows its destination.
      const follow =
        !instant &&
        !settle &&
        el.contains(source) &&
        !rail.contains(source) &&
        source.matches(":focus-visible");
      function finish() {
        animation = 0;
        rest = position().p;
        if (!follow) return;
        focusFrame = requestAnimationFrame(() => {
          if (document.activeElement !== source && document.activeElement !== document.body) return;
          const chapter = el.querySelector(".fox-story-chapter[data-active=true]");
          const next = chapter?.querySelector<HTMLButtonElement>(
            "button:enabled:not([inert] button, [aria-hidden=true] button, .fox-lens__bar button)",
          );
          next?.focus({ preventScroll: true });
        });
      }
      const from = scrollY;
      const to =
        index > last
          ? document.documentElement.scrollHeight - innerHeight
          : index * unit + (settle && index * unit < from ? extra : 0);
      const distance = Math.abs(from - to);
      if (distance < 1 || instant || media.matches) {
        move(to);
        finish();
        return;
      }
      const duration = settle
        ? Math.max(260, Math.min(640, (760 * distance) / unit))
        : Math.min(1350, 540 + (270 * distance) / unit);
      const begin = performance.now();
      function tick(now: number) {
        const k = clamp((now - begin) / duration);
        const blend = settle ? 1 - (1 - k) ** 2 : k * k * (3 - 2 * k);
        move(from + (to - from) * blend);
        if (k < 1) animation = requestAnimationFrame(tick);
        else finish();
      }
      animation = requestAnimationFrame(tick);
    }
    seek.current = (index) => go(index);
    function settle() {
      if (held || animation) return;
      const { p } = position();
      if (Math.abs(p - Math.round(p)) < 0.003) {
        rest = Math.round(p);
        return;
      }
      // A short deliberate wheel or swipe from a resting chapter advances it.
      const delta = p - rest;
      const n =
        Math.abs(rest - Math.round(rest)) < 0.1 &&
        Math.abs(delta) > Math.min(0.085, 35 / unit) &&
        Math.abs(delta) < 0.53
          ? Math.round(rest) + Math.sign(delta)
          : Math.round(p);
      go(Math.min(last, Math.max(n, 0)), true);
    }
    function queue() {
      clearTimeout(timer);
      if (!held && !animation) timer = window.setTimeout(settle, 174);
    }
    function down() {
      held = true;
      stop();
    }
    function up() {
      if (held) {
        held = false;
        queue();
      }
    }
    function scroll() {
      if (!animation) {
        update();
        queue();
      }
    }
    function key(e: KeyboardEvent) {
      if (["ArrowUp", "ArrowDown", "PageDown", "PageUp", "Home", "End", " "].includes(e.key)) stop();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(pin);
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", up, true);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", key);
    media.addEventListener("change", update);
    measure();
    const start = requestAnimationFrame(() => {
      if (hash in bookmarks) go(bookmarks[hash], false, true);
      else {
        update();
        rest = position().p;
        queue();
      }
    });
    return () => {
      stop();
      cancelAnimationFrame(start);
      seek.current = null;
      observer.disconnect();
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", key);
      media.removeEventListener("change", update);
    };
  }, [hash, seek, track]);
  return progress;
}
