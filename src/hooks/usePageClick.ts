import type { MouseEvent } from "react";
import { flushSync } from "react-dom";
import { useNavigate, type LinkProps } from "react-router-dom";
import { findRoute } from "@/lib/routes";

let request = 0;
let loadingLink: HTMLAnchorElement | undefined;
export type PageLinkProps = LinkProps & { getState?: () => unknown };

// Keep the current page visible while the destination loads. Never snapshot a spinner.
// Native links, including Clever Fox previews, still work before React loads.
export function usePageClick({ onClick, getState, ...props }: PageLinkProps) {
  const navigate = useNavigate();
  return async (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.altKey || event.shiftKey || props.reloadDocument || props.download ||
      (props.target && props.target !== "_self")) return;

    loadingLink?.removeAttribute("aria-busy");
    loadingLink = undefined;
    const id = ++request;
    const href = new URL(event.currentTarget.href);
    const path = href.pathname.replace(/\/+$/, "") || "/";
    if (href.origin !== location.origin) return;
    const route = findRoute(path);
    if (!route) return;

    const { to, relative, replace, preventScrollReset } = props;
    const state = getState ? getState() : props.state;
    const jump = () => navigate(to, { state, relative, replace, preventScrollReset });
    if (path === (location.pathname.replace(/\/+$/, "") || "/")) {
      if (!href.hash && !href.search) {
        window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      }
      if (getState) {
        event.preventDefault();
        jump();
      }
      return;
    }

    event.preventDefault();
    // Cancel any smooth scroll on the departing page before its snapshot.
    // Otherwise a pending scroll frame can move the new page past its heading.
    window.scrollTo({ top: window.scrollY, behavior: "instant" });
    loadingLink = event.currentTarget;
    loadingLink.setAttribute("aria-busy", "true");
    const previous = location.href;
    const current = () => id === request && previous === location.href;
    try {
      await route.component.preload();
    } catch {
      if (current()) location.assign(href);
      return;
    } finally {
      if (id === request) {
        loadingLink.removeAttribute("aria-busy");
        loadingLink = undefined;
      }
    }
    if (!current()) return;
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      jump();
      return;
    }
    document.startViewTransition(() => {
      if (current()) flushSync(jump);
    });
  };
}
