import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { usePageClick, type PageLinkProps } from "@/hooks/usePageClick";

const PageLink = forwardRef<HTMLAnchorElement, PageLinkProps>(function PageLink(
  { getState, ...props }, ref,
) {
  const onClick = usePageClick({ ...props, getState });
  return <Link {...props} ref={ref} onClick={onClick} />;
});

export default PageLink;
