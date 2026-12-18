import { useState } from "react";
import { ArrowUpRight, Check, ChevronsLeftRight, RotateCcw } from "lucide-react";
import { suspects } from "@/lib/projects";

const clues = [
  { name: "Basil", text: "Basil was out in the garden." },
  { name: "Ada", text: "Ada was reading in the study." },
];

// A short, self-contained example. The daily case stays in the game.
export function AlibiPreview() {
  const [step, advance] = useState(-1);
  const [miss, setMiss] = useState("");
  const solved = step === clues.length;
  const clue = step < 0 ? "Who was in the library at nine?" : solved ? "That leaves Clara in the library." : clues[step].text;
  function eliminate(name: string) {
    if (clues[step].name === name) {
      advance(step + 1);
      setMiss("");
    } else {
      setMiss(name);
    }
  }

  return (
    <div className="case-preview" data-product="ma">
      <div className="case-room">
        <span>Library · 9 pm</span>
        <p className="panel-in" aria-live="polite" key={step}>{clue}</p>
      </div>
      <div className="case-people">
        {suspects.map(name => {
          const cleared = clues.some((item, i) => item.name === name && i < step);
          return (
            <button type="button" key={name} disabled={step < 0 || solved || cleared}
              aria-label={cleared ? `${name} ruled out` : step < 0 || solved ? name : `Rule out ${name}`}
              data-cleared={cleared} data-solved={solved && !cleared} onClick={() => eliminate(name)}>
              <img loading="lazy" alt="" width="84" height="84" src={`/midnight-alibi/assets/suspects/${name.toLowerCase()}.webp`} />
              <span>{cleared && <Check size={15} />}{name}</span>
            </button>
          );
        })}
      </div>
      <div className="case-action">
        {step < 0 ? <button type="button" onClick={() => advance(0)}>Reveal a clue</button> : solved ? (
          <>
            <button type="button" onClick={() => advance(-1)} aria-label="Restart case"><RotateCcw size={18} /></button>
            <a href="https://midnight-alibi.web.app/" target="_blank" rel="noopener noreferrer">Play today’s case <ArrowUpRight size={16} /></a>
          </>
        ) : <span role="status">{miss ? `No alibi for ${miss} yet. Try again.` : "Choose who to rule out."}</span>}
      </div>
    </div>
  );
}

export function RoomPreview() {
  const [split, setSplit] = useState(50);
  const [drag, setDrag] = useState(false);
  return (
    <div className="room-preview" data-product="vd">
      <div className="room-frame" data-drag={drag} style={{ "--split": `${split}%` } as React.CSSProperties}>
        <div><img loading="lazy" src="/brand/kitchen.webp" alt="Kitchen and laundry in 3D" draggable={false} /></div>
        <div><img loading="lazy" src="/brand/plan.webp" alt="Kitchen and laundry floor plan" draggable={false} /></div>
        <span aria-hidden="true"><ChevronsLeftRight size={24} /></span>
        <input type="range" min="0" max="100" value={split}
          aria-label="Compare kitchen views" aria-valuetext={`${split}% plan, ${100 - split}% 3D`}
          onPointerDown={() => setDrag(true)} onPointerUp={() => setDrag(false)} onPointerCancel={() => setDrag(false)} onLostPointerCapture={() => setDrag(false)}
          onChange={e => setSplit(e.target.valueAsNumber)} />
      </div>
      <div className="room-controls">
        <button type="button" aria-pressed={split === 100} onClick={() => setSplit(100)}>2D plan</button>
        <button type="button" aria-pressed={split > 0 && split < 100} onClick={() => setSplit(50)}>Compare</button>
        <button type="button" aria-pressed={!split} onClick={() => setSplit(0)}>3D view</button>
      </div>
    </div>
  );
}
