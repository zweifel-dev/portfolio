import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Link from "@/components/PageLink";
import { PreviewLink } from "./clever-fox/preview-link";
import { usePageClick } from "@/hooks/usePageClick";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { activeProjects, productAt, productPath, type Project } from "@/lib/projects";

function ProductPreview({ project, selected, close }: { project: Project; selected: boolean; close: () => void }) {
  const to = productPath(project);
  const onClick = usePageClick({ to, onClick: close });
  return (
    <PreviewLink href={to} onClick={onClick} src={project.art.image} current={selected}>
      {project.name}
    </PreviewLink>
  );
}

export default function ProductsMenu({ onSelect }: { onSelect?: () => void }) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const { pathname, key } = useLocation();
  const product = productAt(pathname);
  const select = () => { disclosure.current.open = false; onSelect?.(); };

  useEffect(() => {
    const menu = disclosure.current;
    const close = () => { menu.open = false; };
    const outside = (event: PointerEvent) => {
      if (menu.open && !menu.contains(event.target as Node)) close();
    };
    const desktop = matchMedia("(min-width: 900px)");
    document.addEventListener("pointerdown", outside);
    desktop.addEventListener("change", close);
    return () => {
      close();
      document.removeEventListener("pointerdown", outside);
      desktop.removeEventListener("change", close);
    };
  }, [key]);

  return (
    <details ref={disclosure} className="product-menu" data-current={!!product}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}
      onKeyDown={event => {
        const menu = event.currentTarget;
        if (event.key === "Escape" && menu.open) {
          event.preventDefault();
          event.stopPropagation();
          menu.open = false;
          menu.querySelector("summary").focus();
        }
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        menu.open = true;
        const links = Array.from(menu.querySelectorAll("a"));
        const index = links.indexOf(document.activeElement as HTMLAnchorElement);
        const next = event.key === "ArrowDown" ? index + 1 : index <= 0 ? links.length - 1 : index - 1;
        links[next % links.length].focus();
      }}>
      <summary>Products <ChevronDown size={16} aria-hidden="true" /></summary>
      <div className="product-links">
        {activeProjects.map(p => product?.colors === "ma" || product?.colors === "vd" ? (
          <ProductPreview key={p.slug} project={p} selected={product === p} close={select} />
        ) : (
          <Link key={p.slug} to={productPath(p)} aria-current={product === p ? "page" : undefined}
            onClick={select}>
            <img src={p.art.image} width="38" height="38" alt="" />
            <span>{p.name}<small>{p.category}</small></span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </details>
  );
}
