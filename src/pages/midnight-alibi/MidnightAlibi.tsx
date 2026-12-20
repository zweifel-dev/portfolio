import React, { useRef, useState, useLayoutEffect } from "react";
import { suspects as portraits } from "@/lib/projects";
import Link from "@/components/PageLink";
import { alibi, images, notes, type GoToChapter } from "./case";
import { FlipCard } from "@/components/clever-fox/flip-card";
import { LetterReveal } from "@/components/clever-fox/letter-reveal";
import { RippleButton } from "@/components/clever-fox/ripple-button";
import { HoverButton } from "@/components/clever-fox/hover-button";
import { Popover } from "@/components/clever-fox/popover";
import { Accordion } from "@/components/clever-fox/accordion";
import { Lens } from "@/components/clever-fox/lens";
import { PhotoLightbox } from "@/components/clever-fox/photo-lightbox";
import { NumberTicker } from "@/components/clever-fox/number-ticker";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  RotateCcw,
  RefreshCw,
  BookOpen,
  LibraryBig,
  Monitor,
  Smartphone,
  Tablet,
  Cloud,
  Search,
  Layers,
  Check,
  Scale,
  Notebook,
  ShieldCheck,
  CircleHelp,
  Gamepad2,
} from "lucide-react";
import { Story, Wax, Clip, Pinboard, OpenBook } from "./Story";
import "./manor.css";
import "./story.css";
import "./book.css";
import "./mobile.css";

