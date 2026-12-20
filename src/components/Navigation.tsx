import { RippleButton } from "./clever-fox/ripple-button";
import StudioButton from "./StudioButton";
import { useLocation } from "react-router-dom";
import Link from "@/components/PageLink";
import { FocusRing } from "./clever-fox/focus-ring";
import ProductsMenu from "./ProductsMenu";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { company } from "@/lib/company";
import { navItems as manifestNav } from "@/lib/routes";

export interface NavLink {
  path: string;
  label: string;
  section?: string;
}

interface NavigationProps {
  controls?: boolean;
  initialTone?: string;
  /** Links shown in the bar; defaults to the company site's primary navigation. */
  items?: NavLink[];
  /** The call-to-action button at the end of the bar. */
  cta?: NavLink;
  /** The name and mark on the left. */
  brand?: { to: string; name: string; mark?: React.ReactNode };
  /** Path prefixes that count as the home of this site, so "/brandon" is not active on every personal page. */
  exact?: string[];
}

const CompanyMark = () => (
  <img src={company.logo.mark.src96} srcSet={`${company.logo.mark.src96} 1x, ${company.logo.mark.src192} 2x`} alt="" width={36} height={36} className="h-7 w-7 shrink-0 min-[360px]:h-9 min-[360px]:w-9" />
);

const Navigation = ({
  controls = true,
  initialTone,
  items = manifestNav("primary"),
  cta = { path: "/contact", label: "Contact" },
  brand = { to: "/", name: company.legalName, mark: <CompanyMark /> },
  exact = [],
}: NavigationProps) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const isCompany = brand.to === "/";
  const location = useLocation();

  useEffect(() => {
    const menu = dialog.current;
    return () => menu?.close();
  }, [location.key]);
  useEffect(() => {
    const wide = matchMedia("(min-width: 900px)");
    const close = () => dialog.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const pathname = location.pathname.replace(/\/+$/, "") || "/";
  const Bar = controls ? FocusRing : "nav";
  const MenuBody = controls ? FocusRing : "div";
  const isActive = (path: string) => pathname === path || (!exact.includes(path) && pathname.startsWith(`${path}/`))
    || (path === "/guides" && (pathname === "/method" || pathname.startsWith("/method/")));

  return (
    <header data-tone={initialTone} className="site-nav sticky top-0 z-50 border-b border-white/10 text-white">
      <Bar {...(Bar !== "nav" && { as: "nav" })} className="page-container flex h-16 md:h-[4.5rem] items-center justify-between" aria-label="Main">
        <Link to={brand.to} className="site-brand flex min-h-11 items-center gap-2 min-[360px]:gap-3" aria-label={`${brand.name}, home`}>
          {brand.mark}
          <span className="text-[.82rem] font-semibold tracking-tight min-[360px]:text-base lg:text-lg">{brand.name}</span>
        </Link>

        {/* Desktop */}
        <div className="site-items hidden items-center gap-1 min-[900px]:flex">
          {items.map((item) => item.section === "projects" ? <ProductsMenu key="products" /> : (
            <Link
              key={item.path}
              to={item.path}
              aria-current={isActive(item.path) ? "page" : undefined}
              className={cn(
                "relative flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white",
                isActive(item.path) && "text-white"
              )}
            >
              {item.label}
              {isActive(item.path) && <motion.span layoutId="active-route" className="absolute inset-x-3 -bottom-[14px] h-0.5 bg-accent" />}
            </Link>
          ))}
          <Button asChild variant="accent" className="site-cta ml-3 rounded-full px-6">
            <Link to={cta.path} aria-current={isActive(cta.path) ? "page" : undefined}>
              {cta.label}
            </Link>
          </Button>
        </div>

        {isCompany && <span className="section-label min-[900px]:hidden" aria-hidden="true" />}
        {!controls ? (
          <Button variant="ghost" size="icon" className="min-[900px]:hidden" aria-label="Open menu"
            aria-haspopup="dialog" aria-controls="mobile-menu" onClick={() => dialog.current?.showModal()}><Menu /></Button>
        ) : (
          <RippleButton emphasis="quiet" iconOnly aria-label="Open menu" data-preview="site-menu"
            aria-haspopup="dialog" aria-controls="mobile-menu" onClick={() => dialog.current?.showModal()}><Menu /></RippleButton>
        )}
      </Bar>
      <dialog id="mobile-menu" ref={dialog}
        onClose={e => { const menu = e.currentTarget.querySelector("details"); if (menu) menu.open = false; }} aria-label="Site menu"
        onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
        <MenuBody>
          <div className="menu-top">
            {brand.mark}<strong>{brand.name}</strong>
            <StudioButton type="button" aria-label="Close menu" onClick={() => dialog.current.close()}><X /></StudioButton>
          </div>
          <nav aria-label="Mobile">
            {[...items, cta, ...(isCompany ? manifestNav("footer") : [])].map(item => item.section === "projects" ?
              <ProductsMenu key="products" onSelect={() => dialog.current.close()} /> : (
              <Link key={item.path} to={item.path} aria-current={isActive(item.path) ? "page" : undefined}
                onClick={() => dialog.current.close()}>{item.label}<span aria-hidden="true">↗</span></Link>
            ))}
          </nav>
        </MenuBody>
      </dialog>
    </header>
  );
};

export default Navigation;
