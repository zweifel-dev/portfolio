import type { Service } from "@/lib/services";
import "@/pages/services/services.css";

export default function ServiceDrawing({ service }: { service: Service }) {
  const pilot = service.slug === "ai-sdlc";
  return (
    <div className="draft" data-drawing={service.slug} aria-hidden="true">
      {service.slug !== "software-architecture" && (
        <svg viewBox="0 0 1500 880" preserveAspectRatio="xMidYMid slice" fill="none">
          {pilot ? (
            <g stroke="currentColor">
              {Array.from({ length: 29 }, (_, i) => (
                <path key={i} d={`M-50 ${815 + i*4} C420 ${570 + i*16} 470 1120 870 ${430 + i*3} S1200 ${-90 + i*27} 1630 ${160 + i*7}`}
                  strokeWidth={i === 14 ? 4 : 1.1} stroke={i === 14 ? "#c28208" : undefined} />
              ))}
              {[85, 155, 225, 295].map((r, i) => (
                <circle key={r} cx="1440" cy="655" r={r} strokeDasharray={i % 2 ? "2 6" : "none"} />
              ))}
              <path d="M1390 716h50v-88h50M1440 655v175" />
              <circle cx="1440" cy="655" r="7" fill="#dda617" />
            </g>
          ) : (
            <g stroke="currentColor">
              {Array.from({length:12}, (_,i) =>
                <path key={i} d={`M-40 ${700+i*13} C250 550 470 940 800 ${445+i*9} S1270 ${340+i*13} 1600 ${40+i*12}`} />)}
              <path pathLength="1" d="M-30 774 C250 550 470 940 800 490 S1270 400 1600 100" stroke="#c28208" strokeWidth="6" />
              {Array.from({length:6}, (_,i) => <circle key={i} cx="1110" cy="310" r={46+i*66} strokeDasharray="4 8"/>)}
            </g>
          )}
        </svg>
      )}
    </div>
  );
}
