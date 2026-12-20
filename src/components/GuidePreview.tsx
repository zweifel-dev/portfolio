import { usePageClick } from "@/hooks/usePageClick";
import { methodPath, type MethodSlug } from "@/lib/guides";
import { PreviewLink } from "./clever-fox/preview-link";

export default function GuidePreview({ guide }: { guide: { slug: MethodSlug; title: string } }) {
  const to = methodPath(guide.slug);
  const onClick = usePageClick({ to });
  return (
    <PreviewLink href={to} onClick={onClick} src={`/brand/guide-${guide.slug || "intro"}.svg`}>
      {guide.title}
    </PreviewLink>
  );
}
