import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import Choice from "./Choice";

// Foxtrail's public October sample. Both bars share a zero baseline and the same scale.
const metrics = [
  { name: "Time", label: "Median time to production", result: "2.5 days sooner", values: [4, 6.5], format: (n: number) => n + " days" },
  { name: "Cost", label: "Estimated cost per success", result: "27.8% lower", values: [125, 173.08], format: (n: number) => "$" + n.toFixed(2) },
  { name: "Success", label: "Successful deliveries", result: "5.6 pts higher", values: [92.3, 86.7], format: (n: number) => n + "%", max: 100 },
];


// A 270 degree scale. The two arcs use the same maximum as the bars.
function Gauge({ ratios, result }: { ratios: number[]; result: string }) {
  const [amount, ...unit] = result.split(" ");
  return (
    <div className="relative">
      <svg aria-hidden="true" className="w-full" viewBox="0 0 216 200" fill="none">
        {Array.from({ length: 46 }, (_, i) => (
          <path key={i} d={i % 5 ? "M108 6v3" : "M108 3v7"} stroke="#a1a1aa" opacity={i % 5 ? .42 : .86}
            transform={`rotate(${i * 6 - 135} 108 108)`} />
        ))}
        {ratios.map((ratio, i) => (
          <g key={i} transform="rotate(135 108 108)" strokeWidth={i ? 6 : 11} strokeLinecap="round">
            <circle cx="108" cy="108" r={i ? 73 : 89} pathLength="100" stroke="#ffffff13" strokeDasharray="75 100" />
            <circle cx="108" cy="108" r={i ? 73 : 89} pathLength="100" stroke={i ? "var(--ft-pine)" : "var(--project-ft-accent)"}
              className="metric-arc" strokeDasharray={`${ratio * 75} 100`} />
          </g>
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-[9%]" key={amount}>
        <span className="rolling-value flex text-[.16em] font-semibold leading-none tracking-[-.055em]">
          {amount.split("").map((char, i) => (
            <span key={i} style={{ animationDelay: `${i * 45}ms` }}>{char}</span>
          ))}
        </span>
        <span className="mt-2 text-[.069em] font-medium leading-none text-[var(--project-ft-accent)]">{unit.join(" ")}</span>
      </div>
    </div>
  );
}

export default function FoxtrailExample() {
  const [index, select] = useState(0);
  const metric = metrics[index];
  const max = metric.max ?? Math.max(...metric.values);
  const ratios = metric.values.map(value => value / max);

  return (
    <div className="fox-panel" data-product="ft">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <a href="https://foxtrail.tech" target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 text-base font-semibold tracking-tight hover:underline sm:text-lg">
          <img src="/brand/foxtrail.png" alt="" width={32} height={32} />Foxtrail <ArrowUpRight size={14} />
        </a>
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 px-2.5 py-1 text-xs text-slate-300">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--project-ft-accent)]" /> Sample data
        </span>
      </div>
      <div className="metric-body" aria-live="polite" aria-atomic="true">
        <span className="sr-only">{metric.result}</span>
        <div className="metric-dial" aria-hidden="true">
          <Gauge result={metric.result} ratios={ratios} />
        </div>
        <div className="min-w-0">
          <p key={metric.name} className="panel-in mb-4 text-balance text-sm font-semibold leading-snug sm:text-base">{metric.label}</p>
          {["With AI", "Without AI"].map((name, i) => (
            <div key={name} className="mt-3">
              <div className="mb-1.5 flex flex-wrap justify-between gap-x-1 text-xs text-slate-300 sm:text-sm">
                <span>{name}</span><strong className="font-semibold tabular-nums text-white">{metric.format(metric.values[i])}</strong>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <motion.div aria-hidden="true" className="metric-bar h-full origin-left rounded-full"
                  initial={false} animate={{ scaleX: ratios[i] }} transition={{ type: "spring", stiffness: 115, damping: 22 }}
                  style={{ backgroundColor: i ? "var(--ft-pine)" : "var(--project-ft-accent)" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <Choice label="Compare delivery metrics" items={metrics.map(m => m.name)} current={index} onChange={select} />
    </div>
  );
}
