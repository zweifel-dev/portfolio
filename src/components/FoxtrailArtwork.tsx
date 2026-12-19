import { useRef, useState, type CSSProperties } from "react";
import { useInView } from "motion/react";
import { foxDeliveryArt } from "@/lib/projects";

// Follow the dots in the 1774 × 887 illustration. Distance sets travel time
// so the stream moves at the same speed on both sides of the fork.
const trails = [
  { d: "M462 48 C337 15 168 149 94 240 Q54 296 133 342",
    start: 0, distance: 560, node: [190, 354, 53], tone: "ember" },
  { d: "M221 411 C323 462 374 357 461 354",
    start: 600, distance: 260, node: [509, 353, 42], tone: "ember" },
  { d: "M221 415 C266 504 376 551 515 550",
    start: 660, distance: 340, node: [568, 549, 45], tone: "mint" },
  { d: "M622 556 C702 568 796 683 953 712 C1113 751 1220 684 1340 632",
    start: 1040, distance: 780, node: [1402, 616, 54], tone: "mint" },
];

function DotTrail() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1774 887" fill="none" strokeLinecap="round">
      {trails.map(({ d, start, distance, node: [x, y, r], tone }) => {
        const path = { d, pathLength: distance };
        const timing = { "--start": start, "--distance": distance } as CSSProperties;
        return (
          <g key={d} data-trail={tone} style={timing}>
            {start > 0 && <path {...path} className="trail-ahead" strokeWidth="22" strokeDasharray="1000 2000" />}
            <path {...path} strokeWidth="38" strokeDasharray="0 2000" stroke="currentColor" opacity=".5" />
            <path {...path} strokeWidth="21" strokeDasharray="0 2000" stroke="#fffef4" />
            <g className="trail-dots" stroke="currentColor">
              <path {...path} strokeWidth="13" strokeDasharray="0 36 0 28 0 25 0 23 0 22 0 2000" />
              <path {...path} strokeWidth="6" strokeDasharray="0 21 0 9 0 34 0 16 0 23 0 14 0 28 0 2000" transform="translate(0 -15)" />
              <path {...path} strokeWidth="5" strokeDasharray="0 14 0 29 0 22 0 13 0 27 0 8 0 16 0 2000" transform="translate(0 14)" />
            </g>
            <circle cx={x} cy={y} r={r} stroke="currentColor" strokeWidth="9" />
          </g>
        );
      })}
    </svg>
  );
}

export default function FoxtrailArtwork() {
  const figure = useRef<HTMLDivElement>(null);
  const visible = useInView(figure, { amount: .6 });
  const [loaded, setLoaded] = useState(false);

  function followTrail() {
    const flow = figure.current?.querySelector("svg")?.getAnimations({ subtree: true });
    if (flow?.every(animation => animation.playState === "finished")) {
      flow.forEach(animation => animation.play());
    }
  }

  return (
    <div className="foxtrail-art" ref={figure} onPointerEnter={followTrail}>
      <img src={foxDeliveryArt.large} srcSet={`${foxDeliveryArt.small} 720w, ${foxDeliveryArt.large} 1600w`}
        sizes="(max-width: 639px) calc(100vw - 2rem), (max-width: 850px) calc(100vw - 3rem), 65vw" width="1600" height="800" onLoad={() => setLoaded(true)}
        alt="An orange fox made of glowing facets. Dots in its tail split at the code symbol. Amber dots lead to a failed check. Teal dots continue through a passing check to release." />
      {visible && loaded && <DotTrail />}
    </div>
  );
}
