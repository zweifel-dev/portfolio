import { durationMs } from "@/lib/motion";
import { Suspense, useLayoutEffect, useRef } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { restorePreview } from "@/lib/preview";
import { FocusRing } from "./clever-fox/focus-ring";
import { Loader } from "./clever-fox/loader";
import PageMeta from "./PageMeta";

const PageLoader = () => (
  <div className="page-loading flex min-h-[60vh] items-center justify-center">
    <Loader label="Loading page" size={40} delay={160} />
  </div>
);

// The current page inside a layout: sets its meta tags, starts it at the top, and shows a spinner while it loads.
const PageOutlet = ({ controls = true }: { controls?: boolean }) => {
  const Main = controls ? FocusRing : "main";
  const { pathname } = useLocation();

  const navigation = useNavigationType();
  // A link between the company and founder sites mounts a new layout.
  const previous = useRef(navigation === "POP" ? pathname : null);
  useLayoutEffect(() => {
    if (previous.current !== pathname) {
      previous.current = pathname;
      // The directory restores its own scroll position before the view transition.
      if (!/^\/guides\/?$/.test(pathname)) window.scrollTo({ top: 0, behavior: "instant" });
      if ((navigation === "POP" || !document.startViewTransition) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const tokens = getComputedStyle(document.documentElement);
        document.getElementById("main")?.animate(
          [{ opacity: .58, transform: "translateY(1rem)" }, { opacity: 1, transform: "none" }],
          { duration: durationMs(tokens.getPropertyValue("--motion-enter")), easing: tokens.getPropertyValue("--ease-out") },
        );
      }
    }
    // The homepage restores its own preview after the product controls mount.
    if (pathname !== "/") restorePreview();
  }, [pathname, navigation]);

  return (
    <Main id="main" className="flex-1" {...(controls && { as: "main" })}>
      <PageMeta />
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </Main>
  );
};

export default PageOutlet;
