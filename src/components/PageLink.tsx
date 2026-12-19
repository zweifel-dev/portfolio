import { forwardRef } from "react";
import { flushSync } from "react-dom";
import { Link, useNavigate, type LinkProps } from "react-router-dom";
import { findRoute } from "@/lib/routes";

let request = 0;

type Props = LinkProps & { getState?: () => unknown };

// Keep the current page visible while the destination loads. Never snapshot a spinner.
const PageLink = forwardRef<HTMLAnchorElement, Props>(function PageLink(
  { onClick, getState, ...props }, ref,
) {
  const navigate = useNavigate();
  return (
    <Link {...props} ref={ref} onClick={async event => {
      onClick?.(event);
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey || props.reloadDocument || props.download ||
        (props.target && props.target !== "_self")) return;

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
        if (getState) {
          event.preventDefault();
          jump();
        }
        return;
      }

      event.preventDefault();
      const previous = location.href;
      const current = () => id === request && previous === location.href;
      try {
        await route.component.preload();
      } catch {
        if (current()) location.assign(href);
        return;
      }
      if (!current()) return;
      if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        jump();
        return;
      }
      document.startViewTransition(() => {
        if (current()) flushSync(jump);
      });
    }} />
  );
});

export default PageLink;
