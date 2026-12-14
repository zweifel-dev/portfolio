// The five maturity levels as a compact list, one row per level (Home and the AI-enabled delivery service page).
// Rows rather than five tiles side by side: in a half-width column the tiles were too narrow for "Deterministic".
import { method } from "@/content/method/data";
import { cn } from "@/lib/utils";

const MaturityList = ({ className }: { className?: string }) => (
  <ol aria-label="Maturity levels" className={cn("divide-y rounded-lg border bg-card", className)}>
    {method.maturity.map((l) => (
      <li
        key={l.id}
        className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-3 px-4 py-3 sm:grid-cols-[2.5rem_9rem_minmax(0,1fr)]"
      >
        <span className="font-mono text-lg font-semibold text-primary">{l.id}</span>
        <span className="font-semibold">{l.shortName}</span>
        <span className="col-start-2 text-sm text-muted-foreground sm:col-start-auto">{l.operatingMode}</span>
      </li>
    ))}
  </ol>
);

export default MaturityList;
