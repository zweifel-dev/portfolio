import { useId } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  items: string[];
  current: number;
  onChange: (index: number) => void;
  underline?: boolean;
}

// A shared selection indicator follows the active button by mouse, touch or keyboard.
export default function Choice({ label, items, current, onChange, underline }: Props) {
  const id = useId();
  return (
    <div role="group" aria-label={label} className={cn("flex", underline ? "border-b border-white/20" : "rounded-lg bg-muted p-1")}>
      {items.map((item, index) => (
        <button
          key={item}
          data-preview={`${label}-${index}`}
          type="button"
          aria-pressed={index === current}
          className={cn(
            "relative min-h-12 flex-1 px-1 text-xs font-semibold transition-colors sm:px-3 sm:text-sm",
            underline ? "text-navy-muted hover:text-white aria-pressed:text-white" : "rounded-md text-muted-foreground hover:text-foreground aria-pressed:text-foreground"
          )}
          onClick={() => onChange(index)}
          onKeyDown={(e) => {
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            const next = (index + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length;
            e.currentTarget.parentElement.querySelectorAll("button")[next].focus();
            onChange(next);
          }}
        >
          {index === current && (
            <motion.span
              layoutId={id}
              transition={{ type: "spring", stiffness: 480, damping: 38 }}
              className={cn("absolute", underline ? "inset-x-0 -bottom-px h-[3px] bg-accent" : "inset-0 rounded-md bg-card shadow-sm")}
            />
          )}
          <span className="relative">{item}</span>
        </button>
      ))}
    </div>
  );
}
