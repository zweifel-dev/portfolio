import { Suspense, useLayoutEffect, useRef } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { restorePreview } from "@/lib/preview";
import PageMeta from "./PageMeta";

const PageLoader = () => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-primary" />
  </div>
);

// The current page inside a layout: sets its meta tags, starts it at the top, and shows a spinner while it loads.
const PageOutlet = () => {
  const { pathname } = useLocation();

  const navigation = useNavigationType();
  const previous = useRef(pathname);
  useLayoutEffect(() => {
    if (previous.current !== pathname) {
      previous.current = pathname;
      // The directory restores its own scroll position before the view transition.
      if (!/^\/guides\/?$/.test(pathname)) window.scrollTo({ top: 0, behavior: "instant" });
      if ((navigation === "POP" || !document.startViewTransition) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const tokens = getComputedStyle(document.documentElement);
        document.getElementById("main")?.animate(
          [{ opacity: .58, transform: "translateY(1rem)" }, { opacity: 1, transform: "none" }],
          { duration: parseFloat(tokens.getPropertyValue("--motion-enter")), easing: tokens.getPropertyValue("--ease-out") },
        );
      }
    }
    // The home carousel calls this when its drag and button handlers are attached.
    if (pathname !== "/") restorePreview();
  }, [pathname, navigation]);

  return (
    <>
      <PageMeta />
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </>
  );
};

export default PageOutlet;
