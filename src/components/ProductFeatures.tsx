import "./product-features.css";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/lib/projects";

function PuzzleBook() {
  return (
    <div className="gallery-feature">
      <div>
        <span className="feature-label">Paperback &amp; hardcover</span>
        <h2>80 cases on paper</h2>
        <p>Twenty puzzles per level, with solutions in the back.</p>
        <a href="/midnight-alibi/#book">Find the book <ArrowRight size={16} /></a>
      </div>
      <a className="book-art" href="/midnight-alibi/#book" aria-label="See the print editions of Midnight Alibi">
        <img loading="lazy" src="/midnight-alibi/assets/book-cover.webp" alt="Midnight Alibi puzzle book" width="480" height="722" />
      </a>
    </div>
  );
}

function FloorArea() {
  const [width, resize] = useState(14);
  const depth = 12;
  const scale = 9;
  return (
    <div className="gallery-feature">
      <div>
        <span className="feature-label">Sample floor plan</span>
        <h2>Floor area</h2>
        <p>Drag to resize the room.</p>
      </div>
      <div className="floor-area">
        <svg aria-hidden="true" viewBox="0 0 320 144" fill="none">
          <defs>
            <pattern id="floorboards" width="30" height="12" patternUnits="userSpaceOnUse" x="24" y="27">
              <path d="M0 0H30M0 6H30M0 0V6M15 6V12" stroke="currentColor" opacity=".4" />
            </pattern>
          </defs>
          <g transform="translate(24 27)">
            <rect width={width * scale} height={depth * scale} fill="url(#floorboards)" />
            <path d={`M38 108H${width * scale}V0H0V108H10`} stroke="currentColor" strokeWidth="3" />
            <path d="M10 108V80Q38 80 38 108" stroke="currentColor" />
            <path d={`M0 -5v-6m0 3h${width * scale}m0 -3v6`} stroke="var(--spot)" />
            <text x={width * scale / 2} y="-13">{width} ft</text>
            <text transform="translate(-7 54) rotate(-90)">{depth} ft</text>
          </g>
        </svg>
        <output htmlFor="room-width">{width * depth} <span>sq ft</span></output>
        <label htmlFor="room-width" className="flex items-center gap-4 text-sm">
          Width
          <input id="room-width" type="range" min={8} max={20} value={width} aria-valuetext={`${width} feet`}
            onChange={event => resize(event.target.valueAsNumber)} />
          <span className="shrink-0 tabular-nums">{width} ft</span>
        </label>
      </div>
    </div>
  );
}

export default function ProductFeatures({ project }: { project: Project }) {
  if (project.slug === "midnight-alibi") return <PuzzleBook />;
  return <FloorArea />;
}
