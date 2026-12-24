import { useState } from "react";
import { RangeSlider } from "./clever-fox/range-slider";
import { RippleButton } from "./clever-fox/ripple-button";
import "./ripple-preview.css";

// The free RippleButton with its `duration` prop on a slider, and the code that gives the same result.
export default function RipplePreview() {
  const [duration, setDuration] = useState(760);
  return (
    <div className="ripple-preview" data-product="cf">
      <div className="ripple-stage">
        <RippleButton size="lg" duration={duration}>Send a pulse</RippleButton>
      </div>
      <RangeSlider label="Wave time" min={300} max={1800} step={20} unit=" ms" value={duration}
        onChange={(event: React.ChangeEvent<HTMLInputElement>) => setDuration(event.currentTarget.valueAsNumber)} />
      <code>
        {"<RippleButton duration={"}<b>{duration}</b>{"}>"}
        <span>Send a pulse</span>
        {"</RippleButton>"}
      </code>
    </div>
  );
}
