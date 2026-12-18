import { Suspense, useLayoutEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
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

  const previous = useRef(pathname);
  useLayoutEffect(() => {
    if (previous.current !== pathname) {
      previous.current = pathname;
      window.scrollTo(0, 0);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        document.getElementById("main")?.animate(
          [{ opacity: .7, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
          { duration: 260, easing: "ease-out" },
        );
      }
    }
    // The home carousel calls this when its drag and button handlers are attached.
    if (pathname !== "/") restorePreview();
  }, [pathname]);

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
