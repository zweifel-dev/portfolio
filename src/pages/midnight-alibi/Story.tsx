import React, { useRef } from "react";
import { suspects } from "@/lib/projects";
import { images, notes, type GoToChapter } from "./case";
import { useStoryScroll } from "./useStoryScroll";
import { PhysicalStory } from "@/components/clever-fox/physical-story";
import { PaperDesk } from "@/components/clever-fox/paper-desk";
import { PopUpBook } from "@/components/clever-fox/pop-up-book";
import { ease } from "@/components/clever-fox/_shared/workSurface.js";
import { ArrowDown, ChevronLeft, ChevronRight } from "lucide-react";

const names = ["The manor", "The case", "The book", "The pages", "The game"];
const Weather = React.memo(function Weather() {
  return (
    <div aria-hidden="true" className="noir-weather">
      <div className="mist" />
      {Array.from({ length: 58 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 71.453) % 121) - 3 + "%",
            top: ((i * 31.97) % 118) - 12 + "%",
            animationDuration: 1.36 + (i % 11) * 0.145 + "s",
            animationDelay: i * -1.29 + "s",
            height: 8 + (i % 5) * 3 + "px",
          }}
        />
      ))}
    </div>
  );
});
export function Pinboard() {
  return (
    <div className="thread" aria-hidden="true">
      <svg viewBox="0 0 500 275" preserveAspectRatio="none">
        <path
          d="M92 61 Q143 30 250 24 Q352 26 411 68"
          stroke="#140a07"
          strokeWidth="4.5"
          transform="translate(0,4)"
          opacity=".36"
        />
        <path d="M92 61 Q143 30 250 24 Q352 26 411 68" stroke="#7f1914" strokeWidth="3.1" />
        <path
          d="M92 61 Q143 30 250 24 Q352 26 411 68"
          stroke="#e77752"
          strokeWidth=".85"
          transform="translate(0,-1)"
          opacity=".8"
        />
      </svg>
    </div>
  );
}
export function Clip() {
  return (
    <svg
      className="real-clip"
      viewBox="0 0 22 63"
      aria-hidden="true"
      fill="none"
      strokeWidth="2.6"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id="clip-ink">
          <stop stopColor="#805633" />
          <stop offset=".16" stopColor="#f1d098" />
          <stop offset=".65" stopColor="#a88b59" />
          <stop offset="1" stopColor="#f2d498" />
        </linearGradient>
      </defs>
      <path
        stroke="url(#clip-ink)"
        d="M19 18V11 C19 -1 3 -1 3 11 V52 C3 62 16 62 16 52 V24 C16 17 8 17 8 24V47"
      />
    </svg>
  );
}
function Key() {
  return (
    <svg viewBox="-5 0 280 105" fill="none" className="estate-key" aria-hidden="true">
      <defs>
        <linearGradient id="brass" x2="0" y2="1">
          <stop stopColor="#624124" />
          <stop offset=".16" stopColor="#bb8f51" />
          <stop offset=".29" stopColor="#f8dea0" />
          <stop offset=".58" stopColor="#a1783d" />
          <stop offset=".8" stopColor="#684124" />
          <stop offset="1" stopColor="#d0ad65" />
        </linearGradient>
      </defs>
      <g fill="url(#brass)" stroke="#3b2315" strokeWidth="1">
        <path d="M185 49h60v40h-12V73h-9v12h-11v-8h-8v14h-11V67h-9z" />
        <rect x="63" y="43" width="198" height="15" rx="6" />
        {[77, 84, 93, 174, 184, 244, 252].map((x, i) => (
          <rect key={x} x={x} width={i % 2 ? 8 : 5} y={i % 2 ? 37 : 39} height={i % 2 ? 27 : 23} rx="3" />
        ))}
      </g>
      <g stroke="url(#brass)" strokeWidth="8">
        <path d="M81 50 Q66 44 67 29 C68 7 39 5 34 23 C-6 9 -6 89 34 77 C39 96 68 93 67 71 Q66 56 81 50Z" />
        <path d="M26 50Q40 46 44 33Q47 47 59 50Q47 54 44 67Q40 54 26 50Z" strokeWidth="5" />
      </g>
    </svg>
  );
}
export function Wax() {
  return (
    <div className="wax" aria-hidden="true">
      <svg viewBox="0 0 70 70" fill="none">
        <circle cx="35" cy="35" r="28" />
        <circle cx="35" cy="35" r="24" strokeDasharray="1 3.1" />
        <path
          d="M21 36h8l6-11 6 11h8M25 38v8h20v-8M32 46v-7a3 3 0 016 0v7M29 30v-6h-4v9M35 20v-4M17 35h-3M55 35h-3"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
const Ledger = React.memo(function Ledger({ step }: { step: number }) {
  return (
    <div className="inside-book">
      <div className="sheet-a">
        <div className="leaf-label">Field notes</div>
        <img src={images.library} alt="The library" />
        <h3>The nine o’clock alibi</h3>
        <p>{notes[0]}</p>
        <div className="page-foot">I</div>
      </div>
      <div className="sheet-b">
        <div className="leaf-label">Testimony</div>
        <p>{notes[1]}</p>
        <p>{notes[2]}</p>
        <div className="ledger-grid">
          <div>9 pm</div>
          <div>Study</div>
          <div>Garden</div>
          <div>Library</div>
          {suspects.map((name, i) => (
            <React.Fragment key={name}>
              <div>{name}</div>
              {[0, 1, 2].map((j) => (
                <div key={j} className="pencil-mark">
                  {step >= [3, 2, 3][i] ? (i === j ? "✓" : "×") : ""}
                </div>
              ))}
            </React.Fragment>
          ))}
        </div>
        <div className="page-foot">II</div>
      </div>
    </div>
  );
});
export function OpenBook({
  turn,
  step,
  children,
}: {
  turn: number;
  step: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className="prop"
      style={
        {
          "--hinge": -179.7 * turn + "deg",
          "--shade": Math.sin(turn * Math.PI),
          "--turn": turn,
        } as React.CSSProperties
      }
    >
      <PopUpBook
        effect="storybook"
        mode="scroll"
        inline
        rendering="overlay"
        word="Midnight Alibi"
        progress={turn}
        className="fold-book"
      >
        <Ledger step={step} />
      </PopUpBook>
      <div className="bound-cover" aria-hidden={turn > 0.05} {...(turn > 0.05 && { inert: "" })}>
        {children}
      </div>
      <div className="page-tab" aria-hidden="true" />
    </div>
  );
}
function Desk({ children, lift }: { children: React.ReactNode; lift: number }) {
  return (
    <PaperDesk
      className="case-desk"
      inline
      mode="scroll"
      progress={lift}
      rendering="overlay"
      effect="investigation"
      word="Library"
    >
      {children}
    </PaperDesk>
  );
}
function Chapter({ index, p, children }: { index: number; p: number; children: React.ReactNode }) {
  const inside = index === 3 ? 4 : index;
  const local = p - inside;
  const arrive = index === 0 ? 1 : ease(-0.53, -0.085, local);
  const exit = ease(0.05, 0.82, index === 2 ? p - 3 : local);
  const away = 1 - arrive;
  const style = {
    "--in": arrive,
    "--out": exit,
    "--off": away,
    "--dry": 1 - exit,
  };
  const body = (
    <div className={"story-view view-" + index} style={style as React.CSSProperties}>
      <div className="setting" aria-hidden="true">
        <div
          className="estate"
          style={{ backgroundImage: "url(" + (index === 0 ? images.manor : images.library) + ")" }}
        />
        {index > 0 && (
          <>
            <div className="wood" />
            <div className="blinds" />
            <div className="velvet" />
          </>
        )}
        {index === 0 && <Weather />}
        <div className="fibres" />
      </div>
      {index === 2 && (
        <>
          <Key />
          <div className="pen">
            <i />
          </div>
        </>
      )}
      <div className="action-plane">{children}</div>
    </div>
  );
  return index === 1 ? <Desk lift={arrive}>{body}</Desk> : body;
}
function Rail({ p, jump }: { p: number; jump: GoToChapter }) {
  const current = Math.round(p);
  return (
    <nav className="story-rail" aria-label="Story chapters">
      <div className="rail-track">
        <div style={{ width: p * 25 + "%" }} />
      </div>
      <div className="rail-pages">
        {names.map((name, i) => (
          <button
            key={name}
            aria-label={name}
            type="button"
            onClick={() => jump(i)}
            aria-current={current === i ? "step" : undefined}
          >
            <i>{["I", "II", "III", "IV", "V"][i]}</i>
            <span>{name}</span>
          </button>
        ))}
      </div>
      <div className="turners">
        <button
          type="button"
          aria-label="Previous chapter"
          disabled={current === 0}
          onClick={() => jump(current - 1)}
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          aria-label={current === 4 ? "Help & privacy" : "Next chapter"}
          onClick={() => jump(current + 1)}
        >
          {current === 4 ? <ArrowDown size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>
    </nav>
  );
}
interface StoryProps {
  intro: React.ReactNode;
  demo: React.ReactNode;
  print: (turn: number) => React.ReactNode;
  game: React.ReactNode;
  seek: React.MutableRefObject<GoToChapter>;
}

export function Story({ intro, demo, print, game, seek }: StoryProps) {
  const track = useRef<HTMLDivElement>(null);
  const p = useStoryScroll(track, seek);
  // Five stops share four persistent scenes. Stops III–IV open the same book,
  // leaving its lens and both pages mounted throughout the turn.
  const clock = p < 2 ? p + 0.6 : p < 3 ? 2.6 + 0.22 * (p - 2) : 2.82 + 0.78 * (p - 3);
  const turn = ease(2.1, 2.91, p);
  return (
    <div
      className="story-track"
      ref={track}
      role="region"
      aria-label="Midnight Alibi story"
      aria-busy={Math.abs(p - Math.round(p)) > 0.002}
    >
      <div className="story-pin">
        <PhysicalStory
          progress={clock / 4}
          blend={80}
          className="noir-sequence"
          showChapters={false}
          rendering="overlay"
        >
          <Chapter index={0} p={p}>
            {intro}
          </Chapter>
          <Chapter index={1} p={p}>
            {demo}
          </Chapter>
          <Chapter index={2} p={p}>
            {print(turn)}
          </Chapter>
          <Chapter index={3} p={p}>
            {game}
          </Chapter>
        </PhysicalStory>
        <Rail p={p} jump={(index) => seek.current?.(index)} />
      </div>
    </div>
  );
}
