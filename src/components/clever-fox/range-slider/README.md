# RangeSlider

## Run in your app

Use this in `src/App.jsx` with React and React DOM. The local entry loads the component styles and design tokens.

```jsx
import Example from './components/clever-fox/range-slider/example.jsx'

export default function App() {
  return <Example />
}
```

## Customize

Open [example.jsx](./example.jsx) to edit the props and sample content. To use just the component in `src/App.jsx`, import its named export.

```jsx
import { RangeSlider } from './components/clever-fox/range-slider/index.js'
```

The reference snippets below use paths relative to this folder. Supply your own values for application data, handlers and asset paths. Keep accessible names and visible focus indicators when changing the design. Check the result with a keyboard and reduced motion enabled.

Set a single numeric value on a graduated track. The grip narrows to a single line on press. As the thumb moves, the nearby ticks rise to show the current position. The thumb and readout always follow the selected value immediately, including during a quick reversal.

## Usage

```jsx
import { RangeSlider } from './index.js'

export function Monitor() {
  return <RangeSlider name="level" label="Output level"
    defaultValue={70} unit="%" step={5} />
}
```

## Props

| Prop | Behavior |
| --- | --- |
| `elastic` | Let the scale stretch beyond either endpoint without moving the hit area or exceeding the native limits. Defaults to false. |
| `label` | Visible label. Supply this or an accessible name. |
| `min`, `max` | Finite numeric bounds, default 0 and 100. |
| `step` | Positive increment from the minimum, default 1. Use `"any"` for continuous movement. |
| `defaultValue` | Initial number for uncontrolled use, defaults to the minimum. Form reset restores this value. |
| `value`, `onChange(event)` | For controlled use, set the next value from `event.currentTarget.valueAsNumber`. The parent owns reset. |
| `unit`, `formatValue(number)` | Append a string such as `" dB"`, or supply a formatter returning the full text. The same text is announced unless you override `aria-valuetext`. |

The ref and standard input props including `name`, `form`, `disabled`, `aria-describedby` and `className` go to the native range input. Form submission includes only the numeric value. Values outside the bounds clamp to an available stop.

## Interaction review

Use Tab, arrow keys, Home and End, or tap and drag along the track. The demo scales a sample waveform with the output level. The decibel reading is relative to full amplitude. No audio plays. Try the Comparison example and reverse direction rapidly. The scale helps estimate distance, and the marker stays under the pointer even when the value text changes. Decorative ticks represent fractions of the track independently of the step.

The slider uses the Fox accent, surface, text and focus tokens. Reduced motion makes press feedback immediate. Forced colors use the browser's native slider. No optional dependencies.

[UP025 brief](https://uipeak.github.io/ui/index.html#range-slider)

In **Elastic**, pull beyond a limit. Tension grows more slowly the farther you drag, with at most 26px of travel. Leave that much space around the control. The far end stays fixed. Release to see the scale spring back. Reduced motion keeps the scale fixed. [RB117 · Elastic Slider](https://reactbits.dev/components/elastic-slider).

## Wake

Set `wake` to true to replace the ruler with bars. A small adjustment lifts a few bars and a fast sweep raises a broader crest. Each bar starts at its current height when direction changes. The tail relaxes after the input stops. Try **Wake** and compare a single arrow press to a fast drag. The setting defaults to false, works with `elastic`, and keeps a static scale under reduced motion. [RB158 · Wake Slider](https://reactbits.dev/micro/wake-slider).

## Magnetic stops

Pass `stops={[0, 20, { value: 40, disabled: true }, 65, 85, 100]}` to replace the uniform step with unique numeric stops inside the configured bounds. At least one must be enabled. The closest enabled value wins, with ties going to the higher stop. Arrow and page keys move one enabled stop at a time, and Home and End reach the first and last.

In **Magnetic**, drag across the disabled diamond and press Escape or release. The glow previews the nearest available stop while the readout and form retain the previous value. A release onto a different stop emits one input change. Escape and pointer cancellation discard the preview. Reduced motion skips the snap animation. [TD046 · Magnetic slider](https://transitions.dev/transitions/magnetic-slider/).

## Installed source

Keep the shared tokens in `../_shared/tokens.css`. React and React DOM are the only required packages.