const roles = ["Niece of the victim", "The butler", "Lady’s companion"];
const lines = [
  "Arrived on the 6:40 from London.",
  "Twenty years of service. Holds every key but one.",
  "Plays the piano after dinner.",
];
const game = alibi.primaryAction.href;
const web = "https://midnight-alibi.web.app/";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function MenuLink({ href, icon: Icon, children }) {
  return (
    <a
      className="ma-menu-item"
      href={href}
      {...(href.startsWith("https:") && { target: "_blank", rel: "noopener noreferrer" })}
    >
      <Icon size={17} />
      {children}
      <ArrowUpRight size={15} />
    </a>
  );
}
function GetGame() {
  return (
    <Popover
      className="ma-get"
      label={
        <>
          {alibi.primaryAction.label} <ArrowRight size={18} />
        </>
      }
      heading="Get Midnight Alibi"
    >
      <MenuLink icon={Monitor} href={web}>
        Play in your browser
      </MenuLink>
      <MenuLink icon={Tablet} href="https://apps.apple.com/app/id6817921863">
        iPhone &amp; iPad
      </MenuLink>
      <MenuLink
        icon={Smartphone}
        href="https://play.google.com/store/apps/details?id=tech.zweifel.midnightalibi"
      >
        Android
      </MenuLink>
      <MenuLink icon={Gamepad2} href={game}>
        Visit the game site
      </MenuLink>
    </Popover>
  );
}
function Fan() {
  const [turned, setTurned] = useState(-1);
  return (
    <div className="ma-cast" role="group" aria-label="Suspect portraits">
      <div className="ma-fan">
        <Pinboard />
        {portraits.map((name, i) => (
          <div key={name} className={"ma-leaf ma-pic" + i} data-turned={turned === i}>
            <span className="thumb-tack" aria-hidden="true" />
            <FlipCard
              className="ma-polaroid"
              duration={570}
              flipped={turned === i}
              onFlippedChange={(on) => setTurned(on ? i : -1)}
              frontLabel={"Show " + name + "’s portrait"}
              backLabel={"Read " + name + "’s profile"}
              front={
                <div className="ma-front">
                  <img alt="" src={images.portraits[i]} draggable="false" />
                  <div>
                    {name}
                    <RefreshCw size={13} />
                  </div>
                </div>
              }
              back={
                <div className="ma-back">
                  <div className="ma-dossier">
                    <img src={images.faces[i]} alt="" />
                    <strong>{name}</strong>
                    <b>{roles[i]}</b>
                    <i />
                    <p>{lines[i]}</p>
                    <RefreshCw size={13} />
                  </div>
                </div>
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}
function Hero({ jump }: { jump: GoToChapter }) {
  return (
    <div className="ma-wrap ma-hero">
      <div className="ma-title">
        <div className="ma-eyebrow">
          <img src={alibi.art.image} alt="" width="29" height="29" />
          {alibi.category}
        </div>
        <h1 id="midnight-alibi-title" aria-label={alibi.name}>
          <LetterReveal unit="word" variant="blur" duration={710}>
            Midnight
          </LetterReveal>
          <br />
          <em>
            <LetterReveal variant="blur" unit="word" duration={720} delay={110}>
              Alibi
            </LetterReveal>
          </em>
        </h1>
        <p>A mystery in the library</p>
        <div className="ma-static">
          <a className="spot-action ma-get" href={game}>
            {alibi.primaryAction.label} <ArrowRight size={18} />
          </a>
          <a href={game + "#book"}>Find the book</a>
        </div>
        <div className="ma-actions">
          <GetGame />
          <RippleButton className="ma-secondary" emphasis="quiet" onClick={() => jump(1)}>
            Try a case <ArrowDown size={16} />
          </RippleButton>
        </div>
      </div>
      <Fan />
      <button className="ma-begin" type="button" onClick={() => jump(1)}>
        <span className="scroll-tell" aria-hidden="true" />
        Scroll to investigate <ArrowDown size={14} />
      </button>
    </div>
  );
}
function Watch() {
  return (
    <svg aria-hidden="true" className="ma-watch" viewBox="0 0 110 110" fill="none" stroke="currentColor">
      <circle cx="55" cy="55" r="53" strokeWidth=".7" />
      <circle cx="55" cy="55" r="49.4" strokeWidth="1.3" />
      <circle cx="55" cy="55" r="33.5" strokeWidth=".5" />
      <circle cx="55" cy="55" r="29.5" strokeWidth=".45" strokeDasharray="1 2.09" />
      {Array.from({ length: 60 }, (_, i) => (
        <path
          key={i}
          transform={"rotate(" + i * 6 + " 55 55)"}
          d={i % 5 ? "M55 7.3v2" : "M55 6v5"}
          strokeWidth={i % 5 ? 0.55 : 1.2}
        />
      ))}
      {["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].map((s, i) => (
        <text
          x="55"
          y="19"
          fontSize="9"
          textAnchor="middle"
          transform={"rotate(" + i * 30 + " 55 55)"}
          fill="currentColor"
          stroke="none"
          key={s}
        >
          {s}
        </text>
      ))}
      <path d="M55 63V25 M62 55H32" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M55 24l-2.1 10 2.1 9 2.1-9zM31 55l10-3 7 3-7 3z" fill="currentColor" stroke="none" />
      <path className="ma-second" d="M55 64V24" strokeWidth=".8" stroke="#e7986f" />
      <circle cx="55" cy="55" r="3.2" fill="#231d20" />
      <circle cx="55" cy="55" r=".9" fill="currentColor" />
    </svg>
  );
}
function Crossfade({
  active,
  items,
  className = "",
}: {
  active: number;
  items: React.ReactNode[];
  className?: string;
}) {
  return (
    <div className={"ma-swap " + className}>
      {items.map((el, i) => (
        <div key={i} aria-hidden={i !== active} {...(i !== active && { inert: "" })}>
          {el}
        </div>
      ))}
    </div>
  );
}
function Challenge({ step, setStep }: { step: number; setStep: (step: number) => void }) {
  const [miss, setMiss] = useState(-1);
  const stage = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLButtonElement>(null),
    reset = useRef<HTMLButtonElement>(null);
  const active = step === 1 || step === 2,
    solved = step === 3;
  const focusNext = useRef(false);
  useLayoutEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    const target = solved
      ? reset.current
      : active
        ? stage.current.querySelector<HTMLButtonElement>("button:not(:disabled)")
        : start.current;
    target?.focus({ preventScroll: true });
  }, [step, active, solved]);

  function go(n: number) {
    setMiss(-1);
    setStep(n);
  }
  function choose(i: number, e: React.MouseEvent<HTMLButtonElement>) {
    if (!active) return;
    if (i === (step === 1 ? 1 : 0)) {
      focusNext.current = e.detail === 0;
      go(step + 1);
    } else {
      setMiss(i);
      if (!reduced())
        e.currentTarget.animate(
          [
            { transform: "translateX(0)" },
            { transform: "translateX(-4px)" },
            { transform: "translateX(3px)" },
            { transform: "translateX(0)" },
          ],
          { duration: 310, easing: "ease-out" },
        );
    }
  }
  return (
    <section className="ma-wrap ma-row ma-play" id="midnight-alibi-demo" aria-label="The nine o’clock alibi">
      <div className="ma-intro">
        <div className="timepiece">
          <Watch />
        </div>
        <span className="type-head">Case file &nbsp; / &nbsp; 09</span>
        <h2>
          The nine o’clock
          <br />
          <em>alibi</em>
        </h2>
        <p>Read the testimony. Rule out two suspects.</p>
      </div>
      <div className="ma-case" data-solved={solved}>
        <span className="tab-label">Evidence</span>
        <Clip />
        <i className="ma-engraved" aria-hidden="true" />
        <div className="file-front" aria-hidden="true">
          <div>Confidential</div>
          <Wax />
        </div>
        <div className="ma-eyebrow">
          <span />
          Library · 9 pm
          <span />
        </div>
        <div aria-live="polite" aria-atomic="true">
          <Crossfade className="ma-clue" active={step} items={notes} />
        </div>
        <div className="ma-choices" ref={stage}>
          {portraits.map((name, i) => {
            const clear = i === 1 ? step >= 2 : i === 0 && solved;
            const found = solved && i === 2;
            return (
              <RippleButton
                className="ma-person"
                key={name}
                emphasis="quiet"
                disabled={!active || clear}
                aria-label={
                  clear
                    ? name + " ruled out"
                    : found
                      ? name + " was in the library"
                      : active
                        ? "Rule out " + name
                        : name
                }
                data-cleared={clear}
                data-found={found}
                onClick={(e) => choose(i, e)}
              >
                <span className="ma-file">
                  <span className="ma-face">
                    <img src={images.faces[i]} alt="" draggable="false" />
                    <i aria-hidden="true">Cleared</i>
                    <b>
                      <Check size={15} />
                    </b>
                  </span>
                  <span className="ma-name">{name}</span>
                </span>
              </RippleButton>
            );
          })}
        </div>
        <Crossfade
          className="ma-answer"
          active={solved ? 2 : active ? 1 : 0}
          items={[
            <RippleButton
              ref={start}
              className="ma-reveal"
              onClick={(e) => {
                focusNext.current = e.detail === 0;
                go(1);
              }}
            >
              <Search size={17} /> Reveal a clue
            </RippleButton>,
            <div role="status" className="ma-hint">
              <span key={miss + ":" + step}>
                {miss >= 0
                  ? "No alibi for " + portraits[miss] + " yet. Try again."
                  : "Choose who to rule out."}
              </span>
            </div>,
            <div className="ma-done">
              <RippleButton
                ref={reset}
                className="ma-restart"
                emphasis="quiet"
                aria-label="Restart case"
                onClick={(e) => {
                  focusNext.current = e.detail === 0;
                  go(0);
                }}
              >
                <RotateCcw size={18} />
              </RippleButton>
              <a className="ma-gold" href={web} target="_blank" rel="noopener noreferrer">
                Play today’s case <ArrowUpRight size={15} />
              </a>
            </div>,
          ]}
        />
      </div>
    </section>
  );
}
function Book({ turn, step, jump }: { turn: number; step: number; jump: GoToChapter }) {
  const shell = useRef<HTMLDivElement>(null);
  function toggle(e: React.MouseEvent) {
    if (
      e.target instanceof Element &&
      e.target.closest(".fox-lens__stage") &&
      shell.current.querySelector('[data-visible="false"]')
    )
      shell.current.querySelector<HTMLButtonElement>(".fox-lens__bar button")?.click();
  }
  return (
    <section
      className="ma-wrap ma-row ma-book"
      aria-label="Midnight Alibi in print"
      id="midnight-alibi-feature"
      style={{ "--opening": turn, "--fold-out": 1 - turn } as React.CSSProperties}
      data-spread={turn > 0.45}
    >
      <div className="notations" aria-hidden={turn <= 0.45} {...(turn <= 0.45 && { inert: "" })}>
        <div className="ma-eyebrow">Sample case notes</div>
        <h2>On the record</h2>
        <p>
          {step === 3
            ? "Case closed. Your deductions are penciled in."
            : "Solve the case to fill in your deductions."}
        </p>
        <div className="book-links">
          <RippleButton className="ma-reveal" onClick={() => jump(step === 3 ? 2 : 1)}>
            {step === 3 ? "Close the book" : "Return to the case"}
          </RippleButton>
          <button className="ma-follow" onClick={() => jump(4)}>
            Inside the game <ArrowRight size={16} />
          </button>
        </div>
      </div>
      <div ref={shell} className="ma-still" onClick={toggle}>
        <OpenBook step={step} turn={turn}>
          <Lens
            defaultVisible={false}
            src={images.book}
            zoom={2}
            alt="Midnight Alibi puzzle book cover"
            diameter={128}
            distortion={0.07}
            className="ma-volume"
          />
        </OpenBook>
      </div>
      <div className="ma-text" aria-hidden={turn > 0.45} {...(turn > 0.45 && { inert: "" })}>
        <div className="ma-eyebrow">
          <BookOpen size={18} />
          Paperback &amp; hardcover
        </div>
        <h2>
          <NumberTicker value={80} duration={720} variant="subtle" /> cases <em>on paper</em>
        </h2>
        <p>Twenty puzzles per level, with solutions in the back.</p>
        <div className="book-links">
          <RippleButton className="ma-reveal" onClick={() => jump(3)}>
            <BookOpen size={16} />
            Open sample
          </RippleButton>
          <Popover
            className="ma-find"
            label={
              <>
                Find the book <ArrowRight size={17} />
              </>
            }
            heading="Find the book"
          >
            <MenuLink href="https://www.amazon.com/dp/B0HNVG8RDL" icon={BookOpen}>
              Amazon
            </MenuLink>
            <MenuLink
              href="https://www.barnesandnoble.com/w/midnight-alibi-brandon-zweifel/1151816600"
              icon={BookOpen}
            >
              Barnes &amp; Noble
            </MenuLink>
            <MenuLink href={game + "#book"} icon={LibraryBig}>
              All print editions
            </MenuLink>
          </Popover>
        </div>
      </div>
    </section>
  );
}
const details = [
  ["Case difficulty", Layers, "methods", "Methods for solving a case"],
  ["Where to play", Monitor, "board", "A case in progress on the board"],
  ["Saved progress", Cloud, "profile-record", "A player’s record"],
  ["Cases from the book", BookOpen, "casebook", "The casebook in the app"],
] as const;
function Game() {
  const [topic, setTopic] = useState(0);
  const [shown, show] = useState(0);
  return (
    <section className="ma-wrap ma-row ma-game" aria-label="Inside the game" id="midnight-alibi-about">
      <div className="ma-topics">
        <div className="ma-eyebrow">{alibi.platforms.join(" · ")}</div>
        <h2>Inside the game</h2>
        <Accordion
          open={topic < 0 ? [] : [topic]}
          onOpenChange={(ids) => {
            setTopic(ids[0] ?? -1);
            if (ids.length) show(ids[0]);
          }}
          items={details.map(([label, Icon], i) => ({
            id: i,
            question: (
              <>
                <Icon size={17} />
                {label}
              </>
            ),
            answer: alibi.built[i],
          }))}
        />
      </div>
      <div className="ma-evidence">
        <div className="ma-phone">
          <Crossfade
            active={shown}
            items={details.map(([, , screen, alt]) => (
              <PhotoLightbox
                key={screen}
                src={"/midnight-alibi/assets/screens/" + screen + ".webp"}
                alt={alt}
              />
            ))}
          />
        </div>
      </div>
    </section>
  );
}
function Support() {
  const [open, setOpen] = useState(false);
  return (
    <aside className="ma-wrap ma-base" aria-label="Midnight Alibi support">
      <div className="ma-assist">
        <div>
          <span className="ma-eyebrow">Midnight Alibi</span>
          <HoverButton
            indicator="chevron"
            aria-expanded={open}
            aria-controls="ma-help"
            onClick={() => setOpen(!open)}
          >
            Help &amp; privacy
          </HoverButton>
        </div>
        <Link className="ma-support" to="/support#midnight-alibi">
          Product support <ArrowUpRight size={15} />
        </Link>
      </div>
      <div id="ma-help" className="ma-help" aria-hidden={!open} {...(!open && { inert: "" })}>
        <div>
          <div>
            <MenuLink icon={CircleHelp} href={alibi.support.help}>
              How to play
            </MenuLink>
            <MenuLink icon={ShieldCheck} href={alibi.support.privacy}>
              Privacy policy
            </MenuLink>
            <MenuLink icon={Scale} href={alibi.support.terms}>
              Terms of service
            </MenuLink>
            <MenuLink icon={Notebook} href={alibi.support.deleteData}>
              Delete your data
            </MenuLink>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default function MidnightAlibi() {
  const [step, setStep] = useState(0);
  const seek = useRef<GoToChapter>(null);
  const jump: GoToChapter = (index) => seek.current?.(index);
  return (
    <article
      data-product="ma"
      data-tone="ma"
      data-label={alibi.name}
      id={alibi.slug}
      aria-labelledby="midnight-alibi-title"
    >
      <div id="ma-manor">
        <div className="ma-shell" data-fox-theme="alibi">
          <Story
            seek={seek}
            intro={<Hero jump={jump} />}
            demo={<Challenge step={step} setStep={setStep} />}
            print={(turn) => <Book turn={turn} step={step} jump={jump} />}
            game={<Game />}
          />
          <Support />
        </div>
      </div>
    </article>
  );
}
