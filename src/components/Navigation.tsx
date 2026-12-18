import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { motion } from "motion/react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { company } from "@/lib/company";
import { navItems as manifestNav } from "@/lib/routes";

export interface NavLink {
  path: string;
  label: string;
}

interface NavigationProps {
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
  items = manifestNav("primary"),
  cta = { path: "/contact", label: "Contact" },
  brand = { to: "/", name: company.legalName, mark: <CompanyMark /> },
  exact = [],
}: NavigationProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  // Close the mobile menu after navigating
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const pathname = location.pathname.replace(/\/+$/, "") || "/";
  const isActive = (path: string) => pathname === path || (!exact.includes(path) && pathname.startsWith(`${path}/`))
    || (path === "/guides" && (pathname === "/method" || pathname.startsWith("/method/")));

  return (
    <header className="site-nav sticky top-0 z-50 border-b border-white/10 text-white">
      <nav className="page-container flex h-16 md:h-[4.5rem] items-center justify-between" aria-label="Main">
        <Link to={brand.to} className="flex min-h-11 items-center gap-2 min-[360px]:gap-3" aria-label={`${brand.name}, home`}>
          {brand.mark}
          <span className="text-[.82rem] font-semibold tracking-tight min-[360px]:text-base lg:text-lg">{brand.name}</span>
        </Link>

        {/* Desktop */}
        <div className="hidden items-center gap-1 min-[900px]:flex">
          {items.map((item) => (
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
          <Button asChild variant="accent" className="ml-3 rounded-full px-6">
            <Link to={cta.path} aria-current={isActive(cta.path) ? "page" : undefined}>
              {cta.label}
            </Link>
          </Button>
        </div>

        {brand.to === "/" && pathname === "/" && (
          <a href="#guides" onClick={() => setIsOpen(false)} className="ml-auto inline-flex min-h-11 items-center gap-1 px-1 text-sm font-medium text-accent min-[900px]:hidden">
            AI guides <span aria-hidden="true">↓</span>
          </a>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="min-[900px]:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </nav>

      {/* Mobile */}
      {isOpen && (
        <div id="mobile-menu" className="panel-in border-t bg-background text-foreground min-[900px]:hidden">
          <div className="page-container flex flex-col py-3">
            {[...items, cta].map((item) => (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive(item.path) ? "page" : undefined}
                className={cn(
                  "border-l-2 border-transparent px-3 py-3 text-base font-medium text-muted-foreground transition-colors hover:text-foreground",
                  isActive(item.path) && "border-accent text-foreground"
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navigation;
