import type { ButtonHTMLAttributes } from "react";
import { useLocation } from "react-router-dom";
import { productAt } from "@/lib/projects";
import { RippleButton } from "./clever-fox/ripple-button";

// The same demos also run inside the independently themed product pages.
export default function StudioButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { pathname } = useLocation();
  const product = productAt(pathname);
  return product && product.colors !== "ft" ? <button {...props} /> : <RippleButton emphasis="quiet" {...props} />;
}
