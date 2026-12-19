import { useRef, useState, type CSSProperties } from "react";
import { Box, Check, CodeXml, X } from "lucide-react";
import { useInView } from "motion/react";
import { foxDeliveryArt } from "@/lib/projects";

const sizes = "(max-width: 639px) calc(100vw - 2rem), (max-width: 850px) calc(100vw - 3rem), 65vw";

// Coordinates follow the particle rows in the 1774 × 887 artwork.
// Start and distance are in the same units so streams meet at the joints.
type Current = {
  d: string;
  start: number;
  distance: number;
  tone: "ember" | "mint" | "ivory";
};

const delivery = [
  { d: "M24 263 Q49 318 123 324", start: 0, distance: 120,
    x: 123, y: 324, tone: "ivory", Icon: CodeXml },
  { d: "M123 324 C196 321 197 264 355 238", start: 160, distance: 250,
    x: 355, y: 238, tone: "ember", Icon: X },
  { d: "M123 324 Q134 408 212 388 C321 367 325 252 455 286 C547 307 532 379 667 366 Q721 361 677 478",
    start: 185, distance: 745, x: 677, y: 478, tone: "mint", Icon: Check },
  { d: "M677 478 C672 710 695 530 845 522 C957 519 1036 646 1138 526 Q1170 488 1219 559",
    start: 970, distance: 725, x: 1219, y: 559, tone: "mint", Icon: Box },
] as const;

// Several strands travel at once, from tail and hind paws through the spine,
// then into the ears, muzzle and out through both forepaws.
const currents: Current[] = [
  { d: "M47 300 C175 338 188 58 451 110 C639 148 583 338 838 327",
    start: 0, distance: 955, tone: "ember" },
  { d: "M118 304 C223 269 202 186 295 193 C440 188 474 32 672 263 Q723 311 826 326",
    start: 135, distance: 800, tone: "ivory" },
  { d: "M186 785 C315 698 279 605 409 592 S604 481 677 478",
    start: 310, distance: 605, tone: "ember" },
  { d: "M299 833 C428 736 393 645 554 638 C813 636 660 373 835 327",
    start: 270, distance: 820, tone: "ivory" },
  { d: "M677 478 C827 504 765 368 958 391 S1059 299 1165 367 Q1249 420 1329 450",
    start: 920, distance: 710, tone: "ember" },
  { d: "M834 327 C924 314 950 447 1064 342 C1184 242 1226 448 1343 465",
    start: 965, distance: 590, tone: "ember" },
  { d: "M837 327 C1055 394 1115 256 1264 239 C1447 196 1360 143 1448 32",
    start: 1055, distance: 720, tone: "ember" },
  { d: "M1122 313 C1272 248 1265 351 1400 267 Q1535 188 1578 236 Q1593 272 1666 326",
    start: 1335, distance: 590, tone: "ivory" },
  { d: "M1322 484 Q1400 280 1552 348 L1651 352",
    start: 1570, distance: 410, tone: "mint" },
  { d: "M1219 559 C1375 679 1415 424 1621 633",
    start: 1725, distance: 450, tone: "mint" },
  { d: "M1343 501 C1510 473 1554 390 1726 550",
    start: 1585, distance: 420, tone: "ember" },
];

function Stream({ current, primary = false }: { current: Current; primary?: boolean }) {
  const { d, start, distance, tone } = current;
  const path = { d, pathLength: distance };
  return (
    <g data-trail={tone} style={{ "--start": start, "--distance": distance } as CSSProperties}>
      <path {...path} strokeWidth={primary ? 39 : 28} strokeDasharray="0 2000" opacity=".5" />
      <path {...path} className="trail-spark" strokeWidth={primary ? 20 : 14} strokeDasharray="0 2000" stroke="#fffef4" />
      <path {...path} className="trail-dots" strokeWidth={primary ? 12 : 9}
        strokeDasharray="0 31 0 24 0 21 0 19 0 19 0 18 0 13 0 2000" />
    </g>
  );
}

function DotTrail({ visible }: { visible: boolean }) {
  return (
    <svg aria-hidden="true" data-active={visible} viewBox="0 0 1774 887" fill="none" stroke="currentColor" strokeLinecap="round">
      {visible && (
        <g className="fox-motion">
          {currents.map(current => <Stream key={current.d} current={current} />)}
          {delivery.map(current => <Stream key={current.d} current={current} primary />)}
        </g>
      )}
      {delivery.map(({ x, y, tone, Icon, start, distance }) => (
        <g key={x} data-trail={tone} transform={`translate(${x} ${y})`}
          style={{ "--arrival": start + distance } as CSSProperties}>
          <circle className="trail-ring" r="47" strokeWidth="8" />
          <g className="trail-mark">
            <circle r="45" fill="#0e171a" fillOpacity=".94" strokeWidth="4" />
            <Icon x="-28" y="-28" size={56} strokeWidth={2.5} />
          </g>
        </g>
      ))}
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
      <picture>
        <source type="image/avif" sizes={sizes} srcSet={`${foxDeliveryArt.smallAvif} 720w, ${foxDeliveryArt.largeAvif} 1600w`} />
        <img src={foxDeliveryArt.large} srcSet={`${foxDeliveryArt.small} 720w, ${foxDeliveryArt.large} 1600w`}
          sizes={sizes} width="1600" height="800" onLoad={() => setLoaded(true)}
          alt="A leaping fox made of flowing dots. From the code symbol, one stream ends at a failed check. Another continues through a passing check to release." />
      </picture>
      {loaded && <DotTrail visible={visible} />}
    </div>
  );
}
